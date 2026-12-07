-- Rollback for 02_cineva_tables.sql. Children first. DDL auto-commits in MySQL, so this is the only way back.
-- Safe to run only against `cineva_trial` (run_trial.cjs refuses any other database name).
DROP TABLE IF EXISTS `t_cineva_rating_score`;
DROP TABLE IF EXISTS `t_cineva_assignment_rating`;
DROP TABLE IF EXISTS `t_cineva_rating_criterion`;
DROP TABLE IF EXISTS `t_cineva_late_submission`;
DROP TABLE IF EXISTS `t_cineva_cancellation`;
DROP TABLE IF EXISTS `t_cineva_insight_snapshot`;
DROP TABLE IF EXISTS `t_cineva_payout`;
DROP TABLE IF EXISTS `t_cineva_delivery_posting`;
DROP TABLE IF EXISTS `t_cineva_review_approval`;
DROP TABLE IF EXISTS `t_cineva_delivery_review`;
DROP TABLE IF EXISTS `t_cineva_delivery_draft`;
DROP TABLE IF EXISTS `t_cineva_deliverable`;
DROP TABLE IF EXISTS `t_cineva_social_profile`;
DROP TABLE IF EXISTS `t_cineva_assignment`;
DROP TABLE IF EXISTS `t_cineva_stage_extension`;
DROP TABLE IF EXISTS `t_cineva_stage_holiday`;
DROP TABLE IF EXISTS `t_cineva_campaign_product`;
DROP TABLE IF EXISTS `t_cineva_campaign_batch`;
DROP TABLE IF EXISTS `t_cineva_campaign_milestone`;
DROP TABLE IF EXISTS `t_cineva_campaign`;
