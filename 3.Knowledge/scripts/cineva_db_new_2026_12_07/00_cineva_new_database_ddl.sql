-- ============================================================================
-- CINEVA V2 — STANDALONE NEW DATABASE DDL (MySQL 8.0.20+)
-- ============================================================================
-- Generated: 2026-12-07
-- Status: PROPOSAL / READY FOR FRESH-DB INITIALIZATION (do NOT run blindly against live `hots`).
-- Purpose: Initializes a brand-new `cineva_v2` database from scratch, combining:
--   1) Core Auth / Company / RBAC / Tenant Isolation (HOTS SaaS baseline + Kantor 2026-12-04)
--   2) HOTS Core Engines (EAV t_ticket / t_ticket_detail, Virtual Document t_document, Form Snapshot, Mentions, Cron)
--   3) Job Marketplace (t_job_list, data_job_campaign, data_t_job_pickup, data_job_talent_assignment, ...)
--   4) Cineva Campaign Operations + Budget/Sanksi E1/E2 + Matrix 2026 + Protected PII (t_cineva_creator_pii)
--   5) Minimal Master Seeds (user_role, data_m_job_platform)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `cineva_v2`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cineva_v2`;

-- ============================================================================
-- BLOCK 1: CORE AUTH, COMPANY, RBAC & TENANT ISOLATION
-- ============================================================================

CREATE TABLE IF NOT EXISTS `m_company` (
  `company_id` int NOT NULL AUTO_INCREMENT,
  `company_name` varchar(255) NOT NULL DEFAULT '',
  `is_active` tinyint NOT NULL DEFAULT '1',
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `m_company_program_list` (
  `program_id` int NOT NULL AUTO_INCREMENT,
  `system_name` varchar(100) NOT NULL DEFAULT '',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`program_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_role` (
  `role_id` int NOT NULL AUTO_INCREMENT,
  `role_name` varchar(80) NOT NULL,
  PRIMARY KEY (`role_id`),
  UNIQUE KEY `uq_user_role_name` (`role_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `firstname` varchar(64) NOT NULL DEFAULT '',
  `lastname` varchar(64) DEFAULT '',
  `email` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `role_id` int DEFAULT NULL,
  `company_id` int NOT NULL DEFAULT '1',
  `active` int NOT NULL DEFAULT '1',
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`user_id`),
  KEY `idx_user_email` (`email`),
  KEY `idx_user_company` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_permission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `company_id` int NOT NULL DEFAULT '1',
  `permission_key` varchar(100) NOT NULL,
  `module_key` varchar(50) NOT NULL DEFAULT 'kol',
  `active` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_company_permission` (`user_id`,`company_id`,`permission_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_t_program_access` (
  `access_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `program_id` int NOT NULL,
  `company_id` int NOT NULL,
  `role_id` int NOT NULL DEFAULT '1',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `granted_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `revoked_at` datetime DEFAULT NULL,
  PRIMARY KEY (`access_id`),
  KEY `idx_user_program` (`user_id`,`program_id`)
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

CREATE TABLE IF NOT EXISTS `t_tenant_company_relation` (
  `relation_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `program_id` int NOT NULL,
  `parent_company_id` int NOT NULL,
  `child_company_id` int NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`relation_id`),
  UNIQUE KEY `uq_tenant_company_rel` (`program_id`,`parent_company_id`,`child_company_id`)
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

CREATE TABLE IF NOT EXISTS `t_tenant_ticket_owner` (
  `ticket_id` varchar(64) NOT NULL,
  `program_id` int NOT NULL,
  `company_id` int NOT NULL,
  `owner_user_id` int NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`ticket_id`),
  KEY `idx_tenant_ticket_scope` (`program_id`,`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_tenant_access_audit` (
  `audit_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `program_id` int NOT NULL,
  `company_id` int NOT NULL,
  `action` varchar(64) NOT NULL,
  `outcome` varchar(32) NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`audit_id`),
  KEY `idx_tenant_audit_user` (`user_id`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS `user_t_integration_key_log` (
  `log_id` bigint NOT NULL AUTO_INCREMENT,
  `key_id` bigint NOT NULL,
  `action` varchar(32) NOT NULL,
  `actor_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`log_id`),
  KEY `idx_integration_key_log` (`key_id`,`created_at`),
  CONSTRAINT `fk_integration_key_log` FOREIGN KEY (`key_id`) REFERENCES `user_t_integration_key` (`key_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- BLOCK 2: HOTS CORE ENGINES (EAV TICKET, VIRTUAL DOCUMENT, SNAPSHOT, MENTIONS, CRON)
-- ============================================================================

CREATE TABLE IF NOT EXISTS `t_ticket` (
  `ticket_id` varchar(64) NOT NULL,
  `tenant_id` int NOT NULL DEFAULT '1',
  `company_id` int NOT NULL,
  `created_by` int NOT NULL,
  `service_id` int NOT NULL,
  `service_name` varchar(100) NOT NULL DEFAULT '',
  `title` varchar(255) NOT NULL DEFAULT '',
  `status` varchar(50) NOT NULL DEFAULT 'open',
  `revision` int unsigned NOT NULL DEFAULT '1',
  `form_version` int unsigned NOT NULL DEFAULT '1',
  `json_snapshot` json DEFAULT NULL,
  `reject_reason` text DEFAULT NULL,
  `ref_entity_type` varchar(64) DEFAULT NULL,
  `ref_entity_id` varchar(64) DEFAULT NULL,
  `engine_source` varchar(50) DEFAULT NULL,
  `creation_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_update` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`ticket_id`),
  KEY `idx_ticket_scope` (`tenant_id`,`company_id`,`service_id`),
  KEY `idx_ticket_ref` (`ref_entity_type`,`ref_entity_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_ticket_detail` (
  `detail_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `ticket_id` varchar(64) NOT NULL,
  `tenant_id` int NOT NULL DEFAULT '1',
  `company_id` int NOT NULL,
  `cstm_col` varchar(100) NOT NULL,
  `lbl_col` varchar(255) NOT NULL,
  `value` text DEFAULT NULL,
  `field_type` varchar(50) NOT NULL DEFAULT 'text',
  PRIMARY KEY (`detail_id`),
  KEY `idx_ticket_detail_ticket` (`ticket_id`,`cstm_col`),
  CONSTRAINT `fk_ticket_detail_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `t_ticket` (`ticket_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_ticket_assignment` (
  `assignment_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `ticket_id` varchar(64) NOT NULL,
  `user_id` int NOT NULL,
  `role_label` varchar(64) DEFAULT NULL,
  `assigned_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`assignment_id`),
  KEY `idx_ticket_assign_ticket` (`ticket_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_ticket_comment` (
  `comment_id` bigint NOT NULL AUTO_INCREMENT,
  `ticket_id` varchar(50) NOT NULL,
  `user_id` int NOT NULL,
  `parent_comment_id` bigint DEFAULT NULL,
  `comment_text` text NOT NULL,
  `comment_meta` json DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`comment_id`),
  KEY `idx_ticket_comment_ticket` (`ticket_id`,`created_at`)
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

CREATE TABLE IF NOT EXISTS `t_document` (
  `document_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `entity_type` varchar(80) NOT NULL,
  `entity_id` varchar(120) NOT NULL,
  `snapshot_data` longtext NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`document_id`),
  UNIQUE KEY `uq_document_entity` (`entity_type`,`entity_id`)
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

CREATE TABLE IF NOT EXISTS `cms_m_page` (
  `page_id` int NOT NULL AUTO_INCREMENT,
  `module_key` varchar(50) NOT NULL DEFAULT 'update',
  `category_id` varchar(32) NOT NULL DEFAULT '1',
  `title` varchar(255) NOT NULL,
  `content` longtext NOT NULL,
  `status` varchar(32) NOT NULL DEFAULT 'published',
  `created_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`page_id`),
  KEY `idx_cms_page_module` (`module_key`,`status`)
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

-- ============================================================================
-- BLOCK 3: JOB MARKETPLACE
-- ============================================================================

CREATE TABLE IF NOT EXISTS `data_m_job_category` (
  `category_id` int NOT NULL AUTO_INCREMENT,
  `category_name` varchar(120) NOT NULL,
  `is_active` tinyint NOT NULL DEFAULT '1',
  PRIMARY KEY (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_m_job_platform` (
  `platform_id` int NOT NULL AUTO_INCREMENT,
  `platform_name` varchar(120) NOT NULL,
  `is_active` tinyint NOT NULL DEFAULT '1',
  PRIMARY KEY (`platform_id`),
  UNIQUE KEY `uq_job_platform_name` (`platform_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_m_job_template` (
  `template_id` int NOT NULL AUTO_INCREMENT,
  `template_name` varchar(120) NOT NULL,
  PRIMARY KEY (`template_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_job_list` (
  `job_id` int NOT NULL AUTO_INCREMENT,
  `company_id` int NOT NULL,
  `pic_id` int DEFAULT NULL,
  `platform_id` int DEFAULT NULL,
  `category_id` int DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `quota` int DEFAULT NULL,
  `visibility` enum('public','internal','private') NOT NULL DEFAULT 'public',
  `job_status` enum('draft','open','closed','cancelled') NOT NULL DEFAULT 'draft',
  `deadline_at` datetime DEFAULT NULL,
  `published_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`job_id`),
  KEY `idx_job_list_company` (`company_id`,`job_status`,`deadline_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_job_campaign` (
  `campaign_id` int NOT NULL AUTO_INCREMENT,
  `job_id` int NOT NULL,
  `brand_name` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`campaign_id`),
  KEY `idx_job_campaign_job` (`job_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_job_batch` (
  `batch_id` int NOT NULL AUTO_INCREMENT,
  `campaign_id` int DEFAULT NULL,
  `batch_name` varchar(120) DEFAULT NULL,
  PRIMARY KEY (`batch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_job_location` (
  `location_id` int NOT NULL AUTO_INCREMENT,
  `location_name` varchar(120) DEFAULT NULL,
  PRIMARY KEY (`location_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_t_job_form_response` (
  `response_id` int NOT NULL AUTO_INCREMENT,
  `mapped_user_id` int DEFAULT NULL,
  `tiktok_username` varchar(120) DEFAULT NULL,
  `followers_tt` int DEFAULT NULL,
  `instagram_username` varchar(120) DEFAULT NULL,
  `followers_ig` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`response_id`),
  KEY `idx_form_response_user` (`mapped_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_t_job_pickup` (
  `pickup_id` int NOT NULL AUTO_INCREMENT,
  `job_id` int NOT NULL,
  `user_id` int NOT NULL,
  `pickup_status` enum('requested','picked','released','cancelled') NOT NULL DEFAULT 'requested',
  `picked_at` datetime DEFAULT NULL,
  `released_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`pickup_id`),
  KEY `idx_job_pickup_job_user` (`job_id`,`user_id`,`pickup_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_job_talent_assignment` (
  `assignment_id` int NOT NULL AUTO_INCREMENT,
  `campaign_id` int NOT NULL,
  `user_id` int NOT NULL,
  `platform_target` varchar(120) NOT NULL,
  `ticket_id` varchar(64) NOT NULL,
  `status_visit` varchar(50) NOT NULL DEFAULT 'pending',
  `created_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`assignment_id`),
  KEY `idx_talent_assign_campaign` (`campaign_id`,`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `data_job_content_log` (
  `log_id` int NOT NULL AUTO_INCREMENT,
  `assignment_id` int NOT NULL,
  `action` varchar(80) NOT NULL,
  `note` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`log_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- BLOCK 4: CINEVA CAMPAIGNS + MATRIX 2026 + BUDGET/SANKSI + PROTECTED PII
-- ============================================================================

CREATE TABLE IF NOT EXISTS `t_cineva_campaign` (
  `campaign_id` varchar(36) NOT NULL,
  `program_id` int NOT NULL,
  `company_id` int NOT NULL,
  `owner_user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `brand` varchar(255) NOT NULL,
  `brand_instagram` varchar(100) DEFAULT NULL,
  `brief` text NOT NULL,
  `brief_url` varchar(2048) DEFAULT NULL,
  `drive_folder_url` varchar(2048) DEFAULT NULL,
  `assessment_url` varchar(2048) DEFAULT NULL,
  `keep_months` smallint unsigned DEFAULT NULL,
  `objective` text NOT NULL,
  `audience` text NOT NULL,
  `messaging` text NOT NULL,
  `target_regions_json` json DEFAULT NULL,
  `revision` int unsigned NOT NULL DEFAULT '0',
  `stage_template_id` varchar(50) DEFAULT NULL,
  `stage_start_date` date DEFAULT NULL,
  `budget_cap_idr` bigint unsigned DEFAULT NULL,
  `budget_target_talents` int unsigned DEFAULT NULL,
  `budget_final_talent_count` int unsigned DEFAULT NULL,
  `budget_planned_per_talent_idr` bigint unsigned DEFAULT NULL,
  `budget_handling_mode` enum('percent','per_talent') DEFAULT NULL,
  `budget_handling_percent` decimal(5,2) DEFAULT NULL,
  `budget_admin_fee_per_talent_idr` bigint unsigned DEFAULT NULL,
  `budget_product_receivable_idr` bigint unsigned NOT NULL DEFAULT '0',
  `budget_cineva_share_percent` tinyint unsigned NOT NULL DEFAULT '60',
  `budget_include_marketing` tinyint(1) NOT NULL DEFAULT '0',
  `budget_product_mode` enum('reimburse_outside','no_reimburse','brand_shipped') DEFAULT NULL,
  `matrix_period` varchar(32) DEFAULT NULL,
  `matrix_pic_name` varchar(100) DEFAULT NULL,
  `fee_per_talent_idr` bigint unsigned DEFAULT NULL,
  `handle_fee_per_talent_idr` bigint unsigned DEFAULT NULL,
  `matrix_source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`campaign_id`),
  KEY `idx_cineva_campaign_scope` (`program_id`,`company_id`,`campaign_id`),
  KEY `idx_cineva_campaign_owner` (`owner_user_id`),
  CONSTRAINT `fk_cineva_campaign_company` FOREIGN KEY (`company_id`) REFERENCES `m_company` (`company_id`),
  CONSTRAINT `fk_cineva_campaign_program` FOREIGN KEY (`program_id`) REFERENCES `m_company_program_list` (`program_id`),
  CONSTRAINT `fk_cineva_campaign_owner` FOREIGN KEY (`owner_user_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `chk_cineva_campaign_stage_plan` CHECK (((`stage_template_id` IS NULL) = (`stage_start_date` IS NULL))),
  CONSTRAINT `chk_cineva_campaign_share_percent` CHECK ((`budget_cineva_share_percent` BETWEEN 0 AND 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_campaign_milestone` (
  `milestone_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `title` varchar(255) NOT NULL,
  `deadline` date NOT NULL,
  PRIMARY KEY (`milestone_id`),
  KEY `idx_cineva_milestone_campaign` (`campaign_id`,`deadline`),
  CONSTRAINT `fk_cineva_milestone_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_campaign_batch` (
  `batch_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`batch_id`),
  KEY `idx_cineva_batch_campaign` (`campaign_id`),
  CONSTRAINT `fk_cineva_batch_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_campaign_product` (
  `product_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  `variant` varchar(255) NOT NULL DEFAULT '',
  `reference_value` bigint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`product_id`),
  KEY `idx_cineva_product_campaign` (`campaign_id`),
  CONSTRAINT `fk_cineva_product_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_stage_holiday` (
  `campaign_id` varchar(36) NOT NULL,
  `holiday_date` date NOT NULL,
  PRIMARY KEY (`campaign_id`,`holiday_date`),
  CONSTRAINT `fk_cineva_holiday_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_stage_extension` (
  `extension_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `campaign_id` varchar(36) NOT NULL,
  `stage_key` varchar(50) NOT NULL,
  `days` smallint unsigned NOT NULL,
  `reason` text NOT NULL,
  `proof_kind` enum('png','jpeg','text') NOT NULL,
  `proof_text` text DEFAULT NULL,
  `proof_file_name` varchar(255) DEFAULT NULL,
  `proof_size_bytes` int unsigned DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`extension_id`),
  KEY `idx_cineva_extension_campaign` (`campaign_id`,`extension_id`),
  CONSTRAINT `fk_cineva_extension_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`),
  CONSTRAINT `chk_cineva_extension_days` CHECK ((`days` >= 1)),
  CONSTRAINT `chk_cineva_extension_proof` CHECK ((((`proof_kind` = 'text') AND (`proof_text` IS NOT NULL) AND (`proof_file_name` IS NULL)) OR ((`proof_kind` IN ('png','jpeg')) AND (`proof_file_name` IS NOT NULL) AND (`proof_size_bytes` > 0) AND (`proof_text` IS NULL))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_assignment` (
  `assignment_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `batch_id` varchar(36) NOT NULL,
  `creator_user_id` int NOT NULL,
  `creator_name` varchar(255) NOT NULL,
  `execution_revision` int unsigned NOT NULL DEFAULT '0',
  `product_id` varchar(36) DEFAULT NULL,
  `fulfillment` enum('pending','ordered','received') NOT NULL DEFAULT 'pending',
  `fee_amount` bigint unsigned NOT NULL DEFAULT '0',
  `handle_fee_amount` bigint unsigned NOT NULL DEFAULT '0',
  `marketing_amount` bigint unsigned NOT NULL DEFAULT '0',
  `product_benefit_amount` bigint unsigned NOT NULL DEFAULT '0',
  `payout_request_id` varchar(100) DEFAULT NULL,
  `payout_requested_by` varchar(50) DEFAULT NULL,
  `payout_processing` tinyint(1) NOT NULL DEFAULT '0',
  `payment_status` enum('unpaid','requested','partial','paid','cancelled') NOT NULL DEFAULT 'unpaid',
  `all_data_drive_url` varchar(2048) DEFAULT NULL,
  `data_status` varchar(64) DEFAULT NULL,
  `kol_tier` varchar(32) DEFAULT NULL,
  `matrix_row_no` int unsigned DEFAULT NULL,
  `internal_notes` varchar(1000) DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`assignment_id`),
  KEY `idx_cineva_assignment_campaign` (`campaign_id`,`batch_id`),
  KEY `idx_cineva_assignment_creator` (`creator_user_id`,`campaign_id`),
  KEY `fk_cineva_assignment_batch` (`batch_id`),
  KEY `fk_cineva_assignment_product` (`product_id`),
  CONSTRAINT `fk_cineva_assignment_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`),
  CONSTRAINT `fk_cineva_assignment_batch` FOREIGN KEY (`batch_id`) REFERENCES `t_cineva_campaign_batch` (`batch_id`),
  CONSTRAINT `fk_cineva_assignment_creator` FOREIGN KEY (`creator_user_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `fk_cineva_assignment_product` FOREIGN KEY (`product_id`) REFERENCES `t_cineva_campaign_product` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS `t_cineva_social_profile` (
  `profile_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `assignment_id` varchar(36) NOT NULL,
  `platform` varchar(50) NOT NULL,
  `handle` varchar(255) NOT NULL,
  `followers` bigint unsigned DEFAULT NULL,
  `captured_at` date NOT NULL,
  PRIMARY KEY (`profile_id`),
  KEY `idx_cineva_profile_assignment` (`assignment_id`),
  CONSTRAINT `fk_cineva_profile_assignment` FOREIGN KEY (`assignment_id`) REFERENCES `t_cineva_assignment` (`assignment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_deliverable` (
  `deliverable_id` varchar(36) NOT NULL,
  `assignment_id` varchar(36) NOT NULL,
  `title` varchar(255) NOT NULL,
  `platform` varchar(50) NOT NULL,
  `posting_required` tinyint(1) NOT NULL DEFAULT '0',
  `deadline` date NOT NULL,
  `output_owner` enum('creator','brand') NOT NULL DEFAULT 'creator',
  `editorial_meta_json` json DEFAULT NULL,
  `publish_time` varchar(10) DEFAULT NULL,
  `content_type` varchar(80) DEFAULT NULL,
  `content_format` varchar(80) DEFAULT NULL,
  `content_pillar` varchar(80) DEFAULT NULL,
  `content_goal` varchar(80) DEFAULT NULL,
  `reference_url` varchar(2048) DEFAULT NULL,
  `brief_link` varchar(2048) DEFAULT NULL,
  `hook_text` varchar(500) DEFAULT NULL,
  `caption_text` text DEFAULT NULL,
  PRIMARY KEY (`deliverable_id`),
  KEY `idx_cineva_deliverable_assignment` (`assignment_id`,`deadline`),
  CONSTRAINT `fk_cineva_deliverable_assignment` FOREIGN KEY (`assignment_id`) REFERENCES `t_cineva_assignment` (`assignment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_delivery_draft` (
  `deliverable_id` varchar(36) NOT NULL,
  `version` smallint unsigned NOT NULL,
  `url` varchar(2048) NOT NULL,
  `note` text NOT NULL,
  `submitted_at` timestamp(3) NOT NULL,
  PRIMARY KEY (`deliverable_id`,`version`),
  CONSTRAINT `fk_cineva_draft_deliverable` FOREIGN KEY (`deliverable_id`) REFERENCES `t_cineva_deliverable` (`deliverable_id`),
  CONSTRAINT `chk_cineva_draft_version` CHECK ((`version` >= 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_delivery_review` (
  `review_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `deliverable_id` varchar(36) NOT NULL,
  `draft_version` smallint unsigned NOT NULL,
  `decision` enum('revision_requested','approved') NOT NULL,
  `note` text NOT NULL,
  `reviewed_at` timestamp(3) NOT NULL,
  `actor` varchar(50) NOT NULL,
  PRIMARY KEY (`review_id`),
  UNIQUE KEY `uq_cineva_review_draft` (`deliverable_id`,`draft_version`),
  CONSTRAINT `fk_cineva_review_draft` FOREIGN KEY (`deliverable_id`,`draft_version`) REFERENCES `t_cineva_delivery_draft` (`deliverable_id`,`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_review_approval` (
  `review_id` bigint unsigned NOT NULL,
  `approval_key` varchar(50) NOT NULL,
  PRIMARY KEY (`review_id`,`approval_key`),
  CONSTRAINT `fk_cineva_approval_review` FOREIGN KEY (`review_id`) REFERENCES `t_cineva_delivery_review` (`review_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_delivery_posting` (
  `deliverable_id` varchar(36) NOT NULL,
  `url` varchar(2048) NOT NULL,
  `posted_at` date NOT NULL,
  PRIMARY KEY (`deliverable_id`),
  CONSTRAINT `fk_cineva_posting_deliverable` FOREIGN KEY (`deliverable_id`) REFERENCES `t_cineva_deliverable` (`deliverable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_payout` (
  `payout_id` varchar(36) NOT NULL,
  `assignment_id` varchar(36) NOT NULL,
  `amount` bigint unsigned NOT NULL,
  `paid_at` date NOT NULL,
  `evidence` varchar(500) NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`payout_id`),
  KEY `idx_cineva_payout_assignment` (`assignment_id`,`paid_at`),
  CONSTRAINT `fk_cineva_payout_assignment` FOREIGN KEY (`assignment_id`) REFERENCES `t_cineva_assignment` (`assignment_id`),
  CONSTRAINT `chk_cineva_payout_amount` CHECK ((`amount` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_insight_snapshot` (
  `snapshot_id` varchar(36) NOT NULL,
  `deliverable_id` varchar(36) NOT NULL,
  `captured_at` date NOT NULL,
  `likes` bigint unsigned DEFAULT NULL,
  `comments` bigint unsigned DEFAULT NULL,
  `shares` bigint unsigned DEFAULT NULL,
  `saves` bigint unsigned DEFAULT NULL,
  `reposts` bigint unsigned DEFAULT NULL,
  `views` bigint unsigned DEFAULT NULL,
  `reach` bigint unsigned DEFAULT NULL,
  `followers_at_capture` bigint unsigned DEFAULT NULL,
  `er_percent_bps` int unsigned DEFAULT NULL,
  `content_note` text DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`snapshot_id`),
  KEY `idx_cineva_insight_deliverable` (`deliverable_id`,`captured_at`),
  CONSTRAINT `fk_cineva_insight_deliverable` FOREIGN KEY (`deliverable_id`) REFERENCES `t_cineva_deliverable` (`deliverable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_cancellation` (
  `cancellation_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `campaign_id` varchar(36) NOT NULL,
  `assignment_id` varchar(36) DEFAULT NULL,
  `party` varchar(30) NOT NULL,
  `reason` varchar(40) DEFAULT NULL,
  `policy_version` varchar(40) NOT NULL,
  `deposit_forfeited` bigint unsigned NOT NULL DEFAULT '0',
  `refund_amount` bigint unsigned NOT NULL DEFAULT '0',
  `penalty_amount` bigint unsigned NOT NULL DEFAULT '0',
  `penalty_percent` decimal(5,2) DEFAULT NULL,
  `penalty_payee` varchar(100) DEFAULT NULL,
  `requires_replacement` tinyint(1) NOT NULL DEFAULT '0',
  `decided_by` varchar(50) DEFAULT NULL,
  `final_approved_by` varchar(50) DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`cancellation_id`),
  KEY `idx_cineva_cancellation_campaign` (`campaign_id`,`cancellation_id`),
  KEY `fk_cineva_cancellation_assignment` (`assignment_id`),
  CONSTRAINT `fk_cineva_cancellation_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`),
  CONSTRAINT `fk_cineva_cancellation_assignment` FOREIGN KEY (`assignment_id`) REFERENCES `t_cineva_assignment` (`assignment_id`),
  CONSTRAINT `chk_cineva_cancellation_percent` CHECK (((`penalty_percent` IS NULL) OR (`penalty_percent` BETWEEN 0 AND 100)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_late_submission` (
  `request_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `deliverable_id` varchar(36) NOT NULL,
  `requested_by` varchar(50) NOT NULL,
  `reason` text NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `decided_by` varchar(50) DEFAULT NULL,
  `decided_at` timestamp(3) NULL DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`request_id`),
  KEY `idx_cineva_late_deliverable` (`deliverable_id`,`status`),
  CONSTRAINT `fk_cineva_late_deliverable` FOREIGN KEY (`deliverable_id`) REFERENCES `t_cineva_deliverable` (`deliverable_id`),
  CONSTRAINT `chk_cineva_late_decision` CHECK (((`status` = 'pending') = (`decided_at` IS NULL)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS `t_cineva_rating_criterion` (
  `criterion_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `label` varchar(255) NOT NULL,
  `position` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`criterion_id`),
  UNIQUE KEY `uq_cineva_criterion_label` (`campaign_id`,`label`),
  CONSTRAINT `fk_cineva_criterion_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_assignment_rating` (
  `rating_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `assignment_id` varchar(36) NOT NULL,
  `rated_by` varchar(50) NOT NULL,
  `comment` text NOT NULL,
  `continue_cooperation` enum('yes','no') DEFAULT NULL,
  `rated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`rating_id`),
  KEY `idx_cineva_rating_assignment` (`assignment_id`,`rating_id`),
  CONSTRAINT `fk_cineva_rating_assignment` FOREIGN KEY (`assignment_id`) REFERENCES `t_cineva_assignment` (`assignment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `t_cineva_rating_score` (
  `rating_id` bigint unsigned NOT NULL,
  `criterion_id` varchar(36) NOT NULL,
  `score` tinyint unsigned NOT NULL,
  PRIMARY KEY (`rating_id`,`criterion_id`),
  KEY `fk_cineva_score_criterion` (`criterion_id`),
  CONSTRAINT `fk_cineva_score_rating` FOREIGN KEY (`rating_id`) REFERENCES `t_cineva_assignment_rating` (`rating_id`),
  CONSTRAINT `fk_cineva_score_criterion` FOREIGN KEY (`criterion_id`) REFERENCES `t_cineva_rating_criterion` (`criterion_id`),
  CONSTRAINT `chk_cineva_score_range` CHECK ((`score` BETWEEN 1 AND 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- BLOCK 5: MINIMAL MASTER SEEDS (IDEMPOTENT)
-- ============================================================================

INSERT IGNORE INTO `user_role` (`role_id`, `role_name`) VALUES
  (1, 'Admin'),
  (2, 'Manager'),
  (3, 'User'),
  (4, 'PIC'),
  (5, 'KOL / Creator'),
  (6, 'Brand');

INSERT IGNORE INTO `data_m_job_platform` (`platform_name`, `is_active`) VALUES
  ('Instagram', 1),
  ('TikTok', 1),
  ('YouTube', 1),
  ('Threads', 1),
  ('Facebook', 1),
  ('Shopee', 1);
