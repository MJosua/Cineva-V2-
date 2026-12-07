-- NOT APPLIED. Target hots MySQL 8.0.20; physical references verified via MCP 2026-10-21.
-- Preflight: compare SHOW CREATE TABLE if a target name already exists. Never drop/recreate.
-- MySQL DDL implicitly commits: run each statement separately; on partial failure retain
-- created tables, inspect schema, and resume only missing statements. No transactional DDL claim.
-- No existing tables/rows modified, no automatic grants/ownership backfill, no startup runner.
CREATE TABLE t_tenant_runtime_store (
  app_key VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  store_kind VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  key_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  payload JSON NOT NULL,
  expires_at BIGINT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (app_key, store_kind, key_hash),
  KEY idx_tenant_store_expiry (is_active, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE t_tenant_ticket_owner (
  ticket_id VARCHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  program_id INT NOT NULL,
  company_id INT NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (ticket_id),
  KEY idx_tenant_ticket_scope (program_id, company_id, ticket_id),
  CONSTRAINT fk_tenant_ticket_ticket FOREIGN KEY (ticket_id) REFERENCES t_ticket (ticket_id),
  CONSTRAINT fk_tenant_ticket_program FOREIGN KEY (program_id) REFERENCES m_company_program_list (program_id),
  CONSTRAINT fk_tenant_ticket_company FOREIGN KEY (company_id) REFERENCES m_company (company_id),
  CONSTRAINT chk_tenant_ticket_company CHECK (company_id > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
