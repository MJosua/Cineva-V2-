/**
 * One-command idempotent runner for local MySQL 8.4 (cineva_v2):
 *   node 3.Knowledge/scripts/cineva_db_new_2026_12_07/seed_local_mysql.mjs [--init]
 *
 * - Ensures database exists.
 * - Imports 00_cineva_new_database_ddl.sql when --init is passed or schema is empty.
 * - Runs 01_seed_matrix_2026_sample.sql, 02_keeplogin_compat (DDL-safe),
 *   03_seed_job_post_tickets.sql, and 04_fix_kol_mine_seed.sql.
 * - Wraps DML seed scripts in atomic transactions (beginTransaction -> commit -> rollback).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mysql = require(path.resolve('2.Backend/Integrated-API/node_modules/mysql2/promise'));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_NAME = process.env.LOCAL_DB_NAME || 'cineva_v2';
const FORCE_INIT = process.argv.includes('--init');

function stripSqlCommentsAndTransaction(sql) {
  return sql
    .replace(/^\s*START\s+TRANSACTION\s*;\s*$/gim, '')
    .replace(/^\s*COMMIT\s*;\s*$/gim, '');
}

async function ensureKeepLoginCompat(conn) {
  const columns = [
    ['user', 'uid', 'varchar(64) DEFAULT NULL'],
    ['user', 'superior_id', 'int DEFAULT NULL'],
    ['user', 'nik', 'varchar(32) DEFAULT NULL'],
    ['user', 'department_id', 'int DEFAULT NULL'],
    ['user', 'registration_nr', 'text DEFAULT NULL'],
    ['t_ticket_assignment', 'assigned_id', 'int GENERATED ALWAYS AS (`user_id`) VIRTUAL'],
    ['t_ticket_assignment', 'assigned_type', "varchar(16) GENERATED ALWAYS AS ('user') VIRTUAL"],
  ];

  for (const [table, col, ddl] of columns) {
    const [existing] = await conn.query(
      `SELECT 1 FROM information_schema.columns WHERE table_schema = ? AND table_name = ? AND column_name = ?`,
      [DB_NAME, table, col],
    );
    if (existing.length === 0) {
      await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${col}\` ${ddl}`);
    }
  }

  await conn.query(`
    CREATE TABLE IF NOT EXISTS \`m_company_department\` (
      \`department_id\` int NOT NULL AUTO_INCREMENT,
      \`company_id\` int NOT NULL DEFAULT 1,
      \`department_name\` varchar(100) NOT NULL,
      PRIMARY KEY (\`department_id\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    CREATE TABLE IF NOT EXISTS \`m_company_team_member\` (
      \`id\` int NOT NULL AUTO_INCREMENT,
      \`team_id\` int NOT NULL,
      \`user_id\` int NOT NULL,
      \`team_leader\` tinyint NOT NULL DEFAULT 0,
      PRIMARY KEY (\`id\`),
      KEY \`idx_team_member_user\` (\`user_id\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    UPDATE \`user\` SET uid = CONCAT('u', user_id) WHERE uid IS NULL;
  `);
}

async function runAtomicSqlFile(conn, filename) {
  const raw = await fs.readFile(path.join(__dirname, filename), 'utf8');
  const sql = stripSqlCommentsAndTransaction(raw);
  await conn.beginTransaction();
  try {
    await conn.query(sql);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  }
}

async function main() {
  const baseConfig = {
    host: process.env.LOCAL_DB_HOST || '127.0.0.1',
    port: Number(process.env.LOCAL_DB_PORT || 3306),
    user: process.env.LOCAL_DB_USER || 'root',
    password: process.env.LOCAL_DB_PASSWORD || '',
    multipleStatements: true,
  };

  const bootstrapConn = await mysql.createConnection(baseConfig);
  try {
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await bootstrapConn.end();
  }

  const conn = await mysql.createConnection({ ...baseConfig, database: DB_NAME });
  try {
    const [existingCore] = await conn.query(
      `SELECT 1 FROM information_schema.tables WHERE table_schema = ? AND table_name = 't_cineva_campaign'`,
      [DB_NAME],
    );
    if (FORCE_INIT || existingCore.length === 0) {
      const ddl = await fs.readFile(path.join(__dirname, '00_cineva_new_database_ddl.sql'), 'utf8');
      await conn.query(ddl);
    }

    await runAtomicSqlFile(conn, '01_seed_matrix_2026_sample.sql');
    await ensureKeepLoginCompat(conn);
    await runAtomicSqlFile(conn, '03_seed_job_post_tickets.sql');
    await runAtomicSqlFile(conn, '04_fix_kol_mine_seed.sql');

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
    console.log(JSON.stringify({ ok: true, database: DB_NAME, ddlInitialized: FORCE_INIT || existingCore.length === 0, counts }, null, 2));
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

main();
