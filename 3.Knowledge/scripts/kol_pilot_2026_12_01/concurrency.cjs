/**
 * Concurrency run on the disposable MySQL: the last slot and duplicate applications under parallel requests.
 * Run: node --test 3.Knowledge/scripts/kol_pilot_2026_12_01/concurrency.cjs (resets the dev database first).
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
const pool = mysql.createPool({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB, connectionLimit: 10 });
const file = path.resolve(__dirname, '../../../2.Backend/Integrated-API/controller/hots_controller/jobmarketplace/CinevaApplications.js');
const mod = new Module(file);
mod.require = () => ({ dbHots: pool });
mod._compile(fs.readFileSync(file, 'utf8'), file);
const q = async (sql, params = []) => (await pool.promise().query(sql, params))[0];
async function call(name, user, body = {}) {
  const res = { status(code) { this.code = code; return this; }, json(data) { this.data = data; } };
  await mod.exports[name]({ body, query: {}, params: {}, dataToken: { user_id: user, tenant_id: 7, company_id: 5, role_id: 3 } }, res, error => { res.error = error; });
  return res;
}
const brief = { sow: 'visit', deliverables: ['Reels'], fee_idr: 350000 };
test.after(() => pool.end());

test('two parallel approvals for the last slot yield exactly one assignment', async () => {
  await reset();
  assert.equal((await call('publishJob', 8, { job_id: 1, brief })).code, 201);
  assert.equal((await call('takeJob', 9, { job_id: 1, brief_revision: 1 })).code, 201);
  assert.equal((await call('takeJob', 10, { job_id: 1, brief_revision: 1 })).code, 201);
  const pickups = (await q('SELECT pickup_id FROM data_t_job_pickup ORDER BY pickup_id')).map(r => r.pickup_id);
  const results = await Promise.all(pickups.map(pickup_id => call('approveApplicant', 8, { pickup_id })));
  assert.ok(results.every(r => !r.error), `unexpected error: ${results.find(r => r.error)?.error?.message}`);
  assert.deepEqual(results.map(r => r.code).sort(), [201, 409]);
  assert.equal((await q('SELECT COUNT(*) AS n FROM data_job_talent_assignment'))[0].n, 1);
  assert.equal((await q("SELECT COUNT(*) AS n FROM data_t_job_pickup WHERE pickup_status = 'picked'"))[0].n, 1);
});

test('the same KOL applying in parallel creates one application', async () => {
  await reset();
  await call('publishJob', 8, { job_id: 1, brief });
  const results = await Promise.all([1, 2, 3, 4].map(() => call('takeJob', 9, { job_id: 1, brief_revision: 1 })));
  assert.ok(results.every(r => !r.error), `unexpected error: ${results.find(r => r.error)?.error?.message}`);
  assert.deepEqual(results.map(r => r.code).sort(), [201, 409, 409, 409]);
  assert.equal((await q('SELECT COUNT(*) AS n FROM data_t_job_pickup'))[0].n, 1);
  assert.equal((await q('SELECT COUNT(*) AS n FROM t_ticket WHERE service_id = 19'))[0].n, 1);
});

test('parallel publishes keep one job ticket with sequential revisions', async () => {
  await reset();
  const results = await Promise.all([1, 2, 3].map(() => call('publishJob', 8, { job_id: 1, brief })));
  assert.ok(results.every(r => !r.error), `unexpected error: ${results.find(r => r.error)?.error?.message}`);
  assert.equal((await q('SELECT COUNT(*) AS n FROM t_ticket WHERE service_id = 20'))[0].n, 1);
  assert.equal((await q('SELECT revision FROM t_ticket WHERE service_id = 20'))[0].revision, 3);
});

test('approve and reject racing on one application produce exactly one decision', async () => {
  await reset();
  await call('publishJob', 8, { job_id: 1, brief });
  await call('takeJob', 9, { job_id: 1, brief_revision: 1 });
  const [{ pickup_id }] = await q('SELECT pickup_id FROM data_t_job_pickup');
  const [a, b] = await Promise.all([call('approveApplicant', 8, { pickup_id }), call('rejectApplicant', 8, { pickup_id, reason: 'Tidak sesuai.' })]);
  assert.ok(!a.error && !b.error, `unexpected error: ${(a.error || b.error)?.message}`);
  const succeeded = [a.code, b.code].filter(code => code === 200 || code === 201).length;
  assert.equal(succeeded, 1, `exactly one decision wins, got ${a.code} and ${b.code}`);
  assert.equal([a.code, b.code].filter(code => code === 409).length, 1, 'the loser gets 409');
  const [row] = await q('SELECT pickup_status FROM data_t_job_pickup WHERE pickup_id = ?', [pickup_id]);
  const assignments = (await q('SELECT COUNT(*) AS n FROM data_job_talent_assignment'))[0].n;
  assert.equal(row.pickup_status === 'picked' ? assignments === 1 : assignments === 0, true, `status ${row.pickup_status} with ${assignments} assignments`);
});
