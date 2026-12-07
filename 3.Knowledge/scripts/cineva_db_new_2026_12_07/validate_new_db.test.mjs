import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const sqlPath = path.join(import.meta.dirname, '00_cineva_new_database_ddl.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

test('00_cineva_new_database_ddl.sql initializes cineva_v2 safely without destructive statements', () => {
  assert.match(sql, /CREATE DATABASE IF NOT EXISTS `cineva_v2`/);
  assert.match(sql, /USE `cineva_v2`;/);
  assert.doesNotMatch(sql, /\bDROP\s+(DATABASE|TABLE)\b/i);
  assert.doesNotMatch(sql, /\bTRUNCATE\b/i);
});

test('all required Core, Marketplace, SaaS, Matrix 2026, PII, and Penalty tables exist with PK + InnoDB + utf8mb4', () => {
  const requiredTables = [
    'm_company', 'm_company_program_list', 'user_role', 'user', 'user_permission', 'user_t_program_access',
    't_tenant_company_grant', 't_tenant_company_relation', 't_tenant_runtime_store', 't_tenant_ticket_owner',
    't_tenant_access_audit', 'user_t_integration_key', 'user_t_integration_key_log',
    't_ticket', 't_ticket_detail', 't_ticket_assignment', 't_ticket_comment', 't_ticket_comment_mention',
    't_document', 'form_m_schema_snapshot', 'cms_m_page', 'sys_m_cron_job',
    'data_m_job_category', 'data_m_job_platform', 'data_m_job_template', 't_job_list',
    'data_job_campaign', 'data_job_batch', 'data_job_location', 'data_t_job_form_response',
    'data_t_job_pickup', 'data_job_talent_assignment', 'data_job_content_log',
    't_cineva_campaign', 't_cineva_campaign_milestone', 't_cineva_campaign_batch', 't_cineva_campaign_product',
    't_cineva_stage_holiday', 't_cineva_stage_extension', 't_cineva_assignment', 't_cineva_creator_pii',
    't_cineva_social_profile', 't_cineva_deliverable', 't_cineva_delivery_draft', 't_cineva_delivery_review',
    't_cineva_review_approval', 't_cineva_delivery_posting', 't_cineva_payout', 't_cineva_insight_snapshot',
    't_cineva_cancellation', 't_cineva_late_submission', 't_cineva_late_penalty',
    't_cineva_rating_criterion', 't_cineva_assignment_rating', 't_cineva_rating_score',
  ];

  const blocks = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS `([a-z0-9_]+)` \(([\s\S]*?)\) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;/g)];
  const byName = new Map(blocks.map(m => [m[1], m[2]]));

  for (const tbl of requiredTables) {
    assert.ok(byName.has(tbl), `Missing CREATE TABLE for ${tbl}`);
    const body = byName.get(tbl);
    assert.match(body, /PRIMARY KEY\s*\(/, `${tbl} must define PRIMARY KEY`);
  }
  assert.equal(blocks.length, requiredTables.length, 'Every CREATE TABLE should be accounted for');
});

test('all table/column identifiers follow strict snake_case and include Matrix 2026 + E1/E2 columns', () => {
  const identifiers = [...sql.matchAll(/^\s*`([a-z0-9_]+)`/gm)].map(m => m[1]);
  assert.ok(identifiers.length > 100);
  for (const id of identifiers) {
    assert.match(id, /^[a-z][a-z0-9_]*$/, `Non-snake_case identifier: ${id}`);
  }
  for (const col of [
    'budget_cap_idr', 'budget_final_talent_count', 'budget_product_receivable_idr',
    'budget_cineva_share_percent', 'brand_instagram', 'editorial_meta_json',
    'phone_ciphertext', 'shipping_address_ciphertext', 'cstm_col', 'lbl_col', 'snapshot_data',
  ]) {
    assert.ok(sql.includes(`\`${col}\``), `Missing expected column: ${col}`);
  }
});
