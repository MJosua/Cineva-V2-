/**
 * Integration run of the real pilot handlers against the disposable MySQL (see dev_db.cjs).
 * Run: node --test 3.Knowledge/scripts/kol_pilot_2026_12_01/integration.cjs (resets the dev database first)
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const fs = require('node:fs');
const path = require('node:path');
const { DB, cfg, reset } = require('./dev_db.cjs');
const mysql = require(path.resolve(__dirname, '../../../2.Backend/Integrated-API/node_modules/mysql2'));

process.env.CINEVA_KOL_TENANT_ID = '7';
process.env.CINEVA_KOL_PROGRAM_ID = '103';
process.env.CINEVA_KOL_PERMISSION_MODULE = 'kol';

const pool = mysql.createPool({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB, connectionLimit: 5 });
const file = path.resolve(__dirname, '../../../2.Backend/Integrated-API/controller/hots_controller/jobmarketplace/CinevaApplications.js');
const mod = new Module(file);
mod.require = () => ({ dbHots: pool });
mod._compile(fs.readFileSync(file, 'utf8'), file);
const handlers = mod.exports;
const q = async (sql, params = []) => (await pool.promise().query(sql, params))[0];

async function call(name, user, { body = {}, query = {}, params = {}, company = 5 } = {}) {
  const res = { status(code) { this.code = code; return this; }, json(data) { this.data = data; } };
  const req = { body, query, params, dataToken: { user_id: user, tenant_id: 7, company_id: company, role_id: 3 } };
  await handlers[name](req, res, error => { res.error = error; });
  if (res.error) throw res.error;
  return res;
}
const brief = { sow: '1x video visit', deliverables: ['Draft', 'Reels'], fee_idr: 350000, niches: ['Foodies'] };
const form = [
  { key: 'visit_day', label: 'Hari kunjungan', type: 'select', required: true, options: ['Sabtu', 'Minggu'] },
  { key: 'people', label: 'Jumlah orang', type: 'number', required: true },
  { key: 'note', label: 'Catatan', type: 'textarea' },
];
const answers = { visit_day: 'Sabtu', people: '2', note: 'Tanpa pedas' };
const apply = (user, extra = {}) => call('takeJob', user, { body: { job_id: 1, brief_revision: 2, answers, ...extra } });

test.before(() => reset());
test.after(() => pool.end());

test('publish needs kol.publish, then writes JSON ticket revision 1 and opens the job', async () => {
  assert.equal((await call('publishJob', 9, { body: { job_id: 1, brief } })).code, 403);
  assert.equal((await q('SELECT job_status FROM t_job_list WHERE job_id = 1'))[0].job_status, 'draft');
  const r = await call('publishJob', 8, { body: { job_id: 1, brief } });
  assert.equal(r.code, 201);
  assert.equal(r.data.data.revision, 1);
  const [job] = await q('SELECT job_status, published_at FROM t_job_list WHERE job_id = 1');
  assert.equal(job.job_status, 'open');
  assert.ok(job.published_at);
  const [ticket] = await q("SELECT tenant_id, company_id, service_id, revision, ref_entity_type, ref_entity_id, json_snapshot FROM t_ticket WHERE service_id = 20");
  assert.deepEqual([ticket.tenant_id, ticket.company_id, ticket.ref_entity_type, ticket.ref_entity_id], [7, 5, 'job', 1]);
  assert.equal(ticket.json_snapshot.brief.fee_idr, 350000);
});

test('republish bumps the revision on the same ticket', async () => {
  const r = await call('publishJob', 8, { body: { job_id: 1, brief: { ...brief, fee_idr: 400000, form, requirements: { min_followers: 1000 } } } });
  assert.equal(r.code, 200);
  assert.equal(r.data.data.revision, 2);
  assert.equal((await q('SELECT COUNT(*) AS n FROM t_ticket WHERE service_id = 20'))[0].n, 1);
});

test('catalog and detail serve the published job to a KOL of the same company only', async () => {
  const list = await call('searchJobs', 9, { query: { niche: 'Foodies', platform: 'TikTok', q: 'Cimol' } });
  assert.equal(list.code, 200);
  assert.deepEqual(list.data.data.items.map(i => [i.job_id, i.fee_idr, i.brief_revision]), [[1, 400000, 2]]);
  assert.equal((await call('searchJobs', 9, { query: { niche: 'Beauty' } })).data.data.items.length, 0);
  assert.equal((await call('searchJobs', 9, { query: { q: '%' } })).data.data.items.length, 0);
  const detail = await call('jobDetail', 9, { params: { job_id: '1' } });
  assert.equal(detail.data.data.can_apply, true);
  assert.equal((await call('jobDetail', 11, { params: { job_id: '1' }, company: 6 })).code, 404);
  assert.equal((await call('searchJobs', 11, { company: 6 })).data.data.items.length, 0);
});

test('apply is single per KOL and the application records the brief revision', async () => {
  const first = await apply(9);
  assert.equal(first.code, 201);
  assert.equal((await apply(9)).code, 409);
  const detail = await call('jobDetail', 9, { params: { job_id: '1' } });
  assert.equal(detail.data.data.blocked_reason, 'ALREADY_APPLIED');
  const [rev] = await q("SELECT value FROM t_ticket_detail WHERE cstm_col = 'brief_revision'");
  assert.equal(rev.value, '2');
  const mine = await call('myApplications', 9, { query: { group: 'lamaran' } });
  assert.equal(mine.data.data.items.length, 1);
  assert.equal((await call('myApplications', 10)).data.data.items.length, 0);
  assert.equal((await apply(10)).code, 201);
});

test('dynamic form and account gate on the real database', async () => {
  // Nobody else has applied yet in this test's view: users 12 and 13 never applied, 9 and 10 already did.
  const nothing = await apply(12, { answers: {} });
  assert.equal(nothing.code, 409);
  assert.equal(nothing.data.code, 'ACCOUNT_REQUIRED', 'no mapped account for user 12');
  const few = await apply(13);
  assert.equal(few.data.code, 'BELOW_MIN_FOLLOWERS', 'user 13 has 150 TikTok followers, minimum is 1000');
  assert.equal((await q('SELECT COUNT(*) AS n FROM data_t_job_pickup WHERE user_id IN (12, 13)'))[0].n, 0, 'refused applications leave no rows');
  const stale = await apply(9, { brief_revision: 1 });
  assert.equal(stale.data.code, 'BRIEF_CHANGED');
  const detail12 = await call('jobDetail', 12, { params: { job_id: '1' } });
  assert.equal(detail12.data.data.blocked_reason, 'ACCOUNT_REQUIRED');
  assert.equal(detail12.data.data.eligibility.account, null);
  assert.equal(detail12.data.data.brief.form.length, 3, 'the form travels with the brief');
  const detail9 = await call('jobDetail', 9, { params: { job_id: '1' } });
  assert.deepEqual(detail9.data.data.eligibility, { required: true, account: { platform: 'TikTok', username: '@kol_satu', followers: 12000 }, min_followers: 1000 });
  const [ticket] = await q("SELECT form_version, json_snapshot FROM t_ticket WHERE service_id = 19 AND created_by = 9");
  assert.equal(ticket.form_version, 2);
  assert.equal(ticket.json_snapshot.brief_revision, 2);
  assert.deepEqual(ticket.json_snapshot.account, { platform: 'TikTok', username: '@kol_satu', followers: 12000 });
  assert.deepEqual(ticket.json_snapshot.answers.map(a => [a.key, a.label, a.value]), [['visit_day', 'Hari kunjungan', 'Sabtu'], ['people', 'Jumlah orang', '2'], ['note', 'Catatan', 'Tanpa pedas']]);
  const rows = await q("SELECT cstm_col, lbl_col, value FROM t_ticket_detail WHERE cstm_col LIKE 'answer\\_%' OR cstm_col IN ('social_account', 'followers') ORDER BY id LIMIT 5");
  assert.deepEqual(rows.map(r => [r.cstm_col, r.value]), [['social_account', 'TikTok @kol_satu'], ['followers', '12000'], ['answer_visit_day', 'Sabtu'], ['answer_people', '2'], ['answer_note', 'Tanpa pedas']]);
  const bad = await apply(13, { answers: { visit_day: 'Senin' } });
  assert.equal(bad.data.code, 'BELOW_MIN_FOLLOWERS', 'eligibility is checked before answers');
});

test('the same social account cannot apply to a job through a second user', async () => {
  // User 12 is mapped to the same TikTok handle as user 9 (different case, with @), who already applied.
  const seeded = await q("INSERT INTO data_t_job_form_response (name, tiktok_username, followers_tt, mapped_user_id) VALUES ('Kembaran', '@KOL_SATU', 5000, 12)");
  try {
    const twin = await apply(12);
    assert.equal(twin.code, 409);
    assert.equal(twin.data.code, 'DUPLICATE_ACCOUNT');
    assert.equal((await q('SELECT COUNT(*) AS n FROM data_t_job_pickup WHERE user_id = 12'))[0].n, 0, 'the refused application leaves nothing behind');
  } finally {
    await q('DELETE FROM data_t_job_form_response WHERE response_id = ?', [seeded.insertId]);
  }
});

test('invalid answers are refused field by field and leave nothing behind', async () => {
  await q('UPDATE data_t_job_form_response SET followers_tt = 5000 WHERE mapped_user_id = 13');
  const before = (await q('SELECT COUNT(*) AS n FROM data_t_job_pickup'))[0].n;
  const bad = await apply(13, { answers: { visit_day: 'Senin', people: 'banyak', surprise: 'x' } });
  assert.equal(bad.code, 422);
  assert.deepEqual(Object.keys(bad.data.fieldErrors).sort(), ['people', 'surprise', 'visit_day']);
  assert.equal((await q('SELECT COUNT(*) AS n FROM data_t_job_pickup'))[0].n, before, 'rollback leaves no pickup');
  assert.equal((await q('SELECT COUNT(*) AS n FROM t_ticket WHERE service_id = 19 AND created_by = 13'))[0].n, 0);
  await q('UPDATE data_t_job_form_response SET followers_tt = 150 WHERE mapped_user_id = 13');
});

test('approval writes the assignment with platform_target under strict mode and enforces quota', async () => {
  const [p9] = await q('SELECT pickup_id FROM data_t_job_pickup WHERE user_id = 9');
  const [p10] = await q('SELECT pickup_id FROM data_t_job_pickup WHERE user_id = 10');
  assert.equal((await call('approveApplicant', 9, { body: { pickup_id: p9.pickup_id } })).code, 403);
  const ok = await call('approveApplicant', 8, { body: { pickup_id: p9.pickup_id } });
  assert.equal(ok.code, 201);
  const [asg] = await q('SELECT user_id, platform_target, ticket_id, status_visit FROM data_job_talent_assignment');
  assert.deepEqual([asg.user_id, asg.platform_target, asg.status_visit], [9, 'TikTok', 'pending']);
  const full = await call('approveApplicant', 8, { body: { pickup_id: p10.pickup_id } });
  assert.equal(full.code, 409);
  assert.equal((await q('SELECT COUNT(*) AS n FROM data_job_talent_assignment'))[0].n, 1);
  assert.equal((await q('SELECT pickup_status FROM data_t_job_pickup WHERE pickup_id = ?', [p10.pickup_id]))[0].pickup_status, 'requested');
  assert.equal((await call('approveApplicant', 8, { body: { pickup_id: p9.pickup_id } })).code, 409);
});

test('admin desk lists jobs with counts and applicants, and refuses KOL accounts', async () => {
  const jobs = await call('adminJobs', 8);
  assert.equal(jobs.code, 200);
  assert.deepEqual(jobs.data.data.items.map(i => [i.job_id, i.status, i.pending, i.filled, i.brief_revision]), [[1, 'open', 1, 1, 2]]);
  assert.equal((await call('adminJobs', 8, { query: { status: 'weird' } })).code, 400);
  const applicants = await call('adminApplicants', 8, { params: { job_id: '1' } });
  assert.deepEqual(applicants.data.data.items.map(i => [i.name, i.status]), [['KOL Satu', 'picked'], ['KOL Dua', 'requested']]);
  assert.equal(applicants.data.data.items[0].account.username, '@kol_satu', 'admin sees the account the KOL applied with');
  assert.equal(applicants.data.data.items[1].answers.find(a => a.key === 'visit_day').value, 'Sabtu');
  assert.ok(!JSON.stringify(applicants.data).includes('example.test'));
  assert.equal((await call('adminJobs', 9)).code, 403);
  assert.equal((await call('adminApplicants', 9, { params: { job_id: '1' } })).code, 403);
  assert.equal((await call('adminApplicants', 8, { params: { job_id: '1' }, company: 6 })).code, 403);
});

test('rejection stores a readable reason, releases the application, and is visible to the KOL', async () => {
  const [p10] = await q('SELECT pickup_id FROM data_t_job_pickup WHERE user_id = 10');
  assert.equal((await call('rejectApplicant', 8, { body: { pickup_id: p10.pickup_id, reason: ' ' } })).code, 422);
  assert.equal((await call('rejectApplicant', 9, { body: { pickup_id: p10.pickup_id, reason: 'x' } })).code, 403);
  const done = await call('rejectApplicant', 8, { body: { pickup_id: p10.pickup_id, reason: 'Niche belum sesuai dengan brief.' } });
  assert.equal(done.code, 200);
  const [row] = await q('SELECT pickup_status, released_at FROM data_t_job_pickup WHERE pickup_id = ?', [p10.pickup_id]);
  assert.equal(row.pickup_status, 'released');
  assert.ok(row.released_at);
  const [ticket] = await q("SELECT status, reject_reason FROM t_ticket WHERE service_id = 19 AND created_by = 10");
  assert.deepEqual([ticket.status, ticket.reject_reason], ['rejected', 'Niche belum sesuai dengan brief.']);
  assert.equal((await q('SELECT COUNT(*) AS n FROM data_job_talent_assignment'))[0].n, 1, 'no assignment is created');
  const detail = await call('jobDetail', 10, { params: { job_id: '1' } });
  assert.equal(detail.data.data.blocked_reason, 'REJECTED');
  assert.equal(detail.data.data.application.reason, 'Niche belum sesuai dengan brief.');
  const mine = await call('myApplications', 10, { query: { group: 'selesai' } });
  assert.deepEqual(mine.data.data.items.map(i => [i.status, i.reason]), [['released', 'Niche belum sesuai dengan brief.']]);
  assert.equal((await apply(10)).code, 409, 'one application per KOL and job');
  assert.equal((await call('rejectApplicant', 8, { body: { pickup_id: p10.pickup_id, reason: 'lagi' } })).code, 409);
  const [p9] = await q('SELECT pickup_id FROM data_t_job_pickup WHERE user_id = 9');
  assert.equal((await call('rejectApplicant', 8, { body: { pickup_id: p9.pickup_id, reason: 'sudah dikonfirmasi' } })).code, 409, 'a confirmed slot cannot be rejected');
});

test('revoked program access blocks an existing KOL immediately', async () => {
  await q('UPDATE user_t_program_access SET revoked_at = NOW() WHERE user_id = 10');
  const r = await call('searchJobs', 10);
  assert.equal(r.code, 403);
});
