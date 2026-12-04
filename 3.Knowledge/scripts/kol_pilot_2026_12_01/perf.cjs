/**
 * Catalog latency on the disposable MySQL with 10,000 synthetic open jobs. Indicative only: this PC is not the
 * deployment server. Run: node 3.Knowledge/scripts/kol_pilot_2026_12_01/perf.cjs (resets the dev database first).
 */
const Module = require('node:module');
const fs = require('node:fs');
const path = require('node:path');
const { DB, cfg, reset } = require('./dev_db.cjs');
const mysql = require(path.resolve(__dirname, '../../../2.Backend/Integrated-API/node_modules/mysql2'));
process.env.CINEVA_KOL_TENANT_ID = '7'; process.env.CINEVA_KOL_PROGRAM_ID = '103'; process.env.CINEVA_KOL_PERMISSION_MODULE = 'kol';
const JOBS = Number(process.env.CINEVA_PERF_JOBS || 10000), RUNS = 100;

(async () => {
  await reset();
  const pool = mysql.createPool({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB, connectionLimit: 5, multipleStatements: true });
  const db = pool.promise();
  await db.query(`SET SESSION cte_max_recursion_depth = ${JOBS + 10};
    INSERT INTO t_job_list (job_code, title, company_id, created_by, pic_id, platform_id, job_status, visibility, quota, deadline_at, published_at)
      WITH RECURSIVE n(i) AS (SELECT 2 UNION ALL SELECT i + 1 FROM n WHERE i < ${JOBS + 1})
      SELECT CONCAT('P', i), CONCAT('Job sintetis ', i), 5, 8, 8, 1 + i % 2, 'open', 'public', 5, DATE_ADD(NOW(), INTERVAL 30 DAY), NOW() FROM n;
    INSERT INTO t_ticket (ticket_id, tenant_id, company_id, created_by, service_id, service_name, title, status, revision, form_version, json_snapshot, ref_entity_type, ref_entity_id)
      SELECT 5000000 + job_id, 7, 5, 8, 20, 'job_post', title, 'published', 1, 1,
        JSON_OBJECT('brief', JSON_OBJECT('fee_idr', 100000 + job_id, 'niches', JSON_ARRAY(ELT(1 + job_id % 5, 'Foodies', 'Beauty', 'Fashion', 'Travel', 'Tech')))), 'job', job_id
      FROM t_job_list WHERE job_id > 1;`);
  const file = path.resolve(__dirname, '../../../2.Backend/Integrated-API/controller/hots_controller/jobmarketplace/CinevaApplications.js');
  const mod = new Module(file); mod.require = () => ({ dbHots: pool }); mod._compile(fs.readFileSync(file, 'utf8'), file);
  const run = async query => {
    const res = { status() { return this; }, json(d) { this.data = d; } };
    const t = process.hrtime.bigint();
    await mod.exports.searchJobs({ body: {}, query, params: {}, dataToken: { user_id: 9, tenant_id: 7, company_id: 5, role_id: 3 } }, res, e => { throw e; });
    return { ms: Number(process.hrtime.bigint() - t) / 1e6, n: res.data?.data?.items?.length };
  };
  const out = {};
  for (const [name, query] of Object.entries({ plain: {}, platform: { platform: 'TikTok' }, niche: { niche: 'Foodies' }, q: { q: 'sintetis 77' }, deep_page: { cursor: Buffer.from('3000').toString('base64url') } })) {
    await run(query);
    const times = []; let n;
    for (let i = 0; i < RUNS; i++) { const r = await run(query); times.push(r.ms); n = r.n; }
    times.sort((a, b) => a - b);
    out[name] = { items: n, p50_ms: +times[49].toFixed(1), p95_ms: +times[94].toFixed(1) };
  }
  const [plan] = await db.query("EXPLAIN ANALYZE SELECT j.job_id FROM t_job_list j JOIN t_ticket t ON t.tenant_id = 7 AND t.company_id = j.company_id AND t.service_id = 20 AND t.ref_entity_type = 'job' AND t.ref_entity_id = j.job_id LEFT JOIN data_m_job_platform p ON p.platform_id = j.platform_id WHERE j.company_id = 5 AND j.job_status = 'open' AND j.visibility IN ('public','internal') AND (j.deadline_at IS NULL OR j.deadline_at > NOW()) AND JSON_CONTAINS(t.json_snapshot, JSON_QUOTE('Foodies'), '$.brief.niches') ORDER BY j.job_id DESC LIMIT 21");
  console.log(JSON.stringify({ jobs: JOBS, runs: RUNS, ...out }, null, 1));
  console.log(Object.values(plan[0])[0].split('\n').slice(0, 8).join('\n'));
  await pool.promise().end();
})().catch(e => { console.error(e.message); process.exitCode = 1; });
