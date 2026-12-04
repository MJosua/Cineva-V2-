/**
 * Bridge from the KOL pilot to Campaign Operations, on the disposable MySQL (see dev_db.cjs).
 * The pilot handlers write t_cineva_* in the same transaction; the real Campaign Operations service then runs the flow on that data:
 * QC with both approvals, posting, insight, payout request and payout.
 * Run: node --experimental-strip-types --test 3.Knowledge/scripts/kol_pilot_2026_12_01/bridge.cjs
 * (the flag is needed because the service imports shared TypeScript packages; the DB is reset first)
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { DB, cfg, reset } = require('./dev_db.cjs');
const api = path.resolve(__dirname, '../../../2.Backend/Integrated-API');
const mysql = require(path.join(api, 'node_modules/mysql2'));

process.env.CINEVA_KOL_TENANT_ID = '7';
process.env.CINEVA_KOL_PROGRAM_ID = '103';
process.env.CINEVA_KOL_PERMISSION_MODULE = 'kol';
process.env.CINEVA_KOL_BRIDGE = '1';

const pool = mysql.createPool({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB, connectionLimit: 8 });
const file = path.join(api, 'controller/hots_controller/jobmarketplace/CinevaApplications.js');
const mod = new Module(file);
mod.require = () => ({ dbHots: pool });
mod._compile(fs.readFileSync(file, 'utf8'), file);
const q = async (sql, params = []) => (await pool.promise().query(sql, params))[0];
async function call(name, user, body = {}) {
  const res = { status(code) { this.code = code; return this; }, json(data) { this.data = data; } };
  await mod.exports[name]({ body, query: {}, params: {}, dataToken: { user_id: user, tenant_id: 7, company_id: 5, role_id: 3 } }, res, error => { res.error = error; });
  if (res.error) throw res.error;
  return res;
}
// The service stamps QC approvals in WIB (UTC+7): between 00:00 and 07:00 WIB the UTC date is still yesterday, so dates compared with them use this.
const wib = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
const day = offset => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const plan = [
  { title: 'Reels TikTok owning', deadline: day(10), output_owner: 'creator', posting_required: true },
  { title: 'Checkout produk (dibayar brand)', deadline: day(10), output_owner: 'brand' },
];
const brief = { sow: '1x Reels owning, 1x checkout', deliverables: ['ignored when a plan exists'], fee_idr: 350000, deliverable_plan: plan };

let service, servicePool;
test.before(async () => {
  await reset();
  const { createService } = await import(pathToFileURL(path.join(api, 'app/modules/cineva-campaigns/service.mjs')).href);
  servicePool = require(path.join(api, 'node_modules/mysql2/promise')).createPool({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB, connectionLimit: 5 });
  service = createService({ pool: servicePool });
});
test.after(async () => { await pool.end(); await servicePool?.end(); });

test('with the bridge on, a job needs a deliverable plan and publishing creates the campaign once', async () => {
  const missing = await call('publishJob', 8, { job_id: 1, brief: { sow: 'x', deliverables: ['a'], fee_idr: 1000 } });
  assert.equal(missing.code, 422);
  assert.match(missing.data.message, /Rencana deliverable/);
  assert.equal((await q('SELECT COUNT(*) AS n FROM t_cineva_campaign'))[0].n, 0, 'a refused publish leaves nothing behind');
  for (const [bad, pattern] of [[[{ title: 'x', deadline: 'besok' }], /tenggat/], [[{ title: '', deadline: day(3) }], /judul/], [[], /1 sampai 20/]]) {
    const refused = await call('publishJob', 8, { job_id: 1, brief: { ...brief, deliverable_plan: bad } });
    assert.equal(refused.code, 422);
    assert.match(refused.data.message, pattern);
  }
  const first = await call('publishJob', 8, { job_id: 1, brief });
  assert.equal(first.code, 201);
  assert.equal(first.data.data.campaign_id, 'job-1');
  const [campaign] = await q('SELECT program_id, company_id, owner_user_id, title, brand, brief FROM t_cineva_campaign');
  assert.deepEqual([campaign.program_id, campaign.company_id, campaign.owner_user_id, campaign.title, campaign.brand], [103, 5, 8, 'Visit Cimol Bandung', 'Cimol']);
  assert.deepEqual((await q('SELECT batch_id, campaign_id FROM t_cineva_campaign_batch')).map(r => [r.batch_id, r.campaign_id]), [['job-1-b1', 'job-1']]);
  const stored = (await q("SELECT json_snapshot FROM t_ticket WHERE service_id = 20"))[0].json_snapshot.brief;
  assert.deepEqual(stored.deliverables, ['Reels TikTok owning', 'Checkout produk (dibayar brand)'], 'titles come from the plan');
  assert.deepEqual(stored.deliverable_plan.map(item => [item.output_owner, item.posting_required]), [['creator', true], ['brand', false]]);
  assert.equal((await call('publishJob', 8, { job_id: 1, brief })).code, 200, 'republish');
  assert.equal((await q('SELECT COUNT(*) AS n FROM t_cineva_campaign'))[0].n, 1, 'republish does not create a second campaign');
});

test('the agreed fee and deliverables stay on the application when the brief changes later', async () => {
  const applied = await call('takeJob', 9, { job_id: 1, brief_revision: 2 });
  assert.equal(applied.code, 201);
  const changed = await call('publishJob', 8, { job_id: 1, brief: { ...brief, fee_idr: 999000, deliverable_plan: [{ title: 'Berbeda', deadline: day(20), output_owner: 'creator' }] } });
  assert.equal(changed.data.data.revision, 3);
  const [row] = await q('SELECT json_snapshot FROM t_ticket WHERE service_id = 19 AND created_by = 9');
  assert.equal(row.json_snapshot.agreed.fee_idr, 350000);
  assert.equal(row.json_snapshot.agreed.deliverable_plan.length, 2);
});

test('approval writes the marketplace assignment and the Campaign Operations assignment together', async () => {
  const [{ pickup_id }] = await q('SELECT pickup_id FROM data_t_job_pickup WHERE user_id = 9');
  const approved = await call('approveApplicant', 8, { pickup_id });
  assert.equal(approved.code, 201);
  assert.equal(approved.data.data.campaign_assignment_id, `pickup-${pickup_id}`);
  const [assignment] = await q('SELECT campaign_id, batch_id, creator_user_id, creator_name, fee_amount, marketing_amount, fulfillment FROM t_cineva_assignment');
  assert.deepEqual([assignment.campaign_id, assignment.batch_id, assignment.creator_user_id, assignment.creator_name, Number(assignment.fee_amount)], ['job-1', 'job-1-b1', 9, 'KOL Satu', 350000], 'fee is the one the KOL agreed to, not the latest brief');
  const [profile] = await q('SELECT platform, handle, followers FROM t_cineva_social_profile');
  assert.deepEqual([profile.platform, profile.handle, Number(profile.followers)], ['TikTok', '@kol_satu', 12000]);
  const deliverables = await q('SELECT title, platform, posting_required, output_owner, DATE_FORMAT(deadline, "%Y-%m-%d") AS deadline FROM t_cineva_deliverable ORDER BY deliverable_id');
  assert.deepEqual(deliverables.map(d => [d.title, d.platform, d.posting_required, d.output_owner, d.deadline]), [['Reels TikTok owning', 'TikTok', 1, 'creator', day(10)], ['Checkout produk (dibayar brand)', 'TikTok', 0, 'brand', day(10)]]);
  assert.equal((await q('SELECT COUNT(*) AS n FROM data_job_talent_assignment'))[0].n, 1);
});

test('a refused bridge rolls the whole approval back', async () => {
  await q('UPDATE t_job_list SET quota = 2 WHERE job_id = 1');
  assert.equal((await call('takeJob', 10, { job_id: 1, brief_revision: 3 })).code, 201);
  const [{ pickup_id }] = await q('SELECT pickup_id FROM data_t_job_pickup WHERE user_id = 10');
  await q("UPDATE t_ticket SET json_snapshot = JSON_REMOVE(json_snapshot, '$.agreed') WHERE service_id = 19 AND created_by = 10"); // an application from before the plan existed
  const refused = await call('approveApplicant', 8, { pickup_id });
  assert.equal(refused.code, 409);
  assert.match(refused.data.message, /sebelum rencana deliverable/);
  assert.equal((await q('SELECT pickup_status FROM data_t_job_pickup WHERE pickup_id = ?', [pickup_id]))[0].pickup_status, 'requested');
  assert.equal((await q('SELECT COUNT(*) AS n FROM data_job_talent_assignment'))[0].n, 1, 'no marketplace assignment for the refused slot');
  assert.equal((await q('SELECT COUNT(*) AS n FROM t_cineva_assignment'))[0].n, 1, 'no Campaign Operations assignment either');
  assert.equal((await q("SELECT status FROM t_ticket WHERE service_id = 19 AND created_by = 10"))[0].status, 'requested');
});

test('the real Campaign Operations service sees the bridged data and runs the flow to payout', async () => {
  const hq = { userId: 8, programId: 103, companyId: 5, product: 'hq' };
  const creator = { userId: 9, programId: 103, companyId: 5, product: 'creator' };
  const other = { userId: 10, programId: 103, companyId: 5, product: 'creator' };
  assert.deepEqual((await service.listCampaigns(hq, {})).items.map(item => item.id), ['job-1']);
  assert.deepEqual((await service.listCampaigns(creator, {})).items.map(item => item.id), ['job-1'], 'the confirmed KOL sees the campaign');
  assert.equal((await service.listCampaigns(other, {})).items.length, 0, 'a KOL without a confirmed slot does not');
  const list = await service.listAssignments(hq, 'job-1', {});
  assert.equal(list.items.length, 1);
  const assignmentId = list.items[0].id;
  const mine = await service.getAssignment(creator, assignmentId);
  assert.equal(mine.feeAmount, 350000);
  assert.deepEqual(mine.socialProfiles.map(p => p.handle), ['@kol_satu']);
  assert.equal('marketingAmount' in mine, false, 'creators do not see the marketing budget');
  const posting = mine.deliverables.find(item => item.postingRequired), brand = mine.deliverables.find(item => !item.postingRequired);
  assert.equal(brand.outputOwner, 'brand');

  await service.submitDraft(creator, posting.id, { url: 'https://example.test/draft-1', note: 'Draft pertama' });
  await assert.rejects(service.reviewDraft(hq, posting.id, { decision: 'approved', draftVersion: 1, approvals: ['client'] }), error => error.code === 'APPROVALS_INCOMPLETE');
  await service.reviewDraft(hq, posting.id, { decision: 'approved', draftVersion: 1, approvals: ['client', 'owner'] });
  await assert.rejects(service.requestPayout(creator, assignmentId), error => error.code === 'PAYOUT_GATE_CLOSED', 'payout stays closed before posting and insight');
  await assert.rejects(service.recordPosting(creator, brand.id, { url: 'https://example.test/x', postedAt: wib() }), error => error.code === 'POSTING_NOT_REQUIRED');
  await service.recordPosting(creator, posting.id, { url: 'https://example.test/post-1', postedAt: wib() });
  await service.recordInsight(creator, posting.id, { id: 'insight-1', capturedAt: wib(), metrics: { likes: 10, comments: 2, shares: 0, saves: 1, reposts: 0, views: 200 } });
  await service.requestPayout(creator, assignmentId);
  const paid = await service.recordPayout(hq, assignmentId, { id: 'payout-1', amount: 350000, paidAt: wib(), evidence: 'ref-uji' });
  assert.equal(paid.payouts.reduce((sum, item) => sum + item.amount, 0), 350000);
  assert.equal((await service.getAssignment(hq, assignmentId)).insights.length, 1, 'the insight lands where the assessment report will read it');
});
