/**
 * Idempotent transactional runner for 01_seed_matrix_2026_sample.sql against local MySQL 8.4 (cineva_v2).
 * Uses atomic transaction (beginTransaction -> commit -> rollback on error).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mysql = require(path.resolve('2.Backend/Integrated-API/node_modules/mysql2/promise'));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQL_PATH = path.join(__dirname, '01_seed_matrix_2026_sample.sql');

async function main() {
  const sql = await fs.readFile(SQL_PATH, 'utf8');
  const conn = await mysql.createConnection({
    host: process.env.LOCAL_DB_HOST || '127.0.0.1',
    port: Number(process.env.LOCAL_DB_PORT || 3306),
    user: process.env.LOCAL_DB_USER || 'root',
    password: process.env.LOCAL_DB_PASSWORD || '',
    database: process.env.LOCAL_DB_NAME || 'cineva_v2',
    multipleStatements: true,
  });

  try {
    await conn.beginTransaction();
    await conn.query(sql);
    await conn.commit();

    const tables = [
      'm_company',
      'm_company_program_list',
      'user',
      'user_t_program_access',
      'user_permission',
      't_cineva_campaign',
      't_cineva_campaign_milestone',
      't_cineva_campaign_batch',
      't_cineva_campaign_product',
      't_job_list',
      'data_job_campaign',
      'data_t_job_pickup',
      't_cineva_assignment',
      't_cineva_social_profile',
      't_cineva_deliverable',
      't_cineva_delivery_draft',
      't_cineva_delivery_review',
      't_cineva_delivery_posting',
      't_cineva_insight_snapshot',
      't_cineva_payout',
      'data_job_talent_assignment',
      't_ticket',
    ];

    const counts = {};
    for (const table of tables) {
      const [rows] = await conn.query(`SELECT COUNT(*) AS cnt FROM \`${table}\``);
      counts[table] = rows[0].cnt;
    }
    console.log(JSON.stringify({ ok: true, database: 'cineva_v2', counts }, null, 2));
  } catch (error) {
    await conn.rollback();
    console.error('Seed failed and rolled back:', error.message);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

main();
