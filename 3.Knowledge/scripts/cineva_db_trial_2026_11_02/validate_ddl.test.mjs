import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQL_FILES = ['01_stub_parents.sql', '02_cineva_tables.sql', '03_matrix_and_saas_sync.sql'];
const SNAKE_CASE_RE = /^[a-z][a-z0-9_]*$/;

function stripComments(sql) {
  return sql
    .replace(/--[^\r\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}

function readSqlFile(fileName) {
  const fullPath = path.join(__dirname, fileName);
  return fs.readFileSync(fullPath, 'utf8');
}

function parseCreateTables(sql) {
  const cleaned = stripComments(sql);
  const tables = [];
  const createRe = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`([^`]+)`\s*\(([\s\S]*?)\)\s*ENGINE=/gi;
  let match;
  while ((match = createRe.exec(cleaned)) !== null) {
    const tableName = match[1];
    const body = match[2];
    const lines = body
      .split(/\r?\n/)
      .map((l) => l.trim().replace(/,$/, ''))
      .filter(Boolean);
    const columns = [];
    let hasPrimaryKey = false;
    for (const line of lines) {
      if (/^PRIMARY\s+KEY\b/i.test(line)) {
        hasPrimaryKey = true;
        continue;
      }
      if (/^(?:UNIQUE\s+KEY|KEY|INDEX|CONSTRAINT|FULLTEXT|SPATIAL)\b/i.test(line)) {
        continue;
      }
      const colMatch = /^`([^`]+)`\s+/.exec(line);
      if (colMatch) {
        columns.push(colMatch[1]);
      }
    }
    tables.push({ tableName, columns, hasPrimaryKey });
  }
  return tables;
}

function parseAlterAdds(sql) {
  const cleaned = stripComments(sql);
  const alters = [];
  const alterRe = /ALTER\s+TABLE\s+`([^`]+)`([\s\S]*?);/gi;
  let match;
  while ((match = alterRe.exec(cleaned)) !== null) {
    const tableName = match[1];
    const body = match[2];
    const colRe = /ADD\s+COLUMN\s+`([^`]+)`/gi;
    let colMatch;
    while ((colMatch = colRe.exec(body)) !== null) {
      alters.push({ tableName, columnName: colMatch[1] });
    }
  }
  return alters;
}

test('all trial DDL files exist and contain no destructive DROP TABLE or TRUNCATE statements', () => {
  for (const file of SQL_FILES) {
    const fullPath = path.join(__dirname, file);
    assert.equal(fs.existsSync(fullPath), true, `Missing ${file}`);
    const cleaned = stripComments(readSqlFile(file));
    assert.equal(/\bDROP\s+TABLE\b/i.test(cleaned), false, `${file} must not contain DROP TABLE`);
    assert.equal(/\bTRUNCATE\b/i.test(cleaned), false, `${file} must not contain TRUNCATE`);
  }
});

test('every CREATE TABLE and ADD COLUMN uses strict snake_case and has a PRIMARY KEY', () => {
  for (const file of SQL_FILES) {
    const sql = readSqlFile(file);
    const tables = parseCreateTables(sql);
    assert.ok(tables.length > 0, `${file} should define at least one table`);
    for (const t of tables) {
      assert.match(t.tableName, SNAKE_CASE_RE, `Table name not snake_case: ${t.tableName} (${file})`);
      assert.equal(t.hasPrimaryKey, true, `Table missing PRIMARY KEY: ${t.tableName} (${file})`);
      assert.ok(t.columns.length > 0, `Table has no parsed columns: ${t.tableName} (${file})`);
      for (const col of t.columns) {
        assert.match(col, SNAKE_CASE_RE, `Column not snake_case: ${t.tableName}.${col} (${file})`);
      }
    }
    for (const a of parseAlterAdds(sql)) {
      assert.match(a.tableName, SNAKE_CASE_RE, `ALTER table not snake_case: ${a.tableName} (${file})`);
      assert.match(a.columnName, SNAKE_CASE_RE, `ALTER column not snake_case: ${a.tableName}.${a.columnName} (${file})`);
    }
  }
});

test('03_matrix_and_saas_sync.sql defines all required Matrix 2026, PII, and Kantor SaaS tables', () => {
  const sql = readSqlFile('03_matrix_and_saas_sync.sql');
  const tables = new Set(parseCreateTables(sql).map((t) => t.tableName));
  const requiredTables = [
    't_cineva_late_penalty',
    't_cineva_creator_pii',
    'user_t_integration_key',
    't_ticket_comment_mention',
    'form_m_schema_snapshot',
    't_tenant_company_grant',
    't_tenant_runtime_store',
    'sys_m_cron_job',
  ];
  for (const name of requiredTables) {
    assert.equal(tables.has(name), true, `Missing required table ${name} in 03_matrix_and_saas_sync.sql`);
  }
});
