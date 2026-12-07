-- Additive physical schema, references verified MCP 2026-10-21. No existing data changes.
-- DDL implicitly commits; preserve partially created tables and inspect before resuming.
CREATE TABLE t_tenant_company_relation (
  child_company_id INT NOT NULL,
  parent_company_id INT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (child_company_id),
  KEY idx_tenant_company_parent (parent_company_id),
  CONSTRAINT fk_tenant_child_company FOREIGN KEY (child_company_id) REFERENCES m_company(company_id),
  CONSTRAINT fk_tenant_parent_company FOREIGN KEY (parent_company_id) REFERENCES m_company(company_id),
  CONSTRAINT chk_tenant_company_relation CHECK (child_company_id <> parent_company_id AND child_company_id > 0 AND parent_company_id > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE t_tenant_company_grant (
  grant_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  program_id INT NOT NULL,
  root_company_id INT NOT NULL,
  include_descendants TINYINT(1) NOT NULL DEFAULT 0,
  role_key VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  permissions JSON NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  version BIGINT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (grant_id),
  UNIQUE KEY uq_tenant_company_grant (user_id, program_id, root_company_id),
  KEY idx_tenant_grant_program (program_id),
  KEY idx_tenant_grant_root (root_company_id),
  CONSTRAINT fk_tenant_grant_user FOREIGN KEY (user_id) REFERENCES user(user_id),
  CONSTRAINT fk_tenant_grant_program FOREIGN KEY (program_id) REFERENCES m_company_program_list(program_id),
  CONSTRAINT fk_tenant_grant_company FOREIGN KEY (root_company_id) REFERENCES m_company(company_id),
  CONSTRAINT chk_tenant_grant_permissions CHECK (JSON_TYPE(permissions) = 'ARRAY')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
