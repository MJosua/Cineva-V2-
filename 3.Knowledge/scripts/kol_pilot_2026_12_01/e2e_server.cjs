/**
 * Loopback-only harness for browser e2e of the KOL pilot. NOT a production entry point.
 * - Mounts the real router routers/hots/hotsJobMarketplace.js (pilot flag on) with the real JWT guard.
 * - Redirects config/db to the disposable MySQL (127.0.0.1:3307) so no controller can reach port 3306.
 * - Mints dev tokens at GET /dev/token?user=<id>&company=<id> (dev secret, loopback only).
 * Run: node 3.Knowledge/scripts/kol_pilot_2026_12_01/e2e_server.cjs   (after dev_db.cjs reset)
 */
const path = require('node:path');
const api = path.resolve(__dirname, '../../../2.Backend/Integrated-API');
const need = name => require(path.join(api, 'node_modules', name));
const mysql = need('mysql2');
const { DB, cfg } = require('./dev_db.cjs');

const PORT = Number(process.env.CINEVA_E2E_PORT || 3470);
process.env.LOCAL_DB_NAME = 'job_marketplace_hots';
process.env.CINEVA_KOL_PILOT = '1';
process.env.CINEVA_KOL_TENANT_ID = '7';
process.env.CINEVA_KOL_PROGRAM_ID = '103';
process.env.CINEVA_KOL_PERMISSION_MODULE = 'kol';
process.env.CINEVA_KOL_BRIDGE = '1'; // confirmed slots also become Campaign Operations assignments (t_cineva_* live in the same dev database)
process.env.SECURITY_TOKEN_KEY_HT = 'dev-only-e2e-secret';
delete process.env.LOCAL_DISABLE_AUTH;

const pool = mysql.createPool({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB, connectionLimit: 10, multipleStatements: true });
const dbPath = require.resolve(path.join(api, 'config/db.js'));
const dbStub = new Proxy({ dbHots: pool }, { get: (target, key) => (key in target ? target[key] : pool) });
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: dbStub };

const express = need('express');
const cors = need('cors');
const jwt = need('jsonwebtoken');
const app = express();
app.use(cors());
app.use(express.json());
app.use((req, _res, next) => { const h = req.headers.authorization; if (h?.startsWith('Bearer ')) req.token = h.slice(7); next(); });
app.get('/auth/ping', (_req, res) => res.json({ ok: true }));
app.get('/dev/token', (req, res) => {
  const user = Number(req.query.user), company = Number(req.query.company || 5);
  if (!Number.isSafeInteger(user)) return res.status(400).json({ message: 'user required' });
  res.json({ token: jwt.sign({ user_id: user, tenant_id: 7, company_id: company, role_id: 3 }, process.env.SECURITY_TOKEN_KEY_HT, { expiresIn: '2h' }) });
});
// Stubs for the global HOTS shell (session keep-alive, menus, prefs, SSE). Harness only: they exist so the
// shell does not show its "Session expired" modal over the pages under test.
app.get('/hots_auth/keepLogin', (req, res) => {
  let claims;
  try { claims = jwt.verify(req.token, process.env.SECURITY_TOKEN_KEY_HT); } catch { return res.status(401).json({ message: 'TOKEN_EXPIRED' }); }
  res.json({ hots_tokek: req.token, current_delv_week: '1', userData: { uid: `dev-${claims.user_id}`, user_id: claims.user_id, firstname: `Dev${claims.user_id}`, lastname: '', company_id: claims.company_id, role_id: claims.role_id } });
});
app.get(['/hots_settings/*', '/hotsdashboard/*', '/hotsprefs/*'], (_req, res) => res.json({ success: true, data: [] }));
// 204 makes EventSource stop without retrying; an open stream per tab would exhaust Chrome's 6 connections per host.
app.get('/sse/stream', (_req, res) => res.status(204).end());
app.use('/hots_jobmarketplace', require(path.join(api, 'routers/hots/hotsJobMarketplace.js')));
// Campaign Operations API (work reports, link review, payout) with the real router, real service and the real principal factory.
// The runtime object is filled once the ESM modules are loaded; until then the router answers 503 (fail-closed).
const campaignRuntime = {};
app.use('/api/cineva/v1', require(path.join(api, 'app/modules/cineva-campaigns/routes.js')).createCampaignRouter({ Router: express.Router, runtime: campaignRuntime, logger: { error: message => console.error(message) } }));
app.use((error, _req, res, _next) => { console.error(error.message); res.status(500).json({ success: false, message: 'Internal error' }); });
(async () => {
  const { pathToFileURL } = require('node:url');
  const { createService } = await import(pathToFileURL(path.join(api, 'app/modules/cineva-campaigns/service.mjs')).href);
  const { createPrincipalResolver } = await import(pathToFileURL(path.join(api, 'config/cinevaKolPrincipal.mjs')).href);
  const promisePool = pool.promise();
  campaignRuntime.service = createService({ pool: promisePool });
  campaignRuntime.authorize = await createPrincipalResolver({ pool: promisePool });
  app.listen(PORT, '127.0.0.1', () => console.log(`e2e api on http://127.0.0.1:${PORT}`));
})().catch(error => { console.error(error); process.exitCode = 1; });
