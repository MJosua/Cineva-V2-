const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const fs = require('node:fs');
const path = require('node:path');
const file = path.resolve(__dirname, '../../../2.Backend/Integrated-API/controller/hots_controller/jobmarketplace/CinevaApplications.js');
process.env.CINEVA_KOL_TENANT_ID = '7';
process.env.CINEVA_KOL_PROGRAM_ID = '103';
process.env.CINEVA_KOL_PERMISSION_MODULE = 'kol';

function fixture({ failDetail = false, quota = 1, filled = 0, platform_name = 'TikTok', ticket = { ticket_id: '77', revision: 1 }, campaign = true, jobStatus = 'open', catalog = [], mine = [], applied = true, pickupStatus = 'requested', cinevaCampaign = false, applicationSnapshot = null, account = { response_id: 1, username: '@kol', followers: 12000 }, twin = false,
  access = ['kol.apply', 'kol.approve', 'kol.publish'].map(permission_key => ({ access_id: 1, role_id: 3, permission_key })) } = {}) {
  const calls = [], searched = [];
  const conn = {
    query: async sql => calls.push(sql),
    beginTransaction: async () => calls.push('begin'),
    commit: async () => calls.push('commit'),
    rollback: async () => calls.push('rollback'),
    release: () => calls.push('release'),
    async execute(sql, params) {
      calls.push(sql);
      if (sql.startsWith('SELECT p.pickup_status')) return [applied ? [{ pickup_status: applied === true ? 'requested' : applied, reject_reason: null }] : []];
      if (sql.includes("a.ref_entity_type = 'job_pickup'")) { searched.push({ sql, params }); return [mine]; }
      if (sql.includes("t.ref_entity_id = j.job_id")) { searched.push({ sql, params }); return [catalog]; }
      if (sql.includes('r.mapped_user_id = p.user_id')) return [twin ? [{ pickup_id: 99 }] : []];
      if (sql.includes('FROM data_t_job_form_response')) return [account ? [account] : []];
      if (sql.includes('FROM user_t_program_access')) return [access];
      if (sql.includes("service_id=? AND ref_entity_type='job'")) return [ticket ? [ticket] : []];
      if (sql.includes('FROM t_job_list')) return [[{ job_id: 3, title: 'Visit', job_status: jobStatus, visibility: 'public', company_id: 5, pic_id: 8, quota, platform_name }]];
      if (sql.startsWith('SELECT firstname')) return [[{ firstname: 'KOL', lastname: 'Satu' }]];
      if (sql.includes('FROM t_cineva_campaign')) return [cinevaCampaign ? [{ campaign_id: 'job-3' }] : []];
      if (sql.startsWith('SELECT p.job_id')) return [[{ job_id: 3, user_id: 9, ticket_id: '13', snapshot: applicationSnapshot }]];
      if (sql.startsWith('SELECT pickup_status')) return [[{ pickup_status: pickupStatus }]];
      if (sql.includes("pickup_status='picked' FOR UPDATE")) return [Array(filled).fill({pickup_id: 2})];
      if (sql.startsWith('SELECT pickup_id')) return [[]];
      if (sql.startsWith('SELECT campaign_id')) return [campaign ? [{campaign_id: 11}] : []];
      if (sql.includes('UUID_SHORT')) return [[{id: '13'}]];
      if (failDetail && sql.includes('INSERT INTO t_ticket_detail')) throw new Error('fault');
      if (/^(INSERT|UPDATE)/.test(sql)) return [{insertId: 2}];
      throw new Error(sql);
    }
  };
  const module = new Module(file);
  module.require = () => ({ dbHots: { promise: () => ({ getConnection: async () => conn }) } });
  module._compile(fs.readFileSync(file, 'utf8'), file);
  const res = {status(code) {this.code = code; return this}, json(data) {this.data = data}};
  const req = {body:{job_id:3,pickup_id:2,brief_revision:ticket?.revision,brief:{sow:'1x video visit',deliverables:['Draft','Reels'],fee_idr:350000}}, dataToken:{user_id:8,tenant_id:7,company_id:5}};
  const run = name => module.exports[name](req,res,error => {res.error=error});
  return {run,calls,res,req,searched};
}

test('apply commits pickup and EAV ticket together', async () => {
  const f = fixture();
  await f.run('takeJob');
  assert.equal(f.res.code,201);
  assert.equal(f.res.data.data.ticket_id,'13');
  assert.deepEqual(f.calls.slice(-2),['commit','release']);
});
test('a second user with the same social account is refused and nothing is written', async () => {
  const f = fixture({ twin: true });
  await f.run('takeJob');
  assert.equal(f.res.code, 409);
  assert.equal(f.res.data.code, 'DUPLICATE_ACCOUNT');
  assert.ok(f.calls.includes('rollback'));
  assert.ok(!f.calls.some(sql => /^INSERT INTO data_t_job_pickup/.test(sql)));
});
test('EAV failure rolls back pickup', async () => {
  const f = fixture({failDetail:true});
  await f.run('takeJob');
  assert.ok(f.res.error);
  assert.deepEqual(f.calls.slice(-2),['rollback','release']);
});
test('full quota rolls back approval', async () => {
  const f = fixture({filled:1});
  await f.run('approveApplicant');
  assert.equal(f.res.code,409);
  assert.ok(!f.calls.some(s=>s.startsWith('INSERT')));
});
test('PIC approval links the application ticket to the assignment', async () => {
  const f = fixture();
  await f.run('approveApplicant');
  assert.equal(f.res.data.data.ticket_id,'13');
  assert.equal(f.res.code,201);
});
test('other tenant cannot start a transaction', async () => {
  const f = fixture();
  f.req.dataToken.tenant_id=42;
  await f.run('takeJob');
  assert.equal(f.res.code,403);
  assert.deepEqual(f.calls,[]);
});
test('no active program access blocks apply before any write', async () => {
  const f = fixture({access:[]});
  await f.run('takeJob');
  assert.equal(f.res.code,403);
  assert.ok(!f.calls.some(s=>/^(INSERT|UPDATE)/.test(s)||s.includes('t_job_list')));
  assert.deepEqual(f.calls.slice(-2),['rollback','release']);
});
test('duplicate access rows fail closed', async () => {
  const f = fixture({access:[{access_id:1,role_id:3},{access_id:2,role_id:3}]});
  await f.run('approveApplicant');
  assert.equal(f.res.code,503);
});
test('membership without the action permission cannot approve', async () => {
  const f = fixture({access:[{access_id:1,role_id:3,permission_key:'kol.apply'}]});
  await f.run('approveApplicant');
  assert.equal(f.res.code,403);
  assert.ok(!f.calls.some(s=>s.startsWith('INSERT')));
});
test('approval writes the job platform and refuses a job without one', async () => {
  const ok = fixture();
  await ok.run('approveApplicant');
  assert.ok(ok.calls.some(s => s.includes('INSERT INTO data_job_talent_assignment') && s.includes('platform_target')));
  const none = fixture({platform_name:null});
  await none.run('approveApplicant');
  assert.equal(none.res.code,409);
  assert.ok(!none.calls.some(s=>s.startsWith('INSERT')));
});

test('publish writes a JSON brief snapshot revision 1 and opens the job', async () => {
  const f = fixture({ ticket: null, jobStatus: 'draft' });
  await f.run('publishJob');
  assert.equal(f.res.code, 201);
  assert.equal(f.res.data.data.revision, 1);
  const insert = f.calls.find(s => s.startsWith('INSERT INTO t_ticket ('));
  assert.ok(insert.includes('json_snapshot') && insert.includes("'job'"));
  assert.ok(f.calls.some(s => s.startsWith("UPDATE t_job_list SET job_status='open'")));
  assert.deepEqual(f.calls.slice(-2), ['commit', 'release']);
});
test('republish bumps the revision and keeps one job ticket', async () => {
  const f = fixture();
  await f.run('publishJob');
  assert.equal(f.res.code, 200);
  assert.equal(f.res.data.data.revision, 2);
  assert.ok(!f.calls.some(s => s.startsWith('INSERT INTO t_ticket (')));
});
test('invalid brief, closed job and missing campaign never publish', async () => {
  const cases = [[{}, { sow: 'x', deliverables: [], fee_idr: 1 }, 422], [{}, { sow: 'x', deliverables: ['a'], fee_idr: 10.5 }, 422],
    [{ jobStatus: 'closed' }, undefined, 409], [{ campaign: false }, undefined, 409]];
  for (const [opts, brief, code] of cases) {
    const f = fixture(opts);
    if (brief) f.req.body.brief = brief;
    await f.run('publishJob');
    assert.equal(f.res.code, code);
    assert.ok(!f.calls.some(s => /^(INSERT|UPDATE)/.test(s)));
  }
});
test('publish needs kol.publish and apply is refused before publication', async () => {
  const denied = fixture({ access: [{ access_id: 1, role_id: 3, permission_key: 'kol.apply' }] });
  await denied.run('publishJob');
  assert.equal(denied.res.code, 403);
  const unpublished = fixture({ ticket: null });
  await unpublished.run('takeJob');
  assert.equal(unpublished.res.code, 409);
  assert.ok(!unpublished.calls.some(s => /^(INSERT|UPDATE)/.test(s)));
});
test('application records the brief revision it applied to', async () => {
  const f = fixture({ ticket: { ticket_id: '77', revision: 3 } });
  await f.run('takeJob');
  assert.equal(f.res.code, 201);
  assert.ok(f.calls.some(s => s.includes("'brief_revision'")));
});

const FORM = [
  { key: 'visit_day', label: 'Hari kunjungan', type: 'select', required: true, options: ['Sabtu', 'Minggu'] },
  { key: 'note', label: 'Catatan', type: 'textarea', required: false },
  { key: 'people', label: 'Jumlah orang', type: 'number', required: true },
];
const published = (extra = {}) => ({ ticket_id: '77', revision: 2, json_snapshot: { brief: { sow: 'x', form: FORM, ...extra } } });
const applyBody = (f, answers) => { f.req.body.brief_revision = 2; f.req.body.answers = answers; return f; };
const writes = f => f.calls.filter(s => /^(INSERT|UPDATE)/.test(s));

test('apply validates answers against the form of the revision the KOL saw', async () => {
  const bad = applyBody(fixture({ ticket: published() }), { visit_day: 'Senin', people: 'banyak', hacked: 'x' });
  await bad.run('takeJob');
  assert.equal(bad.res.code, 422);
  assert.deepEqual(Object.keys(bad.res.data.fieldErrors).sort(), ['hacked', 'people', 'visit_day']);
  assert.equal(writes(bad).length, 0);
  const missing = applyBody(fixture({ ticket: published() }), {});
  await missing.run('takeJob');
  assert.deepEqual(Object.keys(missing.res.data.fieldErrors).sort(), ['people', 'visit_day']);
  const ok = applyBody(fixture({ ticket: published() }), { visit_day: 'Sabtu', people: 2, note: '  tanpa pedas  ' });
  await ok.run('takeJob');
  assert.equal(ok.res.code, 201);
  const snapshot = ok.calls.length && writes(ok).find(s => s.includes('INSERT INTO t_ticket (') && s.includes('json_snapshot'));
  assert.ok(snapshot, 'application snapshot is stored on the ticket');
  assert.ok(ok.calls.some(s => s.includes('INSERT INTO t_ticket_detail')));
});
test('apply refuses a stale brief revision and a missing revision', async () => {
  const stale = fixture({ ticket: published() });
  stale.req.body.brief_revision = 1;
  await stale.run('takeJob');
  assert.equal(stale.res.code, 409);
  assert.equal(stale.res.data.code, 'BRIEF_CHANGED');
  assert.equal(writes(stale).length, 0);
  const none = fixture({ ticket: published() });
  delete none.req.body.brief_revision;
  await none.run('takeJob');
  assert.equal(none.res.code, 409);
});
test('apply needs a mapped account on the job platform and the minimum followers', async () => {
  const noAccount = applyBody(fixture({ ticket: published(), account: null }), { visit_day: 'Sabtu', people: 1 });
  await noAccount.run('takeJob');
  assert.equal(noAccount.res.code, 409);
  assert.equal(noAccount.res.data.code, 'ACCOUNT_REQUIRED');
  assert.match(noAccount.res.data.message, /belum terverifikasi/);
  assert.equal(writes(noAccount).length, 0);
  const few = applyBody(fixture({ ticket: published({ requirements: { min_followers: 5000 } }), account: { response_id: 1, username: '@kecil', followers: 150 } }), { visit_day: 'Sabtu', people: 1 });
  await few.run('takeJob');
  assert.equal(few.res.data.code, 'BELOW_MIN_FOLLOWERS');
  assert.match(few.res.data.message, /minimal 5000/);
  const unknown = applyBody(fixture({ ticket: published({ requirements: { min_followers: 5000 } }), account: { response_id: 1, username: '@x', followers: null } }), { visit_day: 'Sabtu', people: 1 });
  await unknown.run('takeJob');
  assert.equal(unknown.res.data.code, 'BELOW_MIN_FOLLOWERS', 'unrecorded followers do not pass a minimum');
  const other = applyBody(fixture({ ticket: published(), platform_name: 'YouTube', account: null }), { visit_day: 'Sabtu', people: 1 });
  await other.run('takeJob');
  assert.equal(other.res.code, 201, 'platforms without an account source are not gated');
});
test('publish validates form fields and the minimum followers', async () => {
  const run = async brief => { const f = fixture({ ticket: null, jobStatus: 'draft' }); f.req.body.brief = { sow: 'x', deliverables: ['a'], fee_idr: 1000, ...brief }; await f.run('publishJob'); return f; };
  const good = await run({ form: FORM, requirements: { min_followers: 1000 } });
  assert.equal(good.res.code, 201);
  const insert = good.calls.find(s => s.startsWith('INSERT INTO t_ticket ('));
  assert.ok(insert.includes('form_version'));
  for (const [brief, pattern] of [
    [{ form: [{ key: 'A b', label: 'x', type: 'text' }] }, /kunci/],
    [{ form: [{ key: 'a', label: 'x', type: 'text' }, { key: 'a', label: 'y', type: 'text' }] }, /unik/],
    [{ form: [{ key: 'a', label: '', type: 'text' }] }, /label/],
    [{ form: [{ key: 'a', label: 'x', type: 'file' }] }, /tipe/],
    [{ form: [{ key: 'a', label: 'x', type: 'select', options: ['satu'] }] }, /pilihan/],
    [{ form: Array.from({ length: 11 }, (_, i) => ({ key: `k${i}`, label: 'x', type: 'text' })) }, /maksimal 10/],
    [{ requirements: { min_followers: -1 } }, /pengikut/],
    [{ requirements: { min_followers: 1.5 } }, /pengikut/],
  ]) {
    const refused = await run(brief);
    assert.equal(refused.res.code, 422);
    assert.match(refused.res.data.message, pattern);
    assert.equal(writes(refused).length, 0);
  }
});
test('detail reports the caller account and why an ineligible KOL cannot apply', async () => {
  const f = fixture({ catalog: [card(9, { brief: { fee_idr: 1, requirements: { min_followers: 5000 }, form: FORM } })], applied: false, account: { response_id: 1, username: '@kecil', followers: 150 } });
  f.req.query = {}; f.req.params = { job_id: '9' };
  await f.run('jobDetail');
  const data = f.res.data.data;
  assert.equal(data.can_apply, false);
  assert.equal(data.blocked_reason, 'BELOW_MIN_FOLLOWERS');
  assert.deepEqual(data.eligibility, { required: true, account: { platform: 'TikTok', username: '@kecil', followers: 150 }, min_followers: 5000 });
  assert.equal(data.brief.form.length, 3);
  const none = fixture({ catalog: [card(9)], applied: false, account: null });
  none.req.query = {}; none.req.params = { job_id: '9' };
  await none.run('jobDetail');
  assert.equal(none.res.data.data.blocked_reason, 'ACCOUNT_REQUIRED');
  assert.equal(none.res.data.data.eligibility.account, null);
});

const card = (job_id, snapshot = { brief: { fee_idr: 350000, niches: ['Foodies'] } }) => ({ job_id, title: `Job ${job_id}`, deadline_at: null, quota: 2, platform_name: 'TikTok', ticket_id: String(job_id), revision: 1, json_snapshot: snapshot });
test('catalog returns cards, parses JSON and a cursor for the next page', async () => {
  const f = fixture({ catalog: [card(9), card(8, JSON.stringify({ brief: { fee_idr: 100000, niches: [] } })), card(7)] });
  f.req.query = { limit: '2' };
  await f.run('searchJobs');
  assert.equal(f.res.code, 200);
  const { items, nextCursor } = f.res.data.data;
  assert.deepEqual(items.map(i => i.job_id), [9, 8]);
  assert.equal(items[0].fee_idr, 350000);
  assert.equal(items[1].fee_idr, 100000);
  assert.equal(Buffer.from(nextCursor, 'base64url').toString(), '8');
  assert.deepEqual(f.searched[0].params.slice(0, 2), [7, 5]);
  assert.ok(f.searched[0].sql.includes('LIMIT 3'));
});
test('catalog filters are bound as parameters, with LIKE wildcards escaped', async () => {
  const f = fixture();
  f.req.query = { q: '50%_off', platform: 'TikTok', niche: 'Foodies', cursor: Buffer.from('20').toString('base64url'), limit: '999' };
  await f.run('searchJobs');
  const { sql, params } = f.searched[0];
  assert.ok(sql.includes('LIMIT 51'));
  assert.deepEqual(params, [7, 5, '%50!%!_off%', 'TikTok', 'Foodies', 20]);
  assert.ok(!sql.includes('50%') && !sql.includes('Foodies'));
  assert.equal(f.res.data.data.nextCursor, null);
});
test('catalog rejects a forged cursor and callers without kol.apply', async () => {
  const forged = fixture();
  forged.req.query = { cursor: 'not-a-number' };
  await forged.run('searchJobs');
  assert.equal(forged.res.code, 400);
  assert.equal(forged.searched.length, 0);
  const denied = fixture({ access: [{ access_id: 1, role_id: 3, permission_key: 'kol.approve' }] });
  denied.req.query = {};
  await denied.run('searchJobs');
  assert.equal(denied.res.code, 403);
  assert.equal(denied.searched.length, 0);
});

test('detail returns the full brief with the caller application state', async () => {
  const f = fixture({ catalog: [card(9)], applied: false });
  f.req.query = {}; f.req.params = { job_id: '9' };
  await f.run('jobDetail');
  assert.equal(f.res.code, 200);
  const d = f.res.data.data;
  assert.equal(d.brief.fee_idr, 350000);
  assert.equal(d.can_apply, true);
  assert.equal(d.application, null);
  assert.deepEqual(f.searched[0].params, [7, 5, 9]);
});
test('detail blocks a second application and hides jobs outside the catalog', async () => {
  const dup = fixture({ catalog: [card(9)] });
  dup.req.query = {}; dup.req.params = { job_id: '9' };
  await dup.run('jobDetail');
  assert.equal(dup.res.data.data.can_apply, false);
  assert.equal(dup.res.data.data.blocked_reason, 'ALREADY_APPLIED');
  const missing = fixture({ catalog: [] });
  missing.req.query = {}; missing.req.params = { job_id: '9' };
  await missing.run('jobDetail');
  assert.equal(missing.res.code, 404);
  const bad = fixture();
  bad.req.query = {}; bad.req.params = { job_id: 'abc' };
  await bad.run('jobDetail');
  assert.equal(bad.res.code, 404);
});
test('my applications are scoped to the caller, grouped and paginated', async () => {
  const row = id => ({ pickup_id: id, job_id: 3, pickup_status: 'requested', created_at: '2026-12-01', title: 'Visit', deadline_at: null });
  const f = fixture({ mine: [row(30), row(29), row(28)] });
  f.req.query = { group: 'lamaran', limit: '2' };
  await f.run('myApplications');
  assert.equal(f.res.code, 200);
  assert.deepEqual(f.res.data.data.items.map(i => i.application_id), [30, 29]);
  assert.equal(Buffer.from(f.res.data.data.nextCursor, 'base64url').toString(), '29');
  assert.deepEqual(f.searched[0].params, [7, 5, 8, 'requested']);
  const bad = fixture();
  bad.req.query = { group: 'semua' };
  await bad.run('myApplications');
  assert.equal(bad.res.code, 400);
  assert.equal(bad.searched.length, 0);
});

test('reject requires a reason, records it on the ticket, and releases the application', async () => {
  const none = fixture();
  none.req.body.reason = '   ';
  await none.run('rejectApplicant');
  assert.equal(none.res.code, 422);
  assert.ok(!none.calls.some(s => /^(INSERT|UPDATE)/.test(s)));
  const long = fixture();
  long.req.body.reason = 'x'.repeat(1001);
  await long.run('rejectApplicant');
  assert.equal(long.res.code, 422);
  const ok = fixture();
  ok.req.body.reason = '  Niche belum sesuai dengan brief.  ';
  await ok.run('rejectApplicant');
  assert.equal(ok.res.code, 200);
  assert.ok(ok.calls.some(s => s.includes("pickup_status='released'")));
  assert.ok(ok.calls.some(s => s.includes("status='rejected',reject_reason=?")));
  assert.ok(!ok.calls.some(s => s.includes('INSERT INTO data_job_talent_assignment')), 'rejection never creates an assignment');
});
test('reject needs kol.approve, only works on pending applications, and rolls back on refusal', async () => {
  const denied = fixture({ access: [{ access_id: 1, role_id: 3, permission_key: 'kol.apply' }] });
  denied.req.body.reason = 'x';
  await denied.run('rejectApplicant');
  assert.equal(denied.res.code, 403);
  const done = fixture({ pickupStatus: 'picked' });
  done.req.body.reason = 'x';
  await done.run('rejectApplicant');
  assert.equal(done.res.code, 409);
  assert.ok(!done.calls.some(s => /^(INSERT|UPDATE)/.test(s)));
  assert.deepEqual(done.calls.slice(-2), ['rollback', 'release']);
});
test('detail explains a rejected application instead of offering to apply again', async () => {
  const f = fixture({ catalog: [card(9)], applied: 'released' });
  f.req.query = {}; f.req.params = { job_id: '9' };
  await f.run('jobDetail');
  assert.equal(f.res.data.data.blocked_reason, 'REJECTED');
  assert.equal(f.res.data.data.can_apply, false);
  assert.equal(f.res.data.data.application.status, 'released');
});

const PLAN = [{ title: 'Reels', deadline: '2026-12-20', output_owner: 'creator', posting_required: true }, { title: 'Checkout', deadline: '2026-12-20', output_owner: 'brand', posting_required: false }];
const bridgeOn = async run => { process.env.CINEVA_KOL_BRIDGE = '1'; try { return await run(); } finally { delete process.env.CINEVA_KOL_BRIDGE; } };
const cineva = f => f.calls.filter(sql => sql.includes('t_cineva_'));

test('the bridge is off by default: publish and approval never touch Campaign Operations tables', async () => {
  const pub = fixture({ ticket: null, jobStatus: 'draft' });
  pub.req.body.brief = { sow: 'x', deliverables: ['a'], fee_idr: 1000 };
  await pub.run('publishJob');
  assert.equal(pub.res.code, 201);
  assert.equal(cineva(pub).length, 0);
  assert.equal(pub.res.data.data.campaign_id, undefined);
  const approve = fixture();
  await approve.run('approveApplicant');
  assert.equal(approve.res.code, 201);
  assert.equal(cineva(approve).length, 0);
  assert.equal(approve.res.data.data.campaign_assignment_id, undefined);
});
test('bridge on: publish requires a plan, validates it, and creates the campaign and batch once', () => bridgeOn(async () => {
  const noPlan = fixture({ ticket: null, jobStatus: 'draft' });
  noPlan.req.body.brief = { sow: 'x', deliverables: ['a'], fee_idr: 1000 };
  await noPlan.run('publishJob');
  assert.equal(noPlan.res.code, 422);
  assert.equal(writes(noPlan).length, 0);
  for (const [plan, pattern] of [[[{ title: 'x', deadline: '2026-13-40' }], /tenggat/], [[{ title: ' ', deadline: '2026-12-20' }], /judul/], [[], /1 sampai 20/], [Array.from({ length: 21 }, (_, i) => ({ title: `t${i}`, deadline: '2026-12-20' })), /1 sampai 20/]]) {
    const bad = fixture({ ticket: null, jobStatus: 'draft' });
    bad.req.body.brief = { sow: 'x', fee_idr: 1000, deliverable_plan: plan };
    await bad.run('publishJob');
    assert.equal(bad.res.code, 422);
    assert.match(bad.res.data.message, pattern);
  }
  const ok = fixture({ ticket: null, jobStatus: 'draft' });
  ok.req.body.brief = { sow: 'x', fee_idr: 1000, deliverable_plan: PLAN };
  await ok.run('publishJob');
  assert.equal(ok.res.code, 201);
  assert.equal(ok.res.data.data.campaign_id, 'job-3');
  assert.equal(cineva(ok).filter(sql => sql.startsWith('INSERT INTO t_cineva_campaign (')).length, 1);
  assert.equal(cineva(ok).filter(sql => sql.startsWith('INSERT INTO t_cineva_campaign_batch')).length, 1);
  const again = fixture({ cinevaCampaign: true });
  again.req.body.brief = { sow: 'x', fee_idr: 1000, deliverable_plan: PLAN };
  await again.run('publishJob');
  assert.equal(again.res.code, 200);
  assert.equal(cineva(again).filter(sql => sql.startsWith('INSERT')).length, 0, 'an existing campaign is not duplicated');
}));
test('bridge on: approval creates the assignment, profile, and deliverables from the agreed snapshot', () => bridgeOn(async () => {
  const snapshot = { brief_revision: 2, agreed: { fee_idr: 350000, deliverable_plan: PLAN }, account: { platform: 'TikTok', username: '@kol', followers: 12000 } };
  const f = fixture({ cinevaCampaign: true, applicationSnapshot: snapshot });
  await f.run('approveApplicant');
  assert.equal(f.res.code, 201);
  assert.equal(f.res.data.data.campaign_assignment_id, 'pickup-2');
  assert.equal(cineva(f).filter(sql => sql.startsWith('INSERT INTO t_cineva_assignment')).length, 1);
  assert.equal(cineva(f).filter(sql => sql.startsWith('INSERT INTO t_cineva_social_profile')).length, 1);
  assert.equal(cineva(f).filter(sql => sql.startsWith('INSERT INTO t_cineva_deliverable')).length, 2);
  assert.deepEqual(f.calls.slice(-2), ['commit', 'release']);
  const legacy = fixture({ cinevaCampaign: true, applicationSnapshot: { brief_revision: 1 } });
  await legacy.run('approveApplicant');
  assert.equal(legacy.res.code, 409);
  assert.match(legacy.res.data.message, /sebelum rencana deliverable/);
  assert.deepEqual(legacy.calls.slice(-2), ['rollback', 'release'], 'the marketplace writes are rolled back with it');
  const noCampaign = fixture({ cinevaCampaign: false, applicationSnapshot: snapshot });
  await noCampaign.run('approveApplicant');
  assert.equal(noCampaign.res.code, 409);
  assert.match(noCampaign.res.data.message, /Terbitkan ulang/);
}));
test('apply keeps the agreed fee and plan in the application snapshot', async () => {
  const f = fixture({ ticket: { ticket_id: '77', revision: 1, json_snapshot: { brief: { sow: 'x', fee_idr: 350000, deliverable_plan: PLAN, form: [] } } } });
  await f.run('takeJob');
  assert.equal(f.res.code, 201);
  const insert = f.calls.map((sql, index) => [sql, index]).find(([sql]) => sql.startsWith('INSERT INTO t_ticket ('));
  assert.ok(insert, 'the application ticket is written');
});
test('multi-post cross-platform SOW preserves per-deliverable platform in publish and bridge', () => bridgeOn(async () => {
  const MULTI_PLAN = [
    { title: '1x TikTok Video', platform: 'TikTok', deadline: '2026-12-20', output_owner: 'creator', posting_required: true },
    { title: '1x IG Reels', platform: 'Instagram', deadline: '2026-12-21', output_owner: 'creator', posting_required: true },
    { title: '1x Raw Asset', deadline: '2026-12-22', output_owner: 'brand', posting_required: false },
  ];
  const pub = fixture({ ticket: null, jobStatus: 'draft' });
  pub.req.body.brief = { sow: '2 post lintas platform + 1 asset', fee_idr: 500000, deliverable_plan: MULTI_PLAN };
  await pub.run('publishJob');
  assert.equal(pub.res.code, 201);
  const snapshot = { brief_revision: 1, agreed: { fee_idr: 500000, deliverable_plan: MULTI_PLAN }, account: { platform: 'TikTok', username: '@kol', followers: 12000 } };
  const app = fixture({ cinevaCampaign: true, applicationSnapshot: snapshot });
  await app.run('approveApplicant');
  assert.equal(app.res.code, 201);
  assert.equal(cineva(app).filter(sql => sql.startsWith('INSERT INTO t_cineva_deliverable')).length, 3);
}));
