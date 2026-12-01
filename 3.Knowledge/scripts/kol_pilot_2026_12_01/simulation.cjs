/**
 * Simulation of many KOLs taking jobs end to end on the disposable MySQL (see dev_db.cjs), with the real pilot handlers and the real
 * Campaign Operations service. Profiles are synthetic but follow the distribution observed in the client form of the CIMOL BOJOT AA
 * workbook (followers median ~10K, Nano/Micro/Macro tiers, niches Foodies/Lifestyle/Reviewer, TikTok and Instagram accounts).
 *
 * Phases: publish two jobs -> KOLs browse by niche and pick by spec -> eligibility refusals, duplicate accounts, bad form answers ->
 * admin approves up to quota and rejects the rest with reasons -> confirmed KOLs submit draft links -> admin reviews each link
 * (approve, or ask for revision) -> posting + insight -> KOLs who finished request payout -> Finance records it.
 * "Poin" of the request is modelled as the agreed fee (the only payable value in the system); there is no separate points ledger.
 *
 * Run: node --experimental-strip-types 3.Knowledge/scripts/kol_pilot_2026_12_01/simulation.cjs   (resets the dev database first)
 * Writes 3.Knowledge/reports/KOL_Simulasi_Banyak_KOL_2026_12_01.xlsx and prints a JSON summary.
 */
const Module = require('node:module');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { DB, cfg, reset } = require('./dev_db.cjs');
const root = path.resolve(__dirname, '../../..');
const api = path.join(root, '2.Backend/Integrated-API');
const mysql = require(path.join(api, 'node_modules/mysql2'));
const XLSX = require(path.join(root, '1.Frontend/node_modules/xlsx'));

process.env.CINEVA_KOL_TENANT_ID = '7';
process.env.CINEVA_KOL_PROGRAM_ID = '103';
process.env.CINEVA_KOL_PERMISSION_MODULE = 'kol';
process.env.CINEVA_KOL_BRIDGE = '1';

const KOLS = 48, FIRST_ID = 100, ADMIN = 8, COMPANY = 5;
// Deterministic PRNG so a run is repeatable.
let seedState = Number(process.env.SIM_SEED || 20261201);
const rnd = () => { seedState |= 0; seedState = (seedState + 0x6D2B79F5) | 0; let t = Math.imul(seedState ^ (seedState >>> 15), 1 | seedState); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = list => list[Math.floor(rnd() * list.length)];
const between = (a, b) => Math.round(a + rnd() * (b - a));
// The service stamps QC approvals in WIB (UTC+7): between 00:00 and 07:00 WIB the UTC date is still yesterday, so dates compared with them use this.
const wib = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
const day = offset => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const tierOf = followers => (followers < 10000 ? 'Nano' : followers < 100000 ? 'Micro' : 'Macro');

async function main() {
  await reset();
  const pool = mysql.createPool({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB, connectionLimit: 10 });
  const q = async (sql, params = []) => (await pool.promise().query(sql, params))[0];
  const file = path.join(api, 'controller/hots_controller/jobmarketplace/CinevaApplications.js');
  const mod = new Module(file);
  mod.require = () => ({ dbHots: pool });
  mod._compile(fs.readFileSync(file, 'utf8'), file);
  const call = async (name, user, { body = {}, query = {}, params = {} } = {}) => {
    const res = { status(code) { this.code = code; return this; }, json(data) { this.data = data; } };
    await mod.exports[name]({ body, query, params, dataToken: { user_id: user, tenant_id: 7, company_id: COMPANY, role_id: 3 } }, res, error => { res.error = error; });
    if (res.error) throw res.error;
    return res;
  };
  const { createService } = await import(pathToFileURL(path.join(api, 'app/modules/cineva-campaigns/service.mjs')).href);
  const servicePool = require(path.join(api, 'node_modules/mysql2/promise')).createPool({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB, connectionLimit: 6 });
  const service = createService({ pool: servicePool });

  console.error('[sim] setup');
  // ---- Synthetic KOL population (follows the form distribution) ----
  const niches = ['Lifestyle', 'Foodies, Lifestyle, Reviewer', 'Foodies', 'Foodies, Lifestyle', 'Lifestyle, Reviewer', 'Foodies, Reviewer', 'Reviewer'];
  const cities = ['Bekasi', 'Bekasi', 'Jakarta', 'Jakarta', 'Depok', 'Bandung', 'Bogor'];
  const kols = Array.from({ length: KOLS }, (_, index) => {
    const id = FIRST_ID + index, followers = Math.max(150, Math.round(Math.exp(Math.log(10000) + (rnd() + rnd() + rnd() - 1.5) * 2.2)));
    const hasTikTok = rnd() < 0.8, hasInstagram = rnd() < 0.7 || !hasTikTok;
    return { id, name: `KOL Sim ${String(index + 1).padStart(2, '0')}`, city: pick(cities), niche: pick(niches), followers, tier: tierOf(followers),
      tiktok: hasTikTok ? `@sim_tt_${index + 1}` : null, ttFollowers: hasTikTok ? followers : null,
      instagram: hasInstagram ? `@sim_ig_${index + 1}` : null, igFollowers: hasInstagram ? Math.round(followers * (0.5 + rnd())) : null,
      mapped: index % 8 !== 7, // every 8th KOL was never mapped by HQ (no verified account)
      behaviour: (roll => (roll < 0.12 ? 'ghost' : roll < 0.24 ? 'stall' : roll < 0.52 ? 'revise' : 'smooth'))(rnd()) };
  });
  // Three pairs of KOLs registered with the same TikTok handle under different users (duplicate registration).
  const twins = [[3, 30], [11, 38], [20, 44]].map(([x, y], pair) => {
    // Both users are mapped to the same TikTok handle and have no Instagram, so the TikTok job is the only one they can take.
    for (const k of [kols[x], kols[y]]) Object.assign(k, { tiktok: `@sim_twin_${pair + 1}`, ttFollowers: 4000 + pair * 1500, followers: 4000 + pair * 1500, tier: 'Nano', instagram: null, igFollowers: null, mapped: true, niche: 'Foodies', behaviour: 'smooth' });
    return [kols[x], kols[y]];
  });
  for (const k of kols) {
    await q('INSERT INTO user (user_id, firstname, email, role_id, company_id, active) VALUES (?,?,?,?,?,1)', [k.id, k.name, `${k.id}@example.test`, 3, COMPANY]);
    await q('INSERT INTO user_t_program_access (user_id, program_id, company_id) VALUES (?,103,?)', [k.id, COMPANY]);
    await q("INSERT INTO user_permission (user_id, company_id, permission_key, module_key, active) VALUES (?,?,'kol.apply','kol',1)", [k.id, COMPANY]);
    if (k.mapped) await q('INSERT INTO data_t_job_form_response (name, instagram_username, followers_ig, tiktok_username, followers_tt, niche, mapped_user_id) VALUES (?,?,?,?,?,?,?)', [k.name, k.instagram, k.igFollowers, k.tiktok, k.ttFollowers, k.niche, k.id]);
  }

  console.error('[sim] population');
  // ---- Jobs ----
  await q("INSERT INTO t_job_list (job_id, job_code, title, company_id, created_by, pic_id, platform_id, job_status, visibility, quota, deadline_at) VALUES (2,'SIM-2','Cimol Bojot AA Visit Instagram',?,?,?,2,'draft','public',8,DATE_ADD(NOW(), INTERVAL 7 DAY))", [COMPANY, ADMIN, ADMIN]);
  await q("UPDATE t_job_list SET title = 'Cimol Bojot AA Visit TikTok', quota = 12 WHERE job_id = 1");
  await q("INSERT INTO data_job_campaign (campaign_id, job_id, campaign_name, brand_name, created_by) VALUES (2,2,'Cimol Bojot AA IG','Cimol Bojot AA',?)", [ADMIN]);
  const form = [
    { key: 'visit_date', label: 'Tanggal visit', type: 'select', required: true, options: ['11 Maret', '12 Maret', '13 Maret', '14 Maret', '15 Maret'] },
    { key: 'pillar', label: 'Content pillar', type: 'select', required: true, options: ['Pilar 1', 'Pilar 2', 'Pilar 3'] },
    { key: 'domisili', label: 'Domisili', type: 'text', required: true },
    { key: 'catatan', label: 'Catatan', type: 'textarea' },
  ];
  const plan = [{ title: 'Preview draft + Mirroring', deadline: day(10), output_owner: 'creator', posting_required: true }, { title: 'Absen kunjungan outlet', deadline: day(6), output_owner: 'brand', posting_required: false }];
  const specs = { 1: { fee: 350000, min: 1000, quota: 12, platform: 'TikTok' }, 2: { fee: 500000, min: 5000, quota: 8, platform: 'Instagram' } };
  for (const [jobId, spec] of Object.entries(specs)) {
    const published = await call('publishJob', ADMIN, { body: { job_id: Number(jobId), brief: { sow: 'Visit + Mirroring (1 konten)', deliverables: ['x'], fee_idr: spec.fee, niches: ['Foodies', 'Lifestyle', 'Reviewer'], requirements: { min_followers: spec.min }, form, deliverable_plan: plan } } });
    assert.equal(published.code, 201, `publish job ${jobId}: ${JSON.stringify(published.data)}`);
  }

  console.error('[sim] jobs');
  // ---- Phase 1: KOLs browse and apply by spec ----
  const log = new Map(kols.map(k => [k.id, { ...k, job: null, apply: '', blocked: [], admin: '', reason: '', drafts: 0, review: '', posted: false, views: 0, er: null, payout: 0 }]));
  const applyOnce = async k => {
    const row = log.get(k.id);
    const catalog = (await call('searchJobs', k.id, { query: {} })).data.data.items;
    const options = [];
    for (const item of catalog) {
      const detail = (await call('jobDetail', k.id, { params: { job_id: String(item.job_id) } })).data.data;
      options.push(detail);
      if (detail.can_apply) { row.job = detail.job_id; row.platformPicked = detail.platform; row.apply = 'pending'; break; }
      row.blocked.push(`${detail.platform}:${detail.blocked_reason}`);
    }
    if (!row.job) { row.apply = `ditolak sistem: ${row.blocked.join(', ')}`; return; }
    const detail = options.at(-1);
    const answers = { visit_date: pick(['11 Maret', '12 Maret', '13 Maret', '14 Maret', '15 Maret']), pillar: pick(['Pilar 1', 'Pilar 2', 'Pilar 3']), domisili: k.city, catatan: '' };
    if (rnd() < 0.1) { // a sloppy first attempt: invalid select value, fixed after the field error is shown
      const bad = await call('takeJob', k.id, { body: { job_id: row.job, brief_revision: detail.brief_revision, answers: { ...answers, pillar: 'Pilar 9' } } });
      assert.equal(bad.code, 422); assert.ok(bad.data.fieldErrors?.pillar);
      row.apply = 'pending (perbaiki form)';
    }
    const res = await call('takeJob', k.id, { body: { job_id: row.job, brief_revision: detail.brief_revision, answers } });
    if (res.code === 201) row.apply = 'masuk antrean';
    else { row.apply = `ditolak: ${res.data.code ?? res.code}`; row.job = null; row.blocked.push(res.data.code ?? String(res.code)); }
  };
  for (const [first] of twins) await applyOnce(first); // the first of each duplicate pair registers first
  const rest = kols.filter(k => !twins.some(([first]) => first.id === k.id));
  for (let i = 0; i < rest.length; i += 8) await Promise.all(rest.slice(i, i + 8).map(applyOnce)); // concurrent waves

  console.error('[sim] phase1 done');
  // ---- Phase 2: admin approves up to quota, rejects the rest ----
  const verdicts = {};
  for (const jobId of [1, 2]) {
    const quota = specs[jobId].quota;
    const list = (await call('adminApplicants', ADMIN, { params: { job_id: String(jobId) }, query: {} })).data.data.items;
    const ranked = [...list].sort((a, b) => (b.account?.followers ?? 0) - (a.account?.followers ?? 0));
    let confirmed = 0;
    for (const applicant of ranked) {
      const row = log.get(applicant.user_id);
      const wantsReject = !/Foodies|Lifestyle/.test(row.niche) || (rnd() < 0.12 && confirmed < quota - 1);
      if (wantsReject) {
        const r = await call('rejectApplicant', ADMIN, { body: { pickup_id: applicant.application_id, reason: /Foodies|Lifestyle/.test(row.niche) ? 'Konten sebelumnya kurang cocok dengan brand.' : 'Niche tidak sesuai kebutuhan campaign (hanya Reviewer).' } });
        assert.equal(r.code, 200, `reject ${JSON.stringify(r.data)}`); row.admin = 'ditolak'; row.reason = r.data.data?.reason ?? 'ok'; continue;
      }
      const approved = await call('approveApplicant', ADMIN, { body: { pickup_id: applicant.application_id } });
      if (approved.code === 201) { confirmed++; row.admin = 'diterima'; row.assignmentId = approved.data.data.campaign_assignment_id; }
      else { assert.equal(approved.code, 409, `unexpected ${JSON.stringify(approved.data)}`); const r = await call('rejectApplicant', ADMIN, { body: { pickup_id: applicant.application_id, reason: 'Kuota job sudah penuh.' } }); assert.equal(r.code, 200); row.admin = 'ditolak (kuota penuh)'; row.reason = 'Kuota job sudah penuh.'; }
    }
    verdicts[jobId] = { applicants: list.length, confirmed };
    assert.ok(confirmed <= quota, `job ${jobId} confirmed ${confirmed} > quota ${quota}`);
  }

  console.error('[sim] phase2 done');
  // ---- Phase 3: confirmed KOLs report work; admin reviews each link; payout ----
  const hq = { userId: ADMIN, programId: 103, companyId: COMPANY, product: 'hq' };
  const creatorOf = id => ({ userId: id, programId: 103, companyId: COMPANY, product: 'creator' });
  let gateRefusals = 0, incomplete = 0;
  for (const row of [...log.values()].filter(r => r.admin === 'diterima')) {
    const actor = creatorOf(row.id), assignmentId = row.assignmentId;
    const mine = await service.getAssignment(actor, assignmentId);
    assert.equal(mine.creatorUserId ?? row.id, row.id);
    const posting = mine.deliverables.find(item => item.postingRequired);
    if (row.behaviour === 'ghost') { row.review = 'tidak mengirim draft'; await assert.rejects(service.requestPayout(actor, assignmentId), e => e.code === 'PAYOUT_GATE_CLOSED'); gateRefusals++; continue; }
    await service.submitDraft(actor, posting.id, { url: `https://drive.example.test/${row.id}/draft-1`, note: 'Draft pertama' }); row.drafts = 1;
    if (row.behaviour === 'revise') {
      await service.reviewDraft(hq, posting.id, { decision: 'revision_requested', draftVersion: 1, note: 'Tambahkan info menu baru dan perbaiki audio.' });
      await service.submitDraft(actor, posting.id, { url: `https://drive.example.test/${row.id}/draft-2`, note: 'Revisi 1' }); row.drafts = 2;
    }
    if (!incomplete) { await assert.rejects(service.reviewDraft(hq, posting.id, { decision: 'approved', draftVersion: row.drafts, approvals: ['client'] }), e => e.code === 'APPROVALS_INCOMPLETE'); incomplete++; }
    await service.reviewDraft(hq, posting.id, { decision: 'approved', draftVersion: row.drafts, approvals: ['client', 'owner'] });
    row.review = row.drafts === 2 ? 'revisi lalu disetujui' : 'disetujui';
    if (row.behaviour === 'stall') { row.review += '; belum posting'; await assert.rejects(service.requestPayout(actor, assignmentId), e => e.code === 'PAYOUT_GATE_CLOSED'); gateRefusals++; continue; }
    await service.recordPosting(actor, posting.id, { url: `https://www.example.test/reel/${row.id}`, postedAt: wib() }); row.posted = true;
    const views = Math.max(100, Math.round(row.followers * (0.3 + rnd() * 1.2))), likes = Math.round(views * (0.03 + rnd() * 0.06));
    const metrics = { likes, comments: Math.round(likes * 0.1), shares: Math.round(likes * 0.03), saves: Math.round(likes * 0.05), reposts: 0, views };
    await service.recordInsight(actor, posting.id, { id: `insight-${row.id}`, capturedAt: wib(), metrics });
    row.views = views; row.er = Number((((likes + metrics.comments + metrics.shares + metrics.saves) / views) * 100).toFixed(2));
    await service.requestPayout(actor, assignmentId);
    const fee = specs[row.job].fee;
    const paid = await service.recordPayout(hq, assignmentId, { id: `payout-${row.id}`, amount: fee, paidAt: wib(), evidence: `TRX-SIM-${row.id}` });
    assert.equal(paid.payouts.reduce((s, p) => s + p.amount, 0), fee);
    row.payout = fee;
  }

  console.error('[sim] phase3 done');
  // ---- Invariants ----
  const rows = [...log.values()];
  const count = fn => rows.filter(fn).length;
  const ttQuota = (await q("SELECT COUNT(*) n FROM data_t_job_pickup WHERE job_id = 1 AND pickup_status = 'picked'"))[0].n;
  const igQuota = (await q("SELECT COUNT(*) n FROM data_t_job_pickup WHERE job_id = 2 AND pickup_status = 'picked'"))[0].n;
  assert.ok(ttQuota <= 12 && igQuota <= 8, 'quota never exceeded');
  assert.equal(count(r => r.admin === 'diterima'), Number(ttQuota) + Number(igQuota));
  assert.equal(Number((await q('SELECT COUNT(*) n FROM t_cineva_assignment'))[0].n), count(r => r.admin === 'diterima'), 'one Campaign Operations assignment per confirmed KOL');
  assert.equal(count(r => r.payout > 0 && !r.posted), 0, 'nobody is paid without a posting');
  for (const [a, b] of twins) { assert.equal(log.get(a.id).apply, 'masuk antrean', `twin ${a.id} registers first`); assert.ok(log.get(b.id).blocked.includes('DUPLICATE_ACCOUNT'), `twin ${b.id} is refused as a duplicate`); assert.equal(log.get(b.id).job, null); }
  const someKol = rows.find(r => r.admin === 'diterima');
  const otherAssignment = rows.find(r => r.admin === 'diterima' && r.id !== someKol.id).assignmentId;
  await assert.rejects(service.getAssignment(creatorOf(someKol.id), otherAssignment), 'a KOL cannot open another KOL\'s assignment');
  const paidTotal = rows.reduce((s, r) => s + r.payout, 0);
  assert.equal(Number((await q('SELECT COALESCE(SUM(amount),0) n FROM t_cineva_payout'))[0].n), paidTotal, 'ledger equals what Finance recorded');

  // ---- Report ----
  const summary = {
    kols: KOLS, byTier: ['Nano', 'Micro', 'Macro'].map(t => [t, count(r => r.tier === t)]),
    blockedBySystem: count(r => r.apply.startsWith('ditolak sistem')),
    blockedAccountRequired: count(r => r.apply.includes('ACCOUNT_REQUIRED')), blockedBelowMin: count(r => r.apply.includes('BELOW_MIN_FOLLOWERS')),
    duplicateAccount: count(r => r.blocked.includes('DUPLICATE_ACCOUNT')),
    applied: count(r => ['masuk antrean', 'pending (perbaiki form)'].includes(r.apply)),
    confirmed: count(r => r.admin === 'diterima'), rejectedByAdmin: count(r => r.admin.startsWith('ditolak') && r.apply !== ''), rejectedQuotaFull: count(r => r.admin === 'ditolak (kuota penuh)'),
    perJob: verdicts, draftsSubmitted: count(r => r.drafts > 0), revisionsRequested: count(r => r.drafts === 2), draftApproved: count(r => r.review.startsWith('disetujui') || r.review.startsWith('revisi lalu')),
    ghost: count(r => r.behaviour === 'ghost' && r.admin === 'diterima'), stalledBeforePosting: count(r => r.behaviour === 'stall' && r.admin === 'diterima'),
    posted: count(r => r.posted), payoutsRecorded: count(r => r.payout > 0), totalPaidIdr: paidTotal, payoutGateRefusals: gateRefusals,
    averageErViews: Number((rows.filter(r => r.er != null).reduce((s, r) => s + r.er, 0) / Math.max(1, count(r => r.er != null))).toFixed(2)),
  };
  const kolSheet = rows.map(r => ({ ID: r.id, Nama: r.name, Domisili: r.city, Niche: r.niche, Tier: r.tier, Followers: r.followers, 'Akun terverifikasi': r.mapped ? 'ya' : 'tidak', Perilaku: r.behaviour,
    'Job dipilih': r.job ?? '-', 'Hasil lamaran': r.apply, 'Keputusan admin': r.admin || '-', Alasan: r.reason || '-', 'Draft terkirim': r.drafts, 'Review link': r.review || '-', 'Sudah posting': r.posted ? 'ya' : 'tidak', Views: r.views || '-', 'ER views (%)': r.er ?? '-', 'Dicairkan (Rp)': r.payout }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(Object.entries(summary).map(([k, v]) => ({ Ukuran: k, Nilai: typeof v === 'object' ? JSON.stringify(v) : v }))), 'Ringkasan');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(kolSheet), 'Per KOL');
  fs.mkdirSync(path.join(root, '3.Knowledge/reports'), { recursive: true });
  XLSX.writeFile(wb, path.join(root, '3.Knowledge/reports/KOL_Simulasi_Banyak_KOL_2026_12_01.xlsx'));
  console.log(JSON.stringify(summary, null, 1));
  await pool.end(); await servicePool.end();
}
main().catch(error => { console.error(error); process.exitCode = 1; });
