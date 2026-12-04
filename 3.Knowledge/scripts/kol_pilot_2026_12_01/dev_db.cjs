/**
 * Disposable development database for the KOL pilot. NOT authoritative DDL.
 * - Nine marketplace tables use the CREATE statements captured in
 *   3.Knowledge/schema/kol_marketplace_constraints_2026_12_01.json.
 * - Parent tables (user, m_company, user_permission, user_t_program_access and the job masters) are
 *   reduced fixtures built from the column metadata of hots_saas_baseline_2026_10_21.json; they hold only
 *   what the pilot reads. Never copy them to a real server.
 * Safety: loopback host only, fixed database name, drops and recreates that database only.
 * Usage: node dev_db.cjs reset   (requires CINEVA_DEV_PORT, default 3307)
 */
const fs = require('node:fs');
const path = require('node:path');
const mysql = require(path.resolve(__dirname, '../../../2.Backend/Integrated-API/node_modules/mysql2/promise'));

const DB = 'job_marketplace_hots';
const cfg = {
  host: process.env.CINEVA_DEV_HOST || '127.0.0.1',
  port: Number(process.env.CINEVA_DEV_PORT || 3307),
  user: process.env.CINEVA_DEV_USER || 'root',
  password: process.env.CINEVA_DEV_PASSWORD || '',
  multipleStatements: true,
};
if (!['127.0.0.1', 'localhost', '::1'].includes(cfg.host)) throw new Error(`Refusing non-loopback host ${cfg.host}`);
if (cfg.port === 3306) throw new Error('Refusing port 3306: it is the shared local MySQL service, use the disposable instance');

const parents = `
CREATE TABLE user (user_id int NOT NULL AUTO_INCREMENT, firstname varchar(64), lastname varchar(64), email varchar(100), role_id int, company_id int DEFAULT 1, active int, PRIMARY KEY (user_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE m_company (company_id int NOT NULL AUTO_INCREMENT, company_name varchar(255) NOT NULL, is_active tinyint DEFAULT 1, PRIMARY KEY (company_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE user_permission (id int NOT NULL AUTO_INCREMENT, user_id int, company_id int NOT NULL DEFAULT 1, permission_key varchar(100), module_key varchar(50) DEFAULT 'par', active int, PRIMARY KEY (id), UNIQUE KEY uq_user_company_permission (user_id, company_id, permission_key)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE user_t_program_access (access_id int NOT NULL AUTO_INCREMENT, user_id int NOT NULL, program_id int NOT NULL, company_id int NOT NULL, role_id int NOT NULL DEFAULT 1, is_active tinyint(1) DEFAULT 1, granted_at datetime DEFAULT CURRENT_TIMESTAMP, revoked_at datetime DEFAULT NULL, PRIMARY KEY (access_id), KEY idx_user_program (user_id, program_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE data_m_job_category (category_id int NOT NULL AUTO_INCREMENT, category_name varchar(120), is_active tinyint DEFAULT 1, PRIMARY KEY (category_id));
CREATE TABLE data_m_job_platform (platform_id int NOT NULL AUTO_INCREMENT, platform_name varchar(120), is_active tinyint DEFAULT 1, PRIMARY KEY (platform_id));
CREATE TABLE data_m_job_template (template_id int NOT NULL AUTO_INCREMENT, template_name varchar(120), PRIMARY KEY (template_id));
CREATE TABLE data_job_batch (batch_id int NOT NULL AUTO_INCREMENT, PRIMARY KEY (batch_id));
CREATE TABLE data_job_location (location_id int NOT NULL AUTO_INCREMENT, PRIMARY KEY (location_id));
`;
const order = ['t_job_list', 'data_job_campaign', 'data_t_job_pickup', 'data_job_talent_assignment', 'data_job_content_log', 'data_t_job_form_response', 't_ticket', 't_ticket_detail', 't_ticket_assignment'];

const seed = `
INSERT INTO m_company (company_id, company_name) VALUES (5, 'Cineva Dev'), (6, 'Other Company');
INSERT INTO user (user_id, firstname, email, role_id, company_id, active) VALUES (8, 'PIC', 'pic@example.test', 3, 5, 1), (9, 'KOL Satu', 'kol1@example.test', 3, 5, 1), (10, 'KOL Dua', 'kol2@example.test', 3, 5, 1), (11, 'Outsider', 'out@example.test', 3, 6, 1);
INSERT INTO user (user_id, firstname, email, role_id, company_id, active) VALUES (12, 'KOL Tanpa Akun', 'kol3@example.test', 3, 5, 1), (13, 'KOL Pengikut Sedikit', 'kol4@example.test', 3, 5, 1);
INSERT INTO data_m_job_platform (platform_id, platform_name) VALUES (1, 'TikTok'), (2, 'Instagram');
INSERT INTO user_t_program_access (user_id, program_id, company_id) VALUES (8, 103, 5), (9, 103, 5), (10, 103, 5), (11, 103, 6), (12, 103, 5), (13, 103, 5);
-- Accounts HQ has mapped to users (the only "verified account" source in the physical schema). User 12 has none.
INSERT INTO data_t_job_form_response (name, instagram_username, followers_ig, tiktok_username, followers_tt, niche, mapped_user_id) VALUES
 ('KOL Satu', '@kol_satu_ig', 8000, '@kol_satu', 12000, 'Foodies', 9),
 ('KOL Dua', '@kol_dua_ig', 5000, '@kol_dua', 3000, 'Lifestyle', 10),
 ('KOL Pengikut Sedikit', NULL, NULL, '@kol_kecil', 150, 'Foodies', 13);
INSERT INTO user_permission (user_id, company_id, permission_key, module_key, active) VALUES
 (8, 5, 'kol.publish', 'kol', 1), (8, 5, 'kol.approve', 'kol', 1), (8, 5, 'kol.apply', 'kol', 1),
 (9, 5, 'kol.apply', 'kol', 1), (10, 5, 'kol.apply', 'kol', 1), (11, 6, 'kol.apply', 'kol', 1), (12, 5, 'kol.apply', 'kol', 1), (13, 5, 'kol.apply', 'kol', 1);
INSERT INTO t_job_list (job_id, job_code, title, company_id, created_by, pic_id, platform_id, job_status, visibility, quota, deadline_at)
 VALUES (1, 'DEV-1', 'Visit Cimol Bandung', 5, 8, 8, 1, 'draft', 'public', 1, DATE_ADD(NOW(), INTERVAL 7 DAY));
INSERT INTO data_job_campaign (campaign_id, job_id, campaign_name, brand_name, created_by) VALUES (1, 1, 'Cimol Dev', 'Cimol', 8);
`;

async function reset() {
  const admin = await mysql.createConnection(cfg);
  try {
    await admin.query(`DROP DATABASE IF EXISTS \`${DB}\`; CREATE DATABASE \`${DB}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  } finally { await admin.end(); }
  const conn = await mysql.createConnection({ ...cfg, database: DB });
  try {
    await conn.query(parents);
    const ddl = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../schema/kol_marketplace_constraints_2026_12_01.json'), 'utf8'));
    for (const name of order) await conn.query(ddl[name]);
    // Campaign Operations tables (DERIVED trial DDL) in the same database, so the bridge can write both sides in one transaction.
    await conn.query('CREATE TABLE m_company_program_list (program_id int NOT NULL AUTO_INCREMENT, system_name varchar(255) NOT NULL, PRIMARY KEY (program_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
    await conn.query(fs.readFileSync(path.resolve(__dirname, '../cineva_db_trial_2026_11_02/02_cineva_tables.sql'), 'utf8'));
    await conn.query(seed);
    await conn.query("INSERT INTO m_company_program_list (program_id, system_name) VALUES (103, 'Cineva KOL')");
    const [tables] = await conn.query('SELECT COUNT(*) AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?', [DB]);
    const [[mode]] = await conn.query('SELECT @@sql_mode AS mode');
    console.log(JSON.stringify({ database: DB, port: cfg.port, tables: Number(tables[0].n), sql_mode: mode.mode }));
  } finally { await conn.end(); }
}

if (require.main === module) {
  if (process.argv[2] === 'reset') reset().catch(error => { console.error(error.message); process.exitCode = 1; });
  else console.log('usage: node dev_db.cjs reset');
}
module.exports = { DB, cfg, reset };
