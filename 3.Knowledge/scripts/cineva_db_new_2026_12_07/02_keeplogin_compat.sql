-- Additive, idempotent compat for HOTS auth keepLogin on cineva_v2.
-- authController.keepLogin reads user.uid/superior_id/nik/department_id/registration_nr,
-- m_company_department, m_company_team_member and t_ticket_assignment.assigned_id/assigned_type.
-- Safe to re-run. Run: mysql -u root --host=127.0.0.1 -D cineva_v2 < this file
DELIMITER $$
DROP PROCEDURE IF EXISTS cineva_add_col$$
CREATE PROCEDURE cineva_add_col(IN t VARCHAR(64), IN c VARCHAR(64), IN ddl TEXT)
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = DATABASE() AND table_name = t AND column_name = c) THEN
    SET @s = CONCAT('ALTER TABLE `', t, '` ADD COLUMN `', c, '` ', ddl);
    PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
  END IF;
END$$
DELIMITER ;

CALL cineva_add_col('user', 'uid', 'varchar(64) DEFAULT NULL');
CALL cineva_add_col('user', 'superior_id', 'int DEFAULT NULL');
CALL cineva_add_col('user', 'nik', 'varchar(32) DEFAULT NULL');
CALL cineva_add_col('user', 'department_id', 'int DEFAULT NULL');
CALL cineva_add_col('user', 'registration_nr', 'text DEFAULT NULL');
CALL cineva_add_col('t_ticket_assignment', 'assigned_id', 'int GENERATED ALWAYS AS (`user_id`) VIRTUAL');
CALL cineva_add_col('t_ticket_assignment', 'assigned_type', "varchar(16) GENERATED ALWAYS AS ('user') VIRTUAL");
DROP PROCEDURE IF EXISTS cineva_add_col;

CREATE TABLE IF NOT EXISTS `m_company_department` (
  `department_id` int NOT NULL AUTO_INCREMENT,
  `company_id` int NOT NULL DEFAULT 1,
  `department_name` varchar(100) NOT NULL,
  PRIMARY KEY (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `m_company_team_member` (
  `id` int NOT NULL AUTO_INCREMENT,
  `team_id` int NOT NULL,
  `user_id` int NOT NULL,
  `team_leader` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_team_member_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

UPDATE `user` SET uid = CONCAT('u', user_id) WHERE uid IS NULL;
