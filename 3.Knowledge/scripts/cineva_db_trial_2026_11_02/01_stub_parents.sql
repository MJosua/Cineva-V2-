-- TRIAL ONLY. Minimal stand-ins for the real hots parent tables so foreign keys can be exercised in `cineva_trial`.
-- Real columns/keys are taken from 3.Knowledge/schema/hots_saas_baseline_2026_10_21.json (m_company.company_id int PK,
-- m_company_program_list.program_id int PK, user.user_id int PK). Never run this against `hots`.
CREATE TABLE `m_company` (
  `company_id` int NOT NULL AUTO_INCREMENT,
  `company_name` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `m_company_program_list` (
  `program_id` int NOT NULL AUTO_INCREMENT,
  `system_name` varchar(100) NOT NULL DEFAULT '',
  PRIMARY KEY (`program_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `firstname` varchar(64) NOT NULL DEFAULT '',
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
