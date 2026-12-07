-- PROPOSAL (not applied to hots). Cineva campaign operations, modelled on the frontend view models in
-- 1.Frontend/HOTS/src/features/cineva-campaigns (model.ts, execution.ts, finance.ts, stages.ts) and cineva-services/policies.ts.
-- Conventions follow existing hots additions: t_ prefix, snake_case, InnoDB, utf8mb4_unicode_ci, timestamp(3), whole-rupiah bigint unsigned.
-- Target server is MySQL 8.0.20 (hots baseline); only 8.0.16+ features (CHECK) are used.
-- History is never cascaded away: no ON DELETE CASCADE; deleting a campaign with children is refused.
-- Open client answers are columns that may stay NULL or free text (penalty payee, late-submission limits live in app config, not here).
-- Ticket EAV (t_ticket_detail cstm_col/lbl_col/value) is not touched.

CREATE TABLE `t_cineva_campaign` (
  `campaign_id` varchar(36) NOT NULL,
  `program_id` int NOT NULL,
  `company_id` int NOT NULL,
  `owner_user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `brand` varchar(255) NOT NULL,
  `brief` text NOT NULL,
  `objective` text NOT NULL,
  `audience` text NOT NULL,
  `messaging` text NOT NULL,
  `revision` int unsigned NOT NULL DEFAULT '0',
  `stage_template_id` varchar(50) DEFAULT NULL,
  `stage_start_date` date DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`campaign_id`),
  KEY `idx_cineva_campaign_scope` (`program_id`,`company_id`,`campaign_id`),
  KEY `idx_cineva_campaign_owner` (`owner_user_id`),
  CONSTRAINT `fk_cineva_campaign_company` FOREIGN KEY (`company_id`) REFERENCES `m_company` (`company_id`),
  CONSTRAINT `fk_cineva_campaign_program` FOREIGN KEY (`program_id`) REFERENCES `m_company_program_list` (`program_id`),
  CONSTRAINT `fk_cineva_campaign_owner` FOREIGN KEY (`owner_user_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `chk_cineva_campaign_stage_plan` CHECK (((`stage_template_id` IS NULL) = (`stage_start_date` IS NULL)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `t_cineva_campaign_milestone` (
  `milestone_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `title` varchar(255) NOT NULL,
  `deadline` date NOT NULL,
  PRIMARY KEY (`milestone_id`),
  KEY `idx_cineva_milestone_campaign` (`campaign_id`,`deadline`),
  CONSTRAINT `fk_cineva_milestone_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `t_cineva_campaign_batch` (
  `batch_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`batch_id`),
  KEY `idx_cineva_batch_campaign` (`campaign_id`),
  CONSTRAINT `fk_cineva_batch_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `t_cineva_campaign_product` (
  `product_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  `variant` varchar(255) NOT NULL DEFAULT '',
  `reference_value` bigint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`product_id`),
  KEY `idx_cineva_product_campaign` (`campaign_id`),
  CONSTRAINT `fk_cineva_product_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Holiday list entered by HQ per campaign (client has not supplied an official list). Empty set = explicitly no holidays.
CREATE TABLE `t_cineva_stage_holiday` (
  `campaign_id` varchar(36) NOT NULL,
  `holiday_date` date NOT NULL,
  PRIMARY KEY (`campaign_id`,`holiday_date`),
  CONSTRAINT `fk_cineva_holiday_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per accepted extension. The "once, 2 days" limit is application configuration (evaluateExtension), not a constraint.
CREATE TABLE `t_cineva_stage_extension` (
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

CREATE TABLE `t_cineva_assignment` (
  `assignment_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `batch_id` varchar(36) NOT NULL,
  `creator_user_id` int NOT NULL,
  `creator_name` varchar(255) NOT NULL,
  `execution_revision` int unsigned NOT NULL DEFAULT '0',
  `product_id` varchar(36) DEFAULT NULL,
  `fulfillment` enum('pending','ordered','received') NOT NULL DEFAULT 'pending',
  `fee_amount` bigint unsigned NOT NULL DEFAULT '0',
  `marketing_amount` bigint unsigned NOT NULL DEFAULT '0',
  `product_benefit_amount` bigint unsigned NOT NULL DEFAULT '0',
  `payout_request_id` varchar(100) DEFAULT NULL,
  `payout_requested_by` varchar(50) DEFAULT NULL,
  `payout_processing` tinyint(1) NOT NULL DEFAULT '0',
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

CREATE TABLE `t_cineva_social_profile` (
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

CREATE TABLE `t_cineva_deliverable` (
  `deliverable_id` varchar(36) NOT NULL,
  `assignment_id` varchar(36) NOT NULL,
  `title` varchar(255) NOT NULL,
  `platform` varchar(50) NOT NULL,
  `posting_required` tinyint(1) NOT NULL DEFAULT '0',
  `deadline` date NOT NULL,
  `output_owner` enum('creator','brand') NOT NULL DEFAULT 'creator',
  PRIMARY KEY (`deliverable_id`),
  KEY `idx_cineva_deliverable_assignment` (`assignment_id`,`deadline`),
  CONSTRAINT `fk_cineva_deliverable_assignment` FOREIGN KEY (`assignment_id`) REFERENCES `t_cineva_assignment` (`assignment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `t_cineva_delivery_draft` (
  `deliverable_id` varchar(36) NOT NULL,
  `version` smallint unsigned NOT NULL,
  `url` varchar(2048) NOT NULL,
  `note` text NOT NULL,
  `submitted_at` timestamp(3) NOT NULL,
  PRIMARY KEY (`deliverable_id`,`version`),
  CONSTRAINT `fk_cineva_draft_deliverable` FOREIGN KEY (`deliverable_id`) REFERENCES `t_cineva_deliverable` (`deliverable_id`),
  CONSTRAINT `chk_cineva_draft_version` CHECK ((`version` >= 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One decision per draft (a revision request or an approval); a new draft version is needed after a revision.
CREATE TABLE `t_cineva_delivery_review` (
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

-- Two-layer approval keys (`client`, `owner`) are rows, so the set can change without a schema change.
CREATE TABLE `t_cineva_review_approval` (
  `review_id` bigint unsigned NOT NULL,
  `approval_key` varchar(50) NOT NULL,
  PRIMARY KEY (`review_id`,`approval_key`),
  CONSTRAINT `fk_cineva_approval_review` FOREIGN KEY (`review_id`) REFERENCES `t_cineva_delivery_review` (`review_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `t_cineva_delivery_posting` (
  `deliverable_id` varchar(36) NOT NULL,
  `url` varchar(2048) NOT NULL,
  `posted_at` date NOT NULL,
  PRIMARY KEY (`deliverable_id`),
  CONSTRAINT `fk_cineva_posting_deliverable` FOREIGN KEY (`deliverable_id`) REFERENCES `t_cineva_deliverable` (`deliverable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `t_cineva_payout` (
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

CREATE TABLE `t_cineva_insight_snapshot` (
  `snapshot_id` varchar(36) NOT NULL,
  `deliverable_id` varchar(36) NOT NULL,
  `captured_at` date NOT NULL,
  `likes` bigint unsigned DEFAULT NULL,
  `comments` bigint unsigned DEFAULT NULL,
  `shares` bigint unsigned DEFAULT NULL,
  `saves` bigint unsigned DEFAULT NULL,
  `reposts` bigint unsigned DEFAULT NULL,
  `views` bigint unsigned DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`snapshot_id`),
  KEY `idx_cineva_insight_deliverable` (`deliverable_id`,`captured_at`),
  CONSTRAINT `fk_cineva_insight_deliverable` FOREIGN KEY (`deliverable_id`) REFERENCES `t_cineva_deliverable` (`deliverable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Result of evaluateCancellation plus who decided. `penalty_payee` stays NULL until the client answers N6.
CREATE TABLE `t_cineva_cancellation` (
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

-- Late-submission requests (client answer B1). How many are allowed and their impact (L11) are unanswered and live in app config.
CREATE TABLE `t_cineva_late_submission` (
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

-- Rating criteria are configured per campaign by the PIC (client answer N4: "depends on the project owner"); append-only so scores keep their meaning.
CREATE TABLE `t_cineva_rating_criterion` (
  `criterion_id` varchar(36) NOT NULL,
  `campaign_id` varchar(36) NOT NULL,
  `label` varchar(255) NOT NULL,
  `position` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`criterion_id`),
  UNIQUE KEY `uq_cineva_criterion_label` (`campaign_id`,`label`),
  CONSTRAINT `fk_cineva_criterion_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `t_cineva_campaign` (`campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per rating round (after a project, or weekly/monthly/yearly reviews). Mapping an average to a grade is unanswered and not stored.
CREATE TABLE `t_cineva_assignment_rating` (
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

CREATE TABLE `t_cineva_rating_score` (
  `rating_id` bigint unsigned NOT NULL,
  `criterion_id` varchar(36) NOT NULL,
  `score` tinyint unsigned NOT NULL,
  PRIMARY KEY (`rating_id`,`criterion_id`),
  KEY `fk_cineva_score_criterion` (`criterion_id`),
  CONSTRAINT `fk_cineva_score_rating` FOREIGN KEY (`rating_id`) REFERENCES `t_cineva_assignment_rating` (`rating_id`),
  CONSTRAINT `fk_cineva_score_criterion` FOREIGN KEY (`criterion_id`) REFERENCES `t_cineva_rating_criterion` (`criterion_id`),
  CONSTRAINT `chk_cineva_score_range` CHECK ((`score` BETWEEN 1 AND 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
