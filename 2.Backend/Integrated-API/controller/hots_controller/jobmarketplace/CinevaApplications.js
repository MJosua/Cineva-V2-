// Local Cineva pilot. Both the job and its HOTS ticket use this connection.
const { dbHots } = require('../../../config/db');

function reject(status, message, extra = {}) {
  throw Object.assign(new Error(message), { httpStatus: status, ...extra });
}

async function first(conn, sql, params) {
  const [rows] = await conn.execute(sql, params);
  return rows[0];
}

// Membership gate: the token is only a claim. Access is re-read from the physical HOTS
// membership tables (same rules as tenant-server createMysqlMemberships: active user,
// active program access, not revoked, no duplicate access rows) inside the command transaction.
async function loadMembership(conn, actor) {
  const programId = Number(process.env.CINEVA_KOL_PROGRAM_ID);
  const moduleKey = process.env.CINEVA_KOL_PERMISSION_MODULE;
  if (!Number.isSafeInteger(programId) || programId <= 0 || !moduleKey) reject(503, 'Program KOL belum dikonfigurasi.');
  const [rows] = await conn.execute(
    `SELECT a.access_id, a.role_id, p.permission_key
       FROM user_t_program_access a
       JOIN user u ON u.user_id = a.user_id AND u.active = 1
       JOIN m_company c ON c.company_id = a.company_id AND c.is_active = 1
       LEFT JOIN user_permission p ON p.user_id = a.user_id AND p.company_id = a.company_id
         AND p.module_key = ? AND p.active = 1
      WHERE a.user_id = ? AND a.company_id = ? AND a.program_id = ?
        AND a.is_active = 1 AND a.revoked_at IS NULL`,
    [moduleKey, actor.user_id, actor.company_id, programId]);
  if (!rows.length) reject(403, 'Akses program untuk company ini tidak ditemukan.');
  if (new Set(rows.map(r => r.access_id)).size > 1) reject(503, 'Membership ambigu.');
  return { role_id: rows[0].role_id, permissions: new Set(rows.map(r => r.permission_key).filter(Boolean)) };
}

// Explicit permission keys only; role_id never grants an action here (the PIC/role 1,4 rule in
// approveApplicant still narrows approval per job). Unknown actions are denied.
const ACTION_PERMISSION = { apply: 'kol.apply', approve: 'kol.approve', publish: 'kol.publish', browse: 'kol.apply', manage: 'kol.publish', review: 'kol.approve', reject: 'kol.approve' };
function permitsAction(action, member) {
  const key = ACTION_PERMISSION[action];
  return Boolean(key) && member.permissions.has(key);
}

function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

async function resolveActorContext(conn, req, rawActor) {
  const tenantId = process.env.CINEVA_KOL_TENANT_ID;
  const programId = Number(process.env.CINEVA_KOL_PROGRAM_ID);
  const userId = parsePositiveInt(rawActor?.user_id);
  if (!userId || !tenantId || !Number.isSafeInteger(programId) || programId <= 0) {
    reject(403, 'Konteks tenant dan company diperlukan.');
  }
  const headerTenant = req.headers?.['x-tenant-id'];
  if (rawActor.tenant_id != null && String(rawActor.tenant_id) !== String(tenantId)) {
    reject(403, 'Konteks tenant dan company diperlukan.');
  }
  if (headerTenant != null && String(headerTenant).trim() !== '' && String(headerTenant).trim() !== String(tenantId)) {
    reject(403, 'Konteks tenant dan company diperlukan.');
  }
  let companyId = parsePositiveInt(rawActor.company_id) ?? parsePositiveInt(req.headers?.['x-company-id']);
  if (!companyId) {
    const [candidates] = await conn.execute(
      `SELECT DISTINCT a.company_id, u.company_id AS user_company_id
         FROM user_t_program_access a
         JOIN user u ON u.user_id = a.user_id AND u.active = 1
         JOIN m_company c ON c.company_id = a.company_id AND c.is_active = 1
        WHERE a.user_id = ? AND a.program_id = ? AND a.is_active = 1 AND a.revoked_at IS NULL`,
      [userId, programId]);
    if (!candidates.length) reject(403, 'Akses program untuk company ini tidak ditemukan.');
    const defaultTenantNum = parsePositiveInt(tenantId);
    const tenantMatch = defaultTenantNum ? candidates.find(r => Number(r.company_id) === defaultTenantNum) : null;
    if (tenantMatch) {
      companyId = Number(tenantMatch.company_id);
    } else if (candidates.length === 1) {
      companyId = Number(candidates[0].company_id);
    } else {
      const userMatch = candidates.find(r => Number(r.company_id) === Number(r.user_company_id));
      if (!userMatch) reject(403, 'Konteks tenant dan company diperlukan.');
      companyId = Number(userMatch.company_id);
    }
  }
  return { ...rawActor, user_id: userId, tenant_id: parsePositiveInt(tenantId) ?? tenantId, company_id: companyId };
}

// readOnly commands take their input from the query string and never create a resource.
// `isolation` applies to this command's transaction only (SET TRANSACTION affects the next transaction, then resets).
function command(action, run, { readOnly = false, isolation = null } = {}) {
  return async (req, res, next) => {
    let conn;
    try {
      const rawActor = req.dataToken;
      if (!rawActor?.user_id) reject(403, 'Konteks tenant dan company diperlukan.');
      conn = await dbHots.promise().getConnection();
      if (isolation) await conn.query(`SET TRANSACTION ISOLATION LEVEL ${isolation}`);
      await conn.beginTransaction();
      const actor = await resolveActorContext(conn, req, rawActor);
      const member = await loadMembership(conn, actor);
      if (!permitsAction(action, member)) reject(403, 'Izin untuk aksi ini tidak dimiliki.');
      const result = await run(conn, readOnly ? { ...req.query, ...req.params } : req.body, actor);
      await conn.commit();
      res.status(result.created ? 201 : 200).json({ success: true, data: result.data });
    } catch (error) {
      if (conn) await conn.rollback();
      if (error.httpStatus) return res.status(error.httpStatus).json({ success: false, message: error.message, ...(error.appCode ? { code: error.appCode } : {}), ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}) });
      next(error);
    } finally {
      conn?.release();
    }
  };
}

async function lockedJob(conn, id, actor) {
  const job = await first(conn,
    'SELECT job_id, title, pic_id, company_id, quota, visibility, job_status, (deadline_at < NOW()) AS expired, (SELECT platform_name FROM data_m_job_platform WHERE platform_id = t_job_list.platform_id) AS platform_name FROM t_job_list WHERE job_id = ? AND company_id = ? FOR UPDATE',
    [id, actor.company_id]);
  if (!job) reject(404, 'Job tidak ditemukan.');
  return job;
}

function requireOpen(job) {
  if (job.job_status !== 'open' || job.expired) reject(409, 'Job sudah ditutup.');
}

// Job brief lives as one JSON snapshot per revision on the job ticket (service 20, ref job). Existing
// EAV rows are untouched. Fee is an integer IDR amount; list filters stay typed columns elsewhere.
const JOB_SERVICE_ID = 20;
const BRIEF_LIMIT = 20000;
const FIELD_TYPES = ['text', 'textarea', 'select', 'number'];
const MAX_FIELDS = 10;
const MAX_MIN_FOLLOWERS = 1_000_000_000;
function validateForm(form) {
  if (form == null) return [];
  if (!Array.isArray(form) || form.length > MAX_FIELDS) reject(422, `Form maksimal ${MAX_FIELDS} pertanyaan.`);
  const keys = new Set();
  return form.map((field, index) => {
    const at = `Pertanyaan ${index + 1}`;
    if (!field || typeof field !== 'object') reject(422, `${at} tidak valid.`);
    const key = typeof field.key === 'string' ? field.key : '';
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(key) || keys.has(key)) reject(422, `${at}: kunci harus unik, huruf kecil, angka, atau garis bawah.`);
    keys.add(key);
    const label = typeof field.label === 'string' ? field.label.trim() : '';
    if (!label || label.length > 100) reject(422, `${at}: label wajib diisi (maksimal 100 karakter).`);
    if (!FIELD_TYPES.includes(field.type)) reject(422, `${at}: tipe tidak dikenal.`);
    const clean = { key, label, type: field.type, required: field.required === true };
    if (field.type === 'select') {
      const options = Array.isArray(field.options) ? [...new Set(field.options.map(option => (typeof option === 'string' ? option.trim() : '')).filter(Boolean))] : [];
      if (options.length < 2 || options.length > 10 || options.some(option => option.length > 60)) reject(422, `${at}: pilihan harus 2 sampai 10 opsi (maksimal 60 karakter).`);
      clean.options = options;
    }
    return clean;
  });
}
const MAX_PLAN = 20;
// An impossible date makes Date#toISOString throw a RangeError, so check validity first (otherwise it would surface as a 500).
const isIsoDate = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
// The plan carries what Campaign Operations needs per deliverable: its own deadline (not the job's application deadline),
// who owns the output, and whether the creator must post it. Plain-string deliverables remain valid when the bridge is off.
function validatePlan(plan) {
  if (plan == null) return null;
  if (!Array.isArray(plan) || !plan.length || plan.length > MAX_PLAN) reject(422, `Rencana deliverable berisi 1 sampai ${MAX_PLAN} baris.`);
  return plan.map((item, index) => {
    const at = `Deliverable ${index + 1}`;
    const title = typeof item?.title === 'string' ? item.title.trim() : '';
    if (!title || title.length > 200) reject(422, `${at}: judul wajib diisi (maksimal 200 karakter).`);
    if (!isIsoDate(item.deadline)) reject(422, `${at}: tenggat wajib tanggal valid (YYYY-MM-DD).`);
    const owner = item.output_owner === 'brand' ? 'brand' : 'creator';
    const platform = typeof item?.platform === 'string' && item.platform.trim() ? item.platform.trim().slice(0, 60) : undefined;
    return { title, ...(platform ? { platform } : {}), deadline: item.deadline, output_owner: owner, posting_required: owner === 'creator' && item.posting_required !== false };
  });
}
function validateBrief(brief) {
  const text = value => typeof value === 'string' && value.trim().length > 0;
  if (!brief || typeof brief !== 'object' || Array.isArray(brief)) reject(422, 'Brief wajib berupa objek.');
  if (!text(brief.sow)) reject(422, 'SOW wajib diisi.');
  const plan = validatePlan(brief.deliverable_plan);
  if (!plan && (!Array.isArray(brief.deliverables) || !brief.deliverables.length || !brief.deliverables.every(text))) reject(422, 'Deliverable wajib diisi.');
  if (!Number.isSafeInteger(brief.fee_idr) || brief.fee_idr <= 0) reject(422, 'Fee wajib bilangan bulat IDR positif.');
  const clean = { sow: brief.sow.trim(), deliverables: plan ? plan.map(item => item.title) : brief.deliverables.map(item => item.trim()), ...(plan ? { deliverable_plan: plan } : {}), fee_idr: brief.fee_idr,
    terms: text(brief.terms) ? brief.terms.trim() : '', niches: Array.isArray(brief.niches) ? brief.niches.filter(text) : [], form: validateForm(brief.form) };
  const min = brief.requirements?.min_followers;
  if (min != null && min !== '') {
    if (!Number.isSafeInteger(min) || min < 0 || min > MAX_MIN_FOLLOWERS) reject(422, 'Minimal pengikut harus bilangan bulat 0 atau lebih.');
    if (min > 0) clean.requirements = { min_followers: min };
  }
  if (JSON.stringify(clean).length > BRIEF_LIMIT) reject(422, 'Brief terlalu panjang.');
  return clean;
}
async function jobTicket(conn, job, actor, lock = false) {
  return first(conn, `SELECT CAST(ticket_id AS CHAR) AS ticket_id, revision, json_snapshot FROM t_ticket WHERE tenant_id=? AND company_id=? AND service_id=? AND ref_entity_type='job' AND ref_entity_id=? ORDER BY revision DESC LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [actor.tenant_id, actor.company_id, JOB_SERVICE_ID, job.job_id]);
}

// Answers are checked against the form of the revision the KOL saw. Unknown keys are refused, not dropped.
function validateAnswers(fields, raw) {
  const given = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const known = new Set(fields.map(field => field.key)), fieldErrors = {}, clean = [];
  for (const key of Object.keys(given)) if (!known.has(key)) fieldErrors[key] = 'Pertanyaan tidak dikenal.';
  for (const field of fields) {
    const value = given[field.key];
    if (value != null && typeof value !== 'string' && typeof value !== 'number') { fieldErrors[field.key] = 'Jawaban tidak valid.'; continue; }
    const text = value == null ? '' : String(value).trim(), limit = field.type === 'textarea' ? 1000 : 200;
    if (!text) { if (field.required) fieldErrors[field.key] = 'Wajib diisi.'; continue; }
    if (text.length > limit) fieldErrors[field.key] = `Maksimal ${limit} karakter.`;
    else if (field.type === 'number' && !/^-?\d+(\.\d+)?$/.test(text)) fieldErrors[field.key] = 'Isi dengan angka.';
    else if (field.type === 'select' && !field.options.includes(text)) fieldErrors[field.key] = 'Pilih salah satu opsi.';
    else clean.push({ key: field.key, label: field.label, value: text });
  }
  if (Object.keys(fieldErrors).length) reject(422, 'Jawaban belum valid.', { fieldErrors });
  return clean;
}

// "Verified account" = a form response HQ mapped to this user (data_t_job_form_response.mapped_user_id); there is
// no other verification source in the physical schema. Only Instagram and TikTok have a source; other
// platforms are not gated. Column names come from this constant map, never from input.
const PLATFORM_COLUMNS = { tiktok: ['tiktok_username', 'followers_tt'], instagram: ['instagram_username', 'followers_ig'] };
async function resolveAccount(conn, userId, platformName) {
  const columns = PLATFORM_COLUMNS[String(platformName ?? '').toLowerCase()];
  if (!columns) return { required: false, account: null };
  const [username, followers] = columns;
  const row = await first(conn, `SELECT response_id, ${username} AS username, ${followers} AS followers FROM data_t_job_form_response WHERE mapped_user_id = ? AND ${username} IS NOT NULL AND ${username} <> '' ORDER BY response_id DESC LIMIT 1`, [userId]);
  return { required: true, account: row ? { platform: platformName, username: row.username, followers: row.followers == null ? null : Number(row.followers), response_id: row.response_id } : null };
}
const ELIGIBILITY_TEXT = {
  ACCOUNT_REQUIRED: platform => `Akun ${platform} Anda belum terverifikasi. Hubungi tim Cineva agar akun Anda dipetakan, lalu coba lagi.`,
  BELOW_MIN_FOLLOWERS: (platform, min, have) => `Pengikut ${platform} minimal ${min}; akun Anda ${have ?? 'belum tercatat'}.`,
};
function eligibilityIssue(requirements, resolved) {
  if (!resolved.required) return null;
  if (!resolved.account) return 'ACCOUNT_REQUIRED';
  const min = requirements?.min_followers;
  if (min && (resolved.account.followers == null || resolved.account.followers < min)) return 'BELOW_MIN_FOLLOWERS';
  return null;
}

// ---- Bridge to Campaign Operations (opt-in) ----
// With CINEVA_KOL_BRIDGE=1 a published job becomes a Campaign Operations campaign (t_cineva_campaign, id job-<job_id>) and a confirmed
// slot becomes its assignment (id pickup-<pickup_id>) with deliverables and a social-profile snapshot, in the same transaction.
// Deterministic ids are the link between the modules, so no extra table is needed. The t_cineva_* tables must live in the same
// database as the marketplace tables (trial DDL derived from repository.mjs until the owner approves a physical one).
// Later brief revisions are not copied to the campaign; the agreed fee and deliverables stay on each application snapshot.
const bridgeOn = () => process.env.CINEVA_KOL_BRIDGE === '1';
const campaignKey = job => `job-${job.job_id}`;
async function ensureCampaign(conn, job, campaign, actor, brief) {
  const id = campaignKey(job);
  if (await first(conn, 'SELECT campaign_id FROM t_cineva_campaign WHERE campaign_id = ? FOR UPDATE', [id])) return id;
  await conn.execute('INSERT INTO t_cineva_campaign (campaign_id, program_id, company_id, owner_user_id, title, brand, brief, objective, audience, messaging) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [id, Number(process.env.CINEVA_KOL_PROGRAM_ID), job.company_id, job.pic_id ?? actor.user_id, job.title, campaign.brand_name ?? job.title, brief.sow, '', '', '']);
  await conn.execute('INSERT INTO t_cineva_campaign_batch (batch_id, campaign_id, name) VALUES (?,?,?)', [`${id}-b1`, id, 'Slot terkonfirmasi']);
  return id;
}
async function createCampaignAssignment(conn, job, pickup, pickupId) {
  const snapshot = readSnapshot(pickup.snapshot), agreed = snapshot.agreed ?? {};
  if (!Array.isArray(agreed.deliverable_plan) || !agreed.deliverable_plan.length) reject(409, 'Lamaran ini dibuat sebelum rencana deliverable tersedia, jadi belum bisa dikonfirmasi ke Campaign Operations.');
  const campaignId = campaignKey(job), batchId = `${campaignId}-b1`, assignmentId = `pickup-${pickupId}`;
  if (!(await first(conn, 'SELECT campaign_id FROM t_cineva_campaign WHERE campaign_id = ?', [campaignId]))) reject(409, 'Campaign Operations belum dibuat untuk job ini. Terbitkan ulang job.');
  const user = await first(conn, 'SELECT firstname, lastname FROM user WHERE user_id = ?', [pickup.user_id]);
  const name = [user?.firstname, user?.lastname].filter(Boolean).join(' ') || `Kreator ${pickup.user_id}`;
  await conn.execute('INSERT INTO t_cineva_assignment (assignment_id, campaign_id, batch_id, creator_user_id, creator_name, product_id, fee_amount) VALUES (?,?,?,?,?,NULL,?)',
    [assignmentId, campaignId, batchId, pickup.user_id, name, Number.isSafeInteger(agreed.fee_idr) ? agreed.fee_idr : 0]);
  if (snapshot.account) await conn.execute('INSERT INTO t_cineva_social_profile (assignment_id, platform, handle, followers, captured_at) VALUES (?,?,?,?,CURDATE())',
    [assignmentId, snapshot.account.platform, snapshot.account.username, snapshot.account.followers ?? null]);
  for (const [index, item] of agreed.deliverable_plan.entries()) {
    await conn.execute('INSERT INTO t_cineva_deliverable (deliverable_id, assignment_id, title, platform, posting_required, deadline, output_owner) VALUES (?,?,?,?,?,?,?)',
      [`${assignmentId}-d${index + 1}`, assignmentId, item.title, item.platform || job.platform_name, item.posting_required ? 1 : 0, item.deadline, item.output_owner]);
  }
  return assignmentId;
}

const publishJob = command('publish', async (conn, body, actor) => {
  const job = await lockedJob(conn, body.job_id ?? null, actor);
  if (String(job.pic_id) !== String(actor.user_id) && ![1,4].includes(Number(actor.role_id))) reject(403, 'Penerbitan membutuhkan izin PIC.');
  if (!['draft', 'open'].includes(job.job_status)) reject(409, 'Job yang ditutup tidak dapat diterbitkan.');
  if (!job.platform_name) reject(409, 'Platform job belum ditetapkan.');
  if (job.quota == null || job.quota <= 0 || Number(job.expired) === 1) reject(409, 'Kuota dan deadline valid diperlukan.');
  const campaign = await first(conn, 'SELECT campaign_id, brand_name FROM data_job_campaign WHERE job_id=?', [job.job_id]);
  if (!campaign) reject(409, 'Campaign belum terhubung.');
  const brief = validateBrief(body.brief);
  if (bridgeOn() && !brief.deliverable_plan) reject(422, 'Rencana deliverable (judul dan tenggat) wajib agar job terhubung ke Campaign Operations.');
  const existing = await jobTicket(conn, job, actor, true);
  const revision = (existing?.revision ?? 0) + 1;
  const snapshot = JSON.stringify({ revision, brief, published_by: actor.user_id });
  const formVersion = revision; // the form lives inside the brief, so it shares the revision
  let ticketId = existing?.ticket_id;
  if (!ticketId) {
    ({ id: ticketId } = await first(conn, 'SELECT CAST(UUID_SHORT() AS CHAR) AS id', []));
    await conn.execute("INSERT INTO t_ticket (ticket_id,tenant_id,company_id,created_by,service_id,service_name,title,status,revision,form_version,json_snapshot,ref_entity_type,ref_entity_id,engine_source,creation_date,last_update) VALUES (?,?,?,?,?,'job_post',?,'published',?,?,?,'job',?,'cineva_kol',NOW(),NOW())",
      [ticketId, actor.tenant_id, job.company_id, actor.user_id, JOB_SERVICE_ID, job.title, revision, formVersion, snapshot, job.job_id]);
  } else {
    await conn.execute("UPDATE t_ticket SET revision=?,form_version=?,json_snapshot=?,status='published',last_update=NOW() WHERE ticket_id=? AND tenant_id=?", [revision, formVersion, snapshot, ticketId, actor.tenant_id]);
  }
  await conn.execute("UPDATE t_job_list SET job_status='open',published_at=COALESCE(published_at,NOW()) WHERE job_id=? AND company_id=?", [job.job_id, job.company_id]);
  const campaignId = bridgeOn() ? await ensureCampaign(conn, job, campaign, actor, brief) : null;
  return { created: revision === 1, data: { job_id: job.job_id, ticket_id: ticketId, revision, ...(campaignId ? { campaign_id: campaignId } : {}) } };
});

// KOL catalog: open jobs that have a published ticket, newest first, keyset-paginated on job_id.
// The brief JSON is read from the ticket snapshot, so no projection table is needed until
// EXPLAIN on the real dataset says otherwise. Cards expose only what the list needs.
const SEARCH_DEFAULT = 20, SEARCH_MAX = 50;
function readCursor(raw) {
  if (raw == null || raw === '') return null;
  const id = Number(Buffer.from(String(raw), 'base64url').toString('utf8'));
  if (!Number.isSafeInteger(id) || id <= 0) reject(400, 'Cursor tidak valid.');
  return id;
}
function readSnapshot(value) {
  if (value && typeof value === 'object') return value;
  try { return JSON.parse(value); } catch { return {}; }
}
const searchJobs = command('browse', async (conn, query, actor) => {
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || SEARCH_DEFAULT, 1), SEARCH_MAX);
  const text = key => (typeof query[key] === 'string' ? query[key].trim().slice(0, 100) : '');
  const [q, platform, niche, cursor] = [text('q'), text('platform'), text('niche'), readCursor(query.cursor)];
  const where = ["j.company_id = ?", "j.job_status = 'open'", "j.visibility IN ('public','internal')", '(j.deadline_at IS NULL OR j.deadline_at > NOW())'];
  const params = [actor.tenant_id, actor.company_id];
  if (q) { where.push("j.title LIKE ? ESCAPE '!'"); params.push(`%${q.replace(/[!%_]/g, '!$&')}%`); }
  if (platform) { where.push('p.platform_name = ?'); params.push(platform); }
  if (niche) { where.push("JSON_CONTAINS(t.json_snapshot, JSON_QUOTE(?), '$.brief.niches')"); params.push(niche); }
  if (cursor) { where.push('j.job_id < ?'); params.push(cursor); }
  const [rows] = await conn.execute(
    `SELECT j.job_id, j.title, j.deadline_at, j.quota, p.platform_name, CAST(t.ticket_id AS CHAR) AS ticket_id, t.revision, t.json_snapshot
       FROM t_job_list j
       JOIN t_ticket t ON t.tenant_id = ? AND t.company_id = j.company_id AND t.service_id = ${JOB_SERVICE_ID} AND t.ref_entity_type = 'job' AND t.ref_entity_id = j.job_id
       LEFT JOIN data_m_job_platform p ON p.platform_id = j.platform_id
      WHERE ${where.join(' AND ')}
      ORDER BY j.job_id DESC LIMIT ${limit + 1}`, params);
  const page = rows.slice(0, limit);
  const items = page.map(row => {
    const brief = readSnapshot(row.json_snapshot).brief ?? {};
    return { job_id: row.job_id, title: row.title, platform: row.platform_name, deadline_at: row.deadline_at, quota: row.quota,
      fee_idr: brief.fee_idr ?? null, niches: brief.niches ?? [], brief_revision: row.revision };
  });
  const nextCursor = rows.length > limit ? Buffer.from(String(page.at(-1).job_id)).toString('base64url') : null;
  return { data: { items, nextCursor } };
}, { readOnly: true });

// Detail: full brief of one catalog job plus the caller's own application, if any. Jobs outside the
// catalog rules (closed, private, other company, unpublished) are indistinguishable from missing.
const jobDetail = command('browse', async (conn, query, actor) => {
  const id = Number(query.job_id);
  if (!Number.isSafeInteger(id) || id <= 0) reject(404, 'Job tidak ditemukan.');
  const [rows] = await conn.execute(
    `SELECT j.job_id, j.title, j.description, j.deadline_at, j.quota, p.platform_name, CAST(t.ticket_id AS CHAR) AS ticket_id, t.revision, t.json_snapshot
       FROM t_job_list j
       JOIN t_ticket t ON t.tenant_id = ? AND t.company_id = j.company_id AND t.service_id = ${JOB_SERVICE_ID} AND t.ref_entity_type = 'job' AND t.ref_entity_id = j.job_id
       LEFT JOIN data_m_job_platform p ON p.platform_id = j.platform_id
      WHERE j.company_id = ? AND j.job_id = ? AND j.job_status = 'open' AND j.visibility IN ('public','internal')
      ORDER BY t.revision DESC LIMIT 1`, [actor.tenant_id, actor.company_id, id]);
  const row = rows[0];
  if (!row) reject(404, 'Job tidak ditemukan.');
  const mine = await first(conn, "SELECT p.pickup_status, a.reject_reason FROM data_t_job_pickup p LEFT JOIN t_ticket a ON a.ref_entity_type = 'job_pickup' AND a.ref_entity_id = p.pickup_id AND a.tenant_id = ? AND a.service_id = 19 WHERE p.job_id = ? AND p.user_id = ? LIMIT 1", [actor.tenant_id, id, actor.user_id]);
  const expired = row.deadline_at != null && new Date(row.deadline_at) <= new Date();
  const brief = readSnapshot(row.json_snapshot).brief ?? {};
  const resolved = await resolveAccount(conn, actor.user_id, row.platform_name);
  const issue = eligibilityIssue(brief.requirements, resolved);
  const blocked = mine ? (mine.pickup_status === 'released' ? 'REJECTED' : 'ALREADY_APPLIED') : expired ? 'DEADLINE_PASSED' : issue;
  return { data: { job_id: row.job_id, title: row.title, description: row.description, platform: row.platform_name, deadline_at: row.deadline_at,
    quota: row.quota, brief_revision: row.revision, brief,
    eligibility: { required: resolved.required, account: resolved.account ? { platform: resolved.account.platform, username: resolved.account.username, followers: resolved.account.followers } : null, min_followers: brief.requirements?.min_followers ?? null },
    application: mine ? { status: mine.pickup_status, reason: mine.reject_reason ?? null } : null, can_apply: blocked === null, blocked_reason: blocked } };
}, { readOnly: true });

// Job Saya: the caller's own applications, newest first. Status groups mirror the UI tabs.
const MY_GROUPS = { lamaran: ['requested'], aktif: ['picked'], selesai: ['released', 'cancelled'] };
const myApplications = command('browse', async (conn, query, actor) => {
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || SEARCH_DEFAULT, 1), SEARCH_MAX);
  const cursor = readCursor(query.cursor);
  const group = query.group == null || query.group === '' ? null : MY_GROUPS[query.group];
  if (query.group && !group) reject(400, 'Grup tidak dikenal.');
  const where = ['p.user_id = ?'], params = [actor.tenant_id, actor.company_id, actor.user_id];
  if (group) { where.push(`p.pickup_status IN (${group.map(() => '?').join(',')})`); params.push(...group); }
  if (cursor) { where.push('p.pickup_id < ?'); params.push(cursor); }
  const [rows] = await conn.execute(
    `SELECT p.pickup_id, p.job_id, p.pickup_status, p.created_at, j.title, j.deadline_at, a.reject_reason
       FROM data_t_job_pickup p
       JOIN t_ticket a ON a.ref_entity_type = 'job_pickup' AND a.ref_entity_id = p.pickup_id AND a.created_by = p.user_id AND a.tenant_id = ? AND a.company_id = ? AND a.service_id = 19
       JOIN t_job_list j ON j.job_id = p.job_id
      WHERE ${where.join(' AND ')}
      ORDER BY p.pickup_id DESC LIMIT ${limit + 1}`, params);
  const page = rows.slice(0, limit);
  const nextCursor = rows.length > limit ? Buffer.from(String(page.at(-1).pickup_id)).toString('base64url') : null;
  return { data: { items: page.map(r => ({ application_id: r.pickup_id, job_id: r.job_id, title: r.title, status: r.pickup_status, applied_at: r.created_at, deadline_at: r.deadline_at, reason: r.reject_reason ?? null })), nextCursor } };
}, { readOnly: true });

// Admin desk: jobs of the caller's company with applicant counts, and the applicants of one job.
// Names only; contact data stays out of the pilot payload.
const adminJobs = command('manage', async (conn, query, actor) => {
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || SEARCH_DEFAULT, 1), SEARCH_MAX);
  const cursor = readCursor(query.cursor);
  const status = typeof query.status === 'string' && query.status ? query.status : null;
  if (status && !['draft', 'open', 'closed'].includes(status)) reject(400, 'Status tidak dikenal.');
  const where = ['j.company_id = ?'], params = [actor.tenant_id, actor.company_id];
  if (status) { where.push('j.job_status = ?'); params.push(status); }
  if (cursor) { where.push('j.job_id < ?'); params.push(cursor); }
  const [rows] = await conn.execute(
    `SELECT j.job_id, j.title, j.job_status, j.quota, j.deadline_at, p.platform_name,
            (SELECT MAX(t.revision) FROM t_ticket t WHERE t.tenant_id = ? AND t.company_id = j.company_id AND t.service_id = ${JOB_SERVICE_ID} AND t.ref_entity_type = 'job' AND t.ref_entity_id = j.job_id) AS brief_revision,
            (SELECT COUNT(*) FROM data_t_job_pickup x WHERE x.job_id = j.job_id AND x.pickup_status = 'requested') AS pending,
            (SELECT COUNT(*) FROM data_t_job_pickup x WHERE x.job_id = j.job_id AND x.pickup_status = 'picked') AS filled
       FROM t_job_list j LEFT JOIN data_m_job_platform p ON p.platform_id = j.platform_id
      WHERE ${where.join(' AND ')} ORDER BY j.job_id DESC LIMIT ${limit + 1}`, params);
  const page = rows.slice(0, limit);
  const nextCursor = rows.length > limit ? Buffer.from(String(page.at(-1).job_id)).toString('base64url') : null;
  return { data: { items: page.map(r => ({ job_id: r.job_id, title: r.title, status: r.job_status, quota: r.quota, deadline_at: r.deadline_at,
    platform: r.platform_name, brief_revision: r.brief_revision, pending: Number(r.pending), filled: Number(r.filled) })), nextCursor } };
}, { readOnly: true });

const adminApplicants = command('review', async (conn, query, actor) => {
  const id = Number(query.job_id);
  if (!Number.isSafeInteger(id) || id <= 0) reject(404, 'Job tidak ditemukan.');
  const [rows] = await conn.execute(
    `SELECT p.pickup_id, p.user_id, p.pickup_status, p.created_at, u.firstname, u.lastname, a.json_snapshot
       FROM data_t_job_pickup p
       JOIN t_job_list j ON j.job_id = p.job_id AND j.company_id = ?
       JOIN t_ticket a ON a.ref_entity_type = 'job_pickup' AND a.ref_entity_id = p.pickup_id AND a.created_by = p.user_id AND a.tenant_id = ? AND a.company_id = j.company_id AND a.service_id = 19
       JOIN user u ON u.user_id = p.user_id
      WHERE p.job_id = ? ORDER BY p.pickup_id LIMIT 200`, [actor.company_id, actor.tenant_id, id]);
  return { data: { items: rows.map(r => ({ application_id: r.pickup_id, user_id: r.user_id, name: [r.firstname, r.lastname].filter(Boolean).join(' '), status: r.pickup_status, applied_at: r.created_at,
    account: readSnapshot(r.json_snapshot).account ?? null, answers: readSnapshot(r.json_snapshot).answers ?? [] })) } };
}, { readOnly: true });

// Applying runs under READ COMMITTED: data_t_job_pickup has no unique key, so the REPEATABLE READ locking read for "already applied" held gap
// locks that crossed job boundaries and deadlocked KOLs applying to different jobs at the same moment (found by simulation.cjs). Under
// READ COMMITTED the read sees every committed application and takes no gap lock; the job-row lock still serialises one job's applications.
const takeJob = command('apply', async (conn, body, actor) => {
  const job = await lockedJob(conn, body.job_id ?? null, actor);
  if (!['public', 'internal'].includes(job.visibility)) reject(404, 'Job tidak ditemukan.');
  requireOpen(job);
  // Locking reads on purpose: the membership check above already opened this transaction's REPEATABLE READ
  // snapshot, so a plain SELECT would not see an application committed while we waited for the job lock.
  const published = await jobTicket(conn, job, actor, true);
  if (!published) reject(409, 'Job belum diterbitkan.');
  if (!Number.isSafeInteger(body.brief_revision) || body.brief_revision !== published.revision) {
    reject(409, 'Brief job ini sudah diperbarui. Muat ulang halaman untuk melihat versi terbaru sebelum melamar.', { appCode: 'BRIEF_CHANGED' });
  }
  const brief = readSnapshot(published.json_snapshot).brief ?? {};
  const resolved = await resolveAccount(conn, actor.user_id, job.platform_name);
  const issue = eligibilityIssue(brief.requirements, resolved);
  if (issue) reject(409, issue === 'ACCOUNT_REQUIRED' ? ELIGIBILITY_TEXT.ACCOUNT_REQUIRED(job.platform_name) : ELIGIBILITY_TEXT.BELOW_MIN_FOLLOWERS(job.platform_name, brief.requirements.min_followers, resolved.account.followers), { appCode: issue });
  const answers = validateAnswers(brief.form ?? [], body.answers);
  const previous = await first(conn, 'SELECT pickup_id FROM data_t_job_pickup WHERE job_id = ? AND user_id = ? LIMIT 1 FOR UPDATE', [job.job_id, actor.user_id]);
  if (previous) reject(409, 'Lamaran untuk job ini sudah tercatat.');
  // Duplicate registration (client rule, 1 Dec 2026): the same social account must not apply twice to one job through another user.
  // Username is the only key checked here because it is the verified one; rejected or cancelled applications do not count.
  // Deliberately NOT a locking read: FOR UPDATE over the job's pickup rows deadlocks with concurrent applications by other users (found by
  // simulation.cjs). Two twins applying within the same instant can therefore both get in; the admin desk still shows both.
  const usernameColumn = PLATFORM_COLUMNS[String(job.platform_name ?? '').toLowerCase()]?.[0];
  if (usernameColumn && resolved.account) {
    const handle = String(resolved.account.username).trim().replace(/^@/, '').toLowerCase();
    const twin = await first(conn, `SELECT p.pickup_id FROM data_t_job_pickup p JOIN data_t_job_form_response r ON r.mapped_user_id = p.user_id WHERE p.job_id = ? AND p.user_id <> ? AND p.pickup_status NOT IN ('released','cancelled') AND LOWER(TRIM(LEADING '@' FROM r.${usernameColumn})) = ? LIMIT 1`, [job.job_id, actor.user_id, handle]);
    if (twin) reject(409, `Akun ${job.platform_name} ini sudah dipakai untuk melamar job ini. Hubungi tim Cineva bila ini keliru.`, { appCode: 'DUPLICATE_ACCOUNT' });
  }
  const [pickup] = await conn.execute("INSERT INTO data_t_job_pickup (job_id,user_id,pickup_status) VALUES (?,?,'requested')", [job.job_id, actor.user_id]);
  const { id } = await first(conn, 'SELECT CAST(UUID_SHORT() AS CHAR) AS id', []);
  const agreed = JSON.stringify({ brief_revision: published.revision, agreed: { fee_idr: brief.fee_idr, sow: brief.sow, deliverable_plan: brief.deliverable_plan ?? null }, account: resolved.account && { platform: resolved.account.platform, username: resolved.account.username, followers: resolved.account.followers }, answers });
  await conn.execute("INSERT INTO t_ticket (ticket_id,tenant_id,company_id,created_by,service_id,service_name,title,status,form_version,json_snapshot,ref_entity_type,ref_entity_id,creation_date,last_update) VALUES (?,?,?,?,19,'job_application',?,'requested',?,?,'job_pickup',?,NOW(),NOW())",
    [id, actor.tenant_id, job.company_id, actor.user_id, job.title, published.revision, agreed, pickup.insertId]);
  await conn.execute("INSERT INTO t_ticket_detail (ticket_id,tenant_id,company_id,cstm_col,lbl_col,value,field_type) VALUES (?,?,?,'job_id','Job ID',?,'text')", [id, actor.tenant_id, job.company_id, String(job.job_id)]);
  await conn.execute("INSERT INTO t_ticket_detail (ticket_id,tenant_id,company_id,cstm_col,lbl_col,value,field_type) VALUES (?,?,?,'brief_revision','Brief Revision',?,'text')", [id, actor.tenant_id, job.company_id, String(published.revision)]);
  const detail = (key, label, value) => conn.execute("INSERT INTO t_ticket_detail (ticket_id,tenant_id,company_id,cstm_col,lbl_col,value,field_type) VALUES (?,?,?,?,?,?,'text')", [id, actor.tenant_id, job.company_id, key, label, String(value)]);
  if (resolved.account) {
    await detail('social_account', 'Akun sosial', `${resolved.account.platform} ${resolved.account.username}`);
    if (resolved.account.followers != null) await detail('followers', 'Pengikut', resolved.account.followers);
  }
  for (const answer of answers) await detail(`answer_${answer.key}`, answer.label, answer.value);
  if (job.pic_id) await conn.execute("INSERT INTO t_ticket_assignment (ticket_id,assigned_type,assigned_id,company_id) VALUES (?,'user',?,?)", [id,job.pic_id,job.company_id]);
  return { created: true, data: { pickup_id: pickup.insertId, ticket_id: id } };
}, { isolation: 'READ COMMITTED' });

const approveApplicant = command('approve', async (conn, body, actor) => {
  const pickup = await first(conn, "SELECT p.job_id,p.user_id,CAST(t.ticket_id AS CHAR) AS ticket_id,t.json_snapshot AS snapshot FROM data_t_job_pickup p JOIN t_ticket t ON t.ref_entity_type='job_pickup' AND t.ref_entity_id=p.pickup_id AND t.created_by=p.user_id WHERE p.pickup_id=? AND t.tenant_id=? AND t.company_id=? AND t.service_id=19", [body.pickup_id ?? null, actor.tenant_id, actor.company_id]);
  if (!pickup) reject(404, 'Lamaran tidak ditemukan.');
  const job = await lockedJob(conn, pickup.job_id, actor);
  if (String(job.pic_id) !== String(actor.user_id) && ![1,4].includes(Number(actor.role_id))) reject(403, 'Approval membutuhkan izin PIC.');
  const current = await first(conn, 'SELECT pickup_status FROM data_t_job_pickup WHERE pickup_id=? FOR UPDATE', [body.pickup_id]);
  if (current.pickup_status !== 'requested') reject(409, 'Lamaran sudah diproses.');
  requireOpen(job);
  const [filled] = await conn.execute("SELECT pickup_id FROM data_t_job_pickup WHERE job_id=? AND pickup_status='picked' FOR UPDATE", [job.job_id]);
  if (job.quota != null && filled.length >= job.quota) reject(409, 'Kuota sudah penuh.');
  const campaign = await first(conn, 'SELECT campaign_id, brand_name FROM data_job_campaign WHERE job_id=?', [job.job_id]);
  if (!campaign) reject(409, 'Campaign belum terhubung.');
  // platform_target is NOT NULL without default in the physical schema; take it from the job, never guess.
  if (!job.platform_name) reject(409, 'Platform job belum ditetapkan.');
  const [assignment] = await conn.execute("INSERT INTO data_job_talent_assignment (campaign_id,user_id,platform_target,ticket_id,status_visit,created_by) VALUES (?,?,?,?,'pending',?)", [campaign.campaign_id,pickup.user_id,job.platform_name,pickup.ticket_id,actor.user_id]);
  await conn.execute("UPDATE data_t_job_pickup SET pickup_status='picked',picked_at=NOW() WHERE pickup_id=?", [body.pickup_id]);
  await conn.execute("UPDATE t_ticket SET status='approved',last_update=NOW() WHERE ticket_id=? AND tenant_id=?", [pickup.ticket_id,actor.tenant_id]);
  const campaignAssignmentId = bridgeOn() ? await createCampaignAssignment(conn, job, pickup, body.pickup_id) : null;
  return { created: true, data: { assignment_id: assignment.insertId, ticket_id: pickup.ticket_id, ...(campaignAssignmentId ? { campaign_assignment_id: campaignAssignmentId } : {}) } };
});

// Rejection keeps the application row (one application per job and KOL) and stores a reason the KOL can read.
const REASON_LIMIT = 1000;
const rejectApplicant = command('reject', async (conn, body, actor) => {
  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  if (!reason) reject(422, 'Alasan penolakan wajib diisi.');
  if (reason.length > REASON_LIMIT) reject(422, `Alasan maksimal ${REASON_LIMIT} karakter.`);
  const pickup = await first(conn, "SELECT p.job_id,CAST(t.ticket_id AS CHAR) AS ticket_id FROM data_t_job_pickup p JOIN t_ticket t ON t.ref_entity_type='job_pickup' AND t.ref_entity_id=p.pickup_id AND t.created_by=p.user_id WHERE p.pickup_id=? AND t.tenant_id=? AND t.company_id=? AND t.service_id=19", [body.pickup_id ?? null, actor.tenant_id, actor.company_id]);
  if (!pickup) reject(404, 'Lamaran tidak ditemukan.');
  const job = await lockedJob(conn, pickup.job_id, actor);
  if (String(job.pic_id) !== String(actor.user_id) && ![1,4].includes(Number(actor.role_id))) reject(403, 'Penolakan membutuhkan izin PIC.');
  const current = await first(conn, 'SELECT pickup_status FROM data_t_job_pickup WHERE pickup_id=? FOR UPDATE', [body.pickup_id]);
  if (current.pickup_status !== 'requested') reject(409, 'Lamaran sudah diproses.');
  await conn.execute("UPDATE data_t_job_pickup SET pickup_status='released',released_at=NOW() WHERE pickup_id=?", [body.pickup_id]);
  await conn.execute("UPDATE t_ticket SET status='rejected',reject_reason=?,last_update=NOW() WHERE ticket_id=? AND tenant_id=?", [reason, pickup.ticket_id, actor.tenant_id]);
  return { data: { ticket_id: pickup.ticket_id } };
});

module.exports = { takeJob, approveApplicant, rejectApplicant, publishJob, searchJobs, jobDetail, myApplications, adminJobs, adminApplicants };
