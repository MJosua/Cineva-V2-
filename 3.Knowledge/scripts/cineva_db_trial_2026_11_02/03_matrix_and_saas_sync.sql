-- TRIAL ONLY (disposable cineva_trial database). Never run against live/production `hots`.
-- Consolidated additive DDL for:
--   A. Budget & Sanksi Telat (E1/E2)
--   B. Matrix Campaign 2026 & UU PDP (t_cineva_creator_pii)
--   C. Kantor SaaS / Integration / Mention / Snapshot tables from D:/Kantor/3.Knowledge/schema/hots.json (2026-12-04)

-- ============================================================================
-- A & B. Additive columns on existing t_cineva_* tables
-- ============================================================================

ALTER TABLE `t_cineva_campaign`
  ADD COLUMN `budget_cap_idr` bigint unsigned DEFAULT NULL,
  ADD COLUMN `budget_target_talents` int unsigned DEFAULT NULL,
  ADD COLUMN `budget_planned_per_talent_idr` bigint unsigned DEFAULT NULL,
  ADD COLUMN `budget_handling_mode` enum('percent','per_talent') DEFAULT NULL,
  ADD COLUMN `budget_handling_percent` decimal(5,2) DEFAULT NULL,
  ADD COLUMN `budget_admin_fee_per_talent_idr` bigint unsigned DEFAULT NULL,
  ADD COLUMN `budget_include_marketing` tinyint(1) NOT NULL DEFAULT '0',
  ADD COLUMN `budget_product_mode` enum('reimburse_outside','no_reimburse','brand_shipped') DEFAULT NULL,
  ADD COLUMN `brand_instagram` varchar(100) DEFAULT NULL,
  ADD COLUMN `brief_url` varchar(2048) DEFAULT NULL,
  ADD COLUMN `drive_folder_url` varchar(2048) DEFAULT NULL,
  ADD COLUMN `assessment_url` varchar(2048) DEFAULT NULL,
  ADD COLUMN `keep_months` smallint unsigned DEFAULT NULL,
  ADD COLUMN `target_regions_json` json DEFAULT NULL,
  ADD COLUMN `budget_final_talent_count` int unsigned DEFAULT NULL,
  ADD COLUMN `budget_product_receivable_idr` bigint unsigned NOT NULL DEFAULT '0',
  ADD COLUMN `budget_cineva_share_percent` tinyint unsigned NOT NULL DEFAULT '60',
  ADD COLUMN `matrix_period` varchar(32) DEFAULT NULL,
  ADD COLUMN `matrix_pic_name` varchar(100) DEFAULT NULL,
  ADD COLUMN `fee_per_talent_idr` bigint unsigned DEFAULT NULL,
  ADD COLUMN `handle_fee_per_talent_idr` bigint unsigned DEFAULT NULL,
  ADD COLUMN `matrix_source_ref` varchar(255) DEFAULT NULL,
  ADD CONSTRAINT `chk_cineva_campaign_share_percent` CHECK ((`budget_cineva_share_percent` BETWEEN 0 AND 100));

ALTER TABLE `t_cineva_assignment`
  ADD COLUMN `all_data_drive_url` varchar(2048) DEFAULT NULL,
  ADD COLUMN `data_status` varchar(64) DEFAULT NULL,
  ADD COLUMN `kol_tier` varchar(32) DEFAULT NULL,
  ADD COLUMN `handle_fee_amount` bigint unsigned NOT NULL DEFAULT '0',
  ADD COLUMN `payment_status` enum('unpaid','requested','partial','paid','cancelled') NOT NULL DEFAULT 'unpaid',
  ADD COLUMN `matrix_row_no` int unsigned DEFAULT NULL,
  ADD COLUMN `internal_notes` varchar(1000) DEFAULT NULL;

ALTER TABLE `t_cineva_deliverable`
  ADD COLUMN `editorial_meta_json` json DEFAULT NULL,
  ADD COLUMN `publish_time` varchar(10) DEFAULT NULL,
  ADD COLUMN `content_type` varchar(80) DEFAULT NULL,
  ADD COLUMN `content_format` varchar(80) DEFAULT NULL,
  ADD COLUMN `content_pillar` varchar(80) DEFAULT NULL,
  ADD COLUMN `content_goal` varchar(80) DEFAULT NULL,
  ADD COLUMN `reference_url` varchar(2048) DEFAULT NULL,
  ADD COLUMN `brief_link` varchar(2048) DEFAULT NULL,
  ADD COLUMN `hook_text` varchar(500) DEFAULT NULL,
  ADD COLUMN `caption_text` text DEFAULT NULL;

ALTER TABLE `t_cineva_insight_snapshot`
  ADD COLUMN `content_note` text DEFAULT NULL,
  ADD COLUMN `reach` bigint unsigned DEFAULT NULL,
  ADD COLUMN `followers_at_capture` bigint unsigned DEFAULT NULL,
  ADD COLUMN `er_percent_bps` int unsigned DEFAULT NULL;

-- ============================================================================
-- A.2. Late Penalty table (t_cineva_late_penalty)
-- ============================================================================

CREATE TABLE IF NOT EXISTS `t_cineva_late_penalty` (
  `penalty_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `assignment_id` varchar(36) NOT NULL,
  `deliverable_id` varchar(36) DEFAULT NULL,
  `late_request_id` bigint unsigned DEFAULT NULL,
  `agreed_fee_idr` bigint unsigned NOT NULL,
  `penalty_percent` tinyint unsigned NOT NULL,
  `fee_penalty_idr` bigint unsigned NOT NULL,
  `product_replacement_idr` bigint unsigned NOT NULL DEFAULT '0',
  `total_deduction_idr` bigint unsigned NOT NULL,
  `reason` varchar(1000) NOT NULL,
  `decided_by` varchar(64) NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`penalty_id`),
  KEY `idx_cineva_late_penalty_assignment` (`assignment_id`,`created_at`),
  KEY `idx_cineva_late_penalty_deliverable` (`deliverable_id`),
  KEY `idx_cineva_late_penalty_request` (`late_request_id`),
  CONSTRAINT `fk_cineva_late_penalty_assignment` FOREIGN KEY (`assignment_id`) REFERENCES `t_cineva_assignment` (`assignment_id`),
  CONSTRAINT `fk_cineva_late_penalty_deliverable` FOREIGN KEY (`deliverable_id`) REFERENCES `t_cineva_deliverable` (`deliverable_id`),
  CONSTRAINT `fk_cineva_late_penalty_request` FOREIGN KEY (`late_request_id`) REFERENCES `t_cineva_late_submission` (`request_id`),
  CONSTRAINT `chk_cineva_late_penalty_percent` CHECK ((`penalty_percent` BETWEEN 2 AND 10))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- B.5. Protected Creator PII table (t_cineva_creator_pii - UU PDP / Risk R5)
-- ============================================================================

CREATE TABLE IF NOT EXISTS `t_cineva_creator_pii` (
  `pii_id` char(36) NOT NULL,
  `program_id` int NOT NULL,
  `company_id` int NOT NULL,
  `creator_user_id` int NOT NULL,
  `phone_ciphertext` varbinary(512) DEFAULT NULL,
  `shipping_address_ciphertext` varbinary(2048) DEFAULT NULL,
  `bank_name` varchar(100) DEFAULT NULL,
  `bank_account_ciphertext` varbinary(512) DEFAULT NULL,
  `bank_account_last4` char(4) DEFAULT NULL,
  `bank_holder_ciphertext` varbinary(512) DEFAULT NULL,
  `nik_hash` char(64) DEFAULT NULL,
  `key_version` varchar(32) NOT NULL,
  `consent_version` varchar(32) NOT NULL,
  `consent_captured_at` timestamp(3) NOT NULL,
  `retention_until` date DEFAULT NULL,
  `updated_by` varchar(64) NOT NULL,
  `updated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`pii_id`),
  UNIQUE KEY `uq_cineva_creator_pii_scope` (`program_id`,`company_id`,`creator_user_id`),
  KEY `idx_cineva_creator_pii_company` (`company_id`),
  KEY `idx_cineva_creator_pii_user` (`creator_user_id`),
  CONSTRAINT `fk_cineva_creator_pii_program` FOREIGN KEY (`program_id`) REFERENCES `m_company_program_list` (`program_id`),
  CONSTRAINT `fk_cineva_creator_pii_company` FOREIGN KEY (`company_id`) REFERENCES `m_company` (`company_id`),
  CONSTRAINT `fk_cineva_creator_pii_user` FOREIGN KEY (`creator_user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- C. Kantor SaaS / Integration / Mention / Snapshot tables (hots.json 2026-12-04)
-- ============================================================================

CREATE TABLE IF NOT EXISTS `user_t_integration_key` (
  `key_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `key_prefix` char(12) NOT NULL,
  `key_sha256` char(64) NOT NULL,
  `label` varchar(80) NOT NULL,
  `scope` varchar(10) NOT NULL,
  `expires_at` datetime NOT NULL,
  `last_used_at` datetime DEFAULT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `revoked_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`key_id`),
  UNIQUE KEY `uq_integration_key_sha256` (`key_sha256`),
  KEY `idx_integration_key_user` (`user_id`,`revoked_at`,`expires_at`),
  CONSTRAINT `fk_integration_key_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_ticket_comment_mention` (
  `mention_id` bigint NOT NULL AUTO_INCREMENT,
  `comment_id` bigint NOT NULL,
  `ticket_id` varchar(50) NOT NULL,
  `mentioned_user_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`mention_id`),
  UNIQUE KEY `uq_comment_mention` (`comment_id`,`mentioned_user_id`),
  KEY `idx_mention_user` (`mentioned_user_id`,`created_at`),
  KEY `idx_mention_ticket` (`ticket_id`),
  CONSTRAINT `fk_ticket_comment_mention_user` FOREIGN KEY (`mentioned_user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `form_m_schema_snapshot` (
  `schema_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `form_id` bigint unsigned NOT NULL,
  `schema_hash` char(64) NOT NULL,
  `schema_json` json NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`schema_id`),
  UNIQUE KEY `uq_form_schema_hash` (`form_id`,`schema_hash`),
  UNIQUE KEY `uq_form_schema_owner` (`form_id`,`schema_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_tenant_company_grant` (
  `grant_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `program_id` int NOT NULL,
  `root_company_id` int NOT NULL,
  `include_descendants` tinyint(1) NOT NULL,
  `role_key` varchar(80) NOT NULL,
  `permissions` json NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `version` bigint unsigned NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`grant_id`),
  UNIQUE KEY `uq_tenant_company_grant` (`user_id`,`program_id`,`root_company_id`),
  KEY `idx_tenant_grant_program` (`program_id`),
  KEY `idx_tenant_grant_root` (`root_company_id`),
  CONSTRAINT `fk_tenant_grant_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `fk_tenant_grant_program` FOREIGN KEY (`program_id`) REFERENCES `m_company_program_list` (`program_id`),
  CONSTRAINT `fk_tenant_grant_root` FOREIGN KEY (`root_company_id`) REFERENCES `m_company` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_tenant_runtime_store` (
  `app_key` varchar(80) NOT NULL,
  `store_kind` varchar(20) NOT NULL,
  `key_hash` char(64) NOT NULL,
  `payload` json NOT NULL,
  `expires_at` bigint unsigned NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`app_key`,`store_kind`,`key_hash`),
  KEY `idx_tenant_store_expiry` (`is_active`,`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sys_m_cron_job` (
  `job_id` int NOT NULL AUTO_INCREMENT,
  `job_key` varchar(50) NOT NULL,
  `job_name` varchar(100) NOT NULL,
  `handler_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `cron_expression` varchar(50) NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `params_json` json DEFAULT NULL,
  `last_run_at` datetime DEFAULT NULL,
  `last_duration_ms` int DEFAULT NULL,
  `last_status` enum('SUCCESS','FAILED','RUNNING') DEFAULT NULL,
  `last_error` text DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`job_id`),
  UNIQUE KEY `job_key` (`job_key`),
  KEY `idx_cron_active` (`is_active`),
  KEY `idx_cron_handler` (`handler_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
