-- ============================================================================
-- CINEVA V2 — MATRIX 2026 SAMPLE SEED (IDEMPOTENT)
-- ============================================================================
-- Source: Google Sheet "MATRIX CAMPAIGN DATA 2026" (IC 100 LIQUID, DJIWA ICE LIQUID,
--         SUGOI ICE LIQUID, TEMPLATE PROGRESS KONTEN) + PII redacted per UU PDP.
-- Target: cineva_v2 (local MySQL 8.4)
-- ============================================================================

USE `cineva_v2`;

-- ----------------------------------------------------------------------------
-- 1. COMPANY, PROGRAM, USERS & RBAC (matches CINEVA_KOL_TENANT_ID=7, PROGRAM=103)
-- ----------------------------------------------------------------------------
INSERT INTO `m_company` (`company_id`, `company_name`, `is_active`) VALUES
  (1, 'Arcova Creativa by Cineva', 1)
ON DUPLICATE KEY UPDATE `company_name` = VALUES(`company_name`), `is_active` = VALUES(`is_active`);

INSERT INTO `m_company_program_list` (`program_id`, `system_name`, `is_active`) VALUES
  (103, 'Cineva KOL & Campaign Ops', 1)
ON DUPLICATE KEY UPDATE `system_name` = VALUES(`system_name`), `is_active` = VALUES(`is_active`);

INSERT INTO `user` (`user_id`, `firstname`, `lastname`, `email`, `password`, `role_id`, `company_id`, `active`) VALUES
  (1, 'Admin', 'Cineva HQ', 'admin.hq@cineva.local', 'redacted-local-dev', 1, 1, 1),
  (2, 'Cece', 'PIC Campaign', 'pic.cece@cineva.local', 'redacted-local-dev', 4, 1, 1),
  (101, 'Flora Dera', 'Celsiana', 'flora.ic01@creator.local', 'redacted-local-dev', 5, 1, 1),
  (102, 'Carles', 'Panjoel', 'carles.ic02@creator.local', 'redacted-local-dev', 5, 1, 1),
  (103, 'Mira Mekar', 'Sari', 'mira.ic03@creator.local', 'redacted-local-dev', 5, 1, 1),
  (104, 'Adinda Nabila', 'Putri', 'adinda.dj01@creator.local', 'redacted-local-dev', 5, 1, 1),
  (105, 'Agung', 'Maulana', 'agung.dj02@creator.local', 'redacted-local-dev', 5, 1, 1),
  (106, 'Andre', 'Mauludi', 'andre.dj03@creator.local', 'redacted-local-dev', 5, 1, 1)
ON DUPLICATE KEY UPDATE
  `firstname` = VALUES(`firstname`),
  `lastname` = VALUES(`lastname`),
  `email` = VALUES(`email`),
  `role_id` = VALUES(`role_id`),
  `company_id` = VALUES(`company_id`),
  `active` = VALUES(`active`);

INSERT IGNORE INTO `user_t_program_access` (`access_id`, `user_id`, `program_id`, `company_id`, `role_id`, `is_active`) VALUES
  (1, 1, 103, 1, 1, 1),
  (2, 2, 103, 1, 4, 1),
  (3, 101, 103, 1, 5, 1),
  (4, 102, 103, 1, 5, 1),
  (5, 103, 103, 1, 5, 1),
  (6, 104, 103, 1, 5, 1),
  (7, 105, 103, 1, 5, 1),
  (8, 106, 103, 1, 5, 1);

INSERT INTO `user_permission` (`user_id`, `company_id`, `permission_key`, `module_key`, `active`) VALUES
  (1, 1, 'kol.publish', 'kol', 1),
  (1, 1, 'kol.approve', 'kol', 1),
  (1, 1, 'kol.apply', 'kol', 1),
  (2, 1, 'kol.approve', 'kol', 1),
  (101, 1, 'kol.apply', 'kol', 1),
  (102, 1, 'kol.apply', 'kol', 1),
  (103, 1, 'kol.apply', 'kol', 1),
  (104, 1, 'kol.apply', 'kol', 1),
  (105, 1, 'kol.apply', 'kol', 1),
  (106, 1, 'kol.apply', 'kol', 1)
ON DUPLICATE KEY UPDATE `module_key` = VALUES(`module_key`), `active` = VALUES(`active`);

-- ----------------------------------------------------------------------------
-- 2. CINEVA CAMPAIGNS (Matrix 2026: IC 100 LIQUID, DJIWA ICE LIQUID, SUGOI ICE)
-- ----------------------------------------------------------------------------
INSERT INTO `t_cineva_campaign` (
  `campaign_id`, `program_id`, `company_id`, `owner_user_id`,
  `title`, `brand`, `brand_instagram`, `brief`, `brief_url`, `drive_folder_url`, `assessment_url`, `keep_months`,
  `objective`, `audience`, `messaging`, `target_regions_json`, `revision`,
  `stage_template_id`, `stage_start_date`,
  `budget_cap_idr`, `budget_target_talents`, `budget_final_talent_count`,
  `budget_planned_per_talent_idr`, `budget_handling_mode`, `budget_handling_percent`,
  `budget_admin_fee_per_talent_idr`, `budget_product_receivable_idr`, `budget_cineva_share_percent`,
  `budget_include_marketing`, `budget_product_mode`,
  `matrix_period`, `matrix_pic_name`, `fee_per_talent_idr`, `handle_fee_per_talent_idr`, `matrix_source_ref`
) VALUES
  (
    'camp-ic100-2026', 103, 1, 1,
    'IC 100 LIQUID', 'Vape Liquid IC 100', 'https://www.instagram.com/ic100.liquid',
    'Niche: Fashion, OOTD, Lifestyle, Place To Go, Vaper/Pod. Platform: Instagram & TikTok. SOW: 1x Reels (keep 6 months until June 2027) + 1x Checkout Product (with Brand).',
    'https://drive.google.com/drive/folders/brief-ic100-redacted',
    'https://drive.google.com/drive/folders/rekap-ic100-redacted',
    'https://docs.google.com/spreadsheets/d/assessment-ic100-redacted',
    6,
    'Liquid ini super ramah di cartridge, anti-cepat gosong! Rasa buahnya natural (tidak kimia) dan dinginnya sangat me-recharge mood.',
    'All Gender, 20-45 Tahun, Vaper / Pod',
    'Filosofi #ISEENOLIMIT, IC 100 mengajak semua orang menikmati liquid vape setiap momen tanpa batas.',
    JSON_ARRAY(
      JSON_OBJECT('region', 'Bandung & Sekitarnya', 'province', 'Jawa Barat', 'creators', 2, 'posts', 2, 'views', 3661),
      JSON_OBJECT('region', 'Jabodetabek', 'province', 'DKI & Sekitar', 'creators', 4, 'posts', 4, 'views', 6261),
      JSON_OBJECT('region', 'Yogyakarta & Surabaya', 'province', 'DIY / Jawa Timur', 'creators', 2, 'posts', 2, 'views', 3022)
    ),
    1, 'kol-produk-ic100', '2026-10-07',
    3500000, 25, 23,
    100000, 'per_talent', NULL,
    40000, 220000, 60,
    0, 'brand_shipped',
    'Okt-Nov 2026', 'Kang Cece', 100000, 40000, 'MATRIX CAMPAIGN DATA 2026 / IC 100 LIQUID'
  ),
  (
    'camp-djiwa-ice-2026', 103, 1, 1,
    'DJIWA ICE LIQUID', 'Liquid Kopi Djiwa Ice', 'https://www.instagram.com/lab51liquid',
    'Niche: Fashion, OOTD, Lifestyle, Place To Go, Vaper/Pod. Platform: Instagram Reels. SOW: 1x Reels (keep 6 months until July 2027) + 1x Checkout Product (with Brand).',
    'https://drive.google.com/drive/folders/brief-djiwa-redacted',
    'https://drive.google.com/drive/folders/rekap-djiwa-redacted',
    'https://docs.google.com/spreadsheets/d/assessment-djiwa-redacted',
    6,
    'OG Taste with Ice Chill Sensation — rasa kopi dingin yang ramah di cartridge pod.',
    'All Gender, 20-35 Tahun, Vaper / Pod',
    'KOPI DJIWA sebagai liquid kopi No. 1 di Indonesia memiliki Liquid Ice Black Coffee & Ice Butterscotch Latte yang awet dan ramah di cartridge pod.',
    JSON_ARRAY(
      JSON_OBJECT('region', 'Bandung & Cimahi', 'province', 'Jawa Barat', 'creators', 2, 'posts', 2, 'views', 4100),
      JSON_OBJECT('region', 'Jabodetabek', 'province', 'DKI & Sekitar', 'creators', 2, 'posts', 2, 'views', 5200)
    ),
    1, 'kol-produk-djiwa', '2026-10-20',
    2800000, 20, 19,
    100000, 'per_talent', NULL,
    40000, 100000, 60,
    0, 'brand_shipped',
    'Okt-Des 2026', 'Kang Cece', 100000, 40000, 'MATRIX CAMPAIGN DATA 2026 / DJIWA ICE LIQUID'
  ),
  (
    'camp-sugoi-ice-2026', 103, 1, 2,
    'SUGOI ICE LIQUID', 'Sugoi Ice Liquid', 'https://www.instagram.com/sugoi.liquid',
    'Niche: Fashion, OOTD, Lifestyle, Place To Go, Vaper/Pod. Platform: Instagram. SOW: 1x Reels (keep 6 months) + 1x Checkout Product.',
    NULL, NULL, NULL, 6,
    'Ice Black Coffee & Ice Butterscotch Latte sensation for daily pod users.',
    'All Gender, 20-35 Tahun, Vaper / Pod',
    'Nikmati sensasi kopi dingin Sugoi Ice Liquid yang ringan di cartridge.',
    JSON_ARRAY(
      JSON_OBJECT('region', 'Jabodetabek', 'province', 'DKI & Sekitar', 'creators', 1, 'posts', 1, 'views', 0)
    ),
    0, 'kol-produk-sugoi', '2026-10-20',
    2800000, 20, 20,
    100000, 'per_talent', NULL,
    40000, 0, 60,
    0, 'brand_shipped',
    'Okt-Des 2026', 'Kang Cece', 100000, 40000, 'MATRIX CAMPAIGN DATA 2026 / SUGOI ICE LIQUID'
  )
ON DUPLICATE KEY UPDATE
  `title` = VALUES(`title`),
  `budget_cap_idr` = VALUES(`budget_cap_idr`),
  `budget_target_talents` = VALUES(`budget_target_talents`),
  `budget_final_talent_count` = VALUES(`budget_final_talent_count`),
  `budget_product_receivable_idr` = VALUES(`budget_product_receivable_idr`),
  `budget_cineva_share_percent` = VALUES(`budget_cineva_share_percent`),
  `matrix_source_ref` = VALUES(`matrix_source_ref`);

-- ----------------------------------------------------------------------------
-- 3. MILESTONES, BATCHES & PRODUCTS
-- ----------------------------------------------------------------------------
INSERT INTO `t_cineva_campaign_milestone` (`milestone_id`, `campaign_id`, `title`, `deadline`) VALUES
  ('ms-ic100-draft', 'camp-ic100-2026', 'Drafting Konten', '2026-10-20'),
  ('ms-ic100-post', 'camp-ic100-2026', 'Posting Serentak', '2026-10-22'),
  ('ms-ic100-pay', 'camp-ic100-2026', 'Payment Serentak', '2026-11-11'),
  ('ms-djiwa-draft', 'camp-djiwa-ice-2026', 'Drafting Konten', '2026-11-01'),
  ('ms-djiwa-post', 'camp-djiwa-ice-2026', 'Max Posting', '2026-11-30'),
  ('ms-djiwa-pay', 'camp-djiwa-ice-2026', 'Payment Serentak', '2026-12-05'),
  ('ms-sugoi-post', 'camp-sugoi-ice-2026', 'Max Posting', '2026-11-30')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `deadline` = VALUES(`deadline`);

INSERT INTO `t_cineva_campaign_batch` (`batch_id`, `campaign_id`, `name`) VALUES
  ('batch-ic100-1', 'camp-ic100-2026', 'Batch 1 — IC 100 Liquid'),
  ('batch-djiwa-1', 'camp-djiwa-ice-2026', 'Batch 1 — Djiwa Ice Liquid'),
  ('batch-sugoi-1', 'camp-sugoi-ice-2026', 'Batch 1 — Sugoi Ice Liquid')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `t_cineva_campaign_product` (`product_id`, `campaign_id`, `name`, `variant`, `reference_value`) VALUES
  ('prod-ic100-lemon', 'camp-ic100-2026', 'Fresh Lemon', '30ml Saltnic', 110000),
  ('prod-ic100-straw', 'camp-ic100-2026', 'Strawberry (Smooth Berry)', '30ml Saltnic', 110000),
  ('prod-ic100-grape', 'camp-ic100-2026', 'Grape Burst', '30ml Saltnic', 110000),
  ('prod-djiwa-black', 'camp-djiwa-ice-2026', 'Ice Black Coffee', '30ml Saltnic', 85000),
  ('prod-djiwa-butter', 'camp-djiwa-ice-2026', 'Ice Butterscotch Latte', '30ml Saltnic', 85000),
  ('prod-sugoi-black', 'camp-sugoi-ice-2026', 'Ice Black Coffee', '30ml Saltnic', 85000)
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `reference_value` = VALUES(`reference_value`);

-- ----------------------------------------------------------------------------
-- 4. JOB MARKETPLACE (Job Posts, Categories, Applications, Pickups)
-- ----------------------------------------------------------------------------
INSERT INTO `data_m_job_category` (`category_id`, `category_name`, `is_active`) VALUES
  (1, 'KOL Lifestyle & Vaper', 1),
  (2, 'Produksi Konten Editor', 1)
ON DUPLICATE KEY UPDATE `category_name` = VALUES(`category_name`), `is_active` = VALUES(`is_active`);

INSERT INTO `data_m_job_template` (`template_id`, `template_name`) VALUES
  (1, 'KOL Produk Reels + Checkout'),
  (2, 'Editor Production Blueprint')
ON DUPLICATE KEY UPDATE `template_name` = VALUES(`template_name`);

INSERT INTO `t_job_list` (`job_id`, `company_id`, `pic_id`, `platform_id`, `category_id`, `title`, `description`, `quota`, `visibility`, `job_status`, `deadline_at`, `published_at`) VALUES
  (1001, 1, 2, 1, 1, 'IC 100 LIQUID — 1x IG Reels + Checkout', 'Campaign Vape Liquid IC 100 (#ISEENOLIMIT). Benefit produk Rp110.000 + Fee Rp100.000.', 25, 'public', 'open', '2026-10-22 23:59:59', '2026-10-07 09:00:00'),
  (1002, 1, 2, 1, 1, 'DJIWA ICE LIQUID — 1x IG Reels + Checkout', 'Campaign Liquid Kopi Djiwa Ice (OG Taste with Ice Chill Sensation). Benefit produk Rp85.000 + Fee Rp100.000.', 20, 'public', 'open', '2026-11-30 23:59:59', '2026-10-20 09:00:00'),
  (1003, 1, 2, 2, 2, 'SUGOI ICE LIQUID — Produksi Editor & KOL', 'Open brief untuk kreator & editor produksi konten Sugoi Ice Liquid.', 20, 'public', 'open', '2026-11-30 23:59:59', '2026-10-20 09:00:00')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `job_status` = VALUES(`job_status`), `quota` = VALUES(`quota`);

INSERT INTO `data_job_campaign` (`campaign_id`, `job_id`, `brand_name`) VALUES
  (1001, 1001, 'Vape Liquid IC 100'),
  (1002, 1002, 'Liquid Kopi Djiwa Ice'),
  (1003, 1003, 'Sugoi Ice Liquid')
ON DUPLICATE KEY UPDATE `brand_name` = VALUES(`brand_name`);

INSERT INTO `data_job_batch` (`batch_id`, `campaign_id`, `batch_name`) VALUES
  (1001, 1001, 'Batch 1 — IC 100'),
  (1002, 1002, 'Batch 1 — Djiwa Ice'),
  (1003, 1003, 'Batch 1 — Sugoi Ice')
ON DUPLICATE KEY UPDATE `batch_name` = VALUES(`batch_name`);

INSERT INTO `data_t_job_form_response` (`response_id`, `mapped_user_id`, `tiktok_username`, `followers_tt`, `instagram_username`, `followers_ig`) VALUES
  (1, 101, 'floracelsiaa', 786, 'floraacelss', 2897),
  (2, 102, 'carlespanjoel', 423, 'carles5panjoel', 2511),
  (3, 103, 'miramekars', 538, 'miramekars', 2090),
  (4, 104, 'ndaaabilssn', 1376, 'billsnda', 1744),
  (5, 105, NULL, 0, 'agungms26', 5549),
  (6, 106, 'choc0t1me', 3993, 'andreed7', 5011)
ON DUPLICATE KEY UPDATE `followers_ig` = VALUES(`followers_ig`), `followers_tt` = VALUES(`followers_tt`);

INSERT INTO `data_t_job_pickup` (`pickup_id`, `job_id`, `user_id`, `pickup_status`, `picked_at`) VALUES
  (1, 1001, 101, 'picked', '2026-10-08 10:00:00'),
  (2, 1001, 102, 'picked', '2026-10-08 10:15:00'),
  (3, 1001, 103, 'picked', '2026-10-08 10:30:00'),
  (4, 1002, 104, 'picked', '2026-10-21 10:00:00'),
  (5, 1002, 105, 'picked', '2026-10-21 10:20:00'),
  (6, 1002, 106, 'requested', NULL)
ON DUPLICATE KEY UPDATE `pickup_status` = VALUES(`pickup_status`);

-- ----------------------------------------------------------------------------
-- 5. ASSIGNMENTS, SOCIAL PROFILES & REDACTED PII
-- ----------------------------------------------------------------------------
INSERT INTO `t_cineva_assignment` (
  `assignment_id`, `campaign_id`, `batch_id`, `creator_user_id`, `creator_name`,
  `execution_revision`, `product_id`, `fulfillment`,
  `fee_amount`, `handle_fee_amount`, `marketing_amount`, `product_benefit_amount`,
  `payout_request_id`, `payout_requested_by`, `payout_processing`, `payment_status`,
  `all_data_drive_url`, `data_status`, `kol_tier`, `matrix_row_no`, `internal_notes`
) VALUES
  ('asg-ic100-101', 'camp-ic100-2026', 'batch-ic100-1', 101, 'Flora Dera Celsiana', 1, 'prod-ic100-lemon', 'received', 100000, 40000, 0, 110000, 'PR-IC100-101', 'creator-101', 0, 'paid', 'https://drive.google.com/drive/folders/flora-ic100-redacted', 'COMPLETED', 'Nano', 1, 'Paid 11 Nov 2026 19.05'),
  ('asg-ic100-102', 'camp-ic100-2026', 'batch-ic100-1', 102, 'Carles Panjoel', 1, 'prod-ic100-lemon', 'received', 100000, 40000, 0, 110000, 'PR-IC100-102', 'creator-102', 0, 'paid', 'https://drive.google.com/drive/folders/carles-ic100-redacted', 'COMPLETED', 'Nano', 2, 'Paid 11 Nov 2026'),
  ('asg-ic100-103', 'camp-ic100-2026', 'batch-ic100-1', 103, 'Mira Mekar Sari', 1, 'prod-ic100-straw', 'received', 100000, 40000, 0, 110000, 'PR-IC100-103', 'creator-103', 0, 'requested', 'https://drive.google.com/drive/folders/mira-ic100-redacted', 'COMPLETED', 'Nano', 3, 'Menunggu batch transfer'),
  ('asg-djiwa-104', 'camp-djiwa-ice-2026', 'batch-djiwa-1', 104, 'Adinda Nabila Putri', 1, 'prod-djiwa-black', 'received', 100000, 40000, 0, 85000, 'PR-DJIWA-104', 'creator-104', 0, 'paid', 'https://drive.google.com/drive/folders/adinda-djiwa-redacted', 'COMPLETED', 'Nano', 1, 'Done Payment 05/12/2026'),
  ('asg-djiwa-105', 'camp-djiwa-ice-2026', 'batch-djiwa-1', 105, 'Agung Maulana', 1, 'prod-djiwa-black', 'received', 100000, 40000, 0, 85000, 'PR-DJIWA-105', 'creator-105', 0, 'paid', 'https://drive.google.com/drive/folders/agung-djiwa-redacted', 'COMPLETED', 'Nano', 2, 'Done Payment 05/12/2026'),
  ('asg-djiwa-106', 'camp-djiwa-ice-2026', 'batch-djiwa-1', 106, 'Andre Mauludi', 0, 'prod-djiwa-black', 'ordered', 100000, 40000, 0, 85000, NULL, NULL, 0, 'unpaid', NULL, 'IN_PROGRESS', 'Nano', 3, 'Drafting storyline')
ON DUPLICATE KEY UPDATE
  `fulfillment` = VALUES(`fulfillment`),
  `payment_status` = VALUES(`payment_status`),
  `data_status` = VALUES(`data_status`),
  `fee_amount` = VALUES(`fee_amount`),
  `handle_fee_amount` = VALUES(`handle_fee_amount`);

INSERT INTO `t_cineva_social_profile` (`profile_id`, `assignment_id`, `platform`, `handle`, `followers`, `captured_at`) VALUES
  (1, 'asg-ic100-101', 'Instagram', '@floraacelss', 2897, '2026-10-08'),
  (2, 'asg-ic100-101', 'TikTok', '@floracelsiaa', 786, '2026-10-08'),
  (3, 'asg-ic100-102', 'Instagram', '@carles5panjoel', 2511, '2026-10-08'),
  (4, 'asg-ic100-103', 'Instagram', '@miramekars', 2090, '2026-10-08'),
  (5, 'asg-djiwa-104', 'Instagram', '@billsnda', 1744, '2026-10-21'),
  (6, 'asg-djiwa-105', 'Instagram', '@agungms26', 5549, '2026-10-21'),
  (7, 'asg-djiwa-106', 'Instagram', '@andreed7', 5011, '2026-10-21')
ON DUPLICATE KEY UPDATE `followers` = VALUES(`followers`);

INSERT INTO `t_cineva_creator_pii` (
  `pii_id`, `program_id`, `company_id`, `creator_user_id`,
  `phone_ciphertext`, `shipping_address_ciphertext`, `bank_name`, `bank_account_ciphertext`, `bank_account_last4`, `bank_holder_ciphertext`,
  `nik_hash`, `key_version`, `consent_version`, `consent_captured_at`, `updated_by`
) VALUES
  ('pii-101', 103, 1, 101, NULL, NULL, 'BCA (Redacted)', NULL, '0001', NULL, NULL, 'v1-redacted', 'uu-pdp-v1', '2026-10-08 09:00:00.000', 'seed'),
  ('pii-102', 103, 1, 102, NULL, NULL, 'BRI (Redacted)', NULL, '0002', NULL, NULL, 'v1-redacted', 'uu-pdp-v1', '2026-10-08 09:00:00.000', 'seed'),
  ('pii-104', 103, 1, 104, NULL, NULL, 'Mandiri (Redacted)', NULL, '0004', NULL, NULL, 'v1-redacted', 'uu-pdp-v1', '2026-10-21 09:00:00.000', 'seed')
ON DUPLICATE KEY UPDATE `bank_name` = VALUES(`bank_name`);

-- ----------------------------------------------------------------------------
-- 6. DUAL-MODE DELIVERABLES (Mode KOL Campaign + Mode Produksi Editor)
-- ----------------------------------------------------------------------------
INSERT INTO `t_cineva_deliverable` (
  `deliverable_id`, `assignment_id`, `title`, `platform`, `posting_required`, `deadline`, `output_owner`,
  `editorial_meta_json`, `publish_time`, `content_type`, `content_format`, `content_pillar`, `content_goal`,
  `reference_url`, `brief_link`, `hook_text`, `caption_text`
) VALUES
  (
    'deliv-ic100-101-kol', 'asg-ic100-101', '1x IG Reels — Fresh Lemon (#ISEENOLIMIT)', 'Instagram', 1, '2026-10-22', 'creator',
    JSON_OBJECT('mode', 'kol', 'storyline', 'Updated_Storyline_IC100_Style8.docx', 'sow', '1x Reels + 1x Checkout'),
    '19:00', 'Reels', 'Vertical 9:16', 'Lifestyle & OOTD', 'Awareness',
    'https://www.instagram.com/ic100.liquid', 'https://drive.google.com/brief-ic100',
    'Morning run di taman, recharge mood pakai IC 100 Fresh Lemon!', 'Nikmati sensasi dingin natural tanpa cepat gosong. #ISEENOLIMIT'
  ),
  (
    'deliv-ic100-102-kol', 'asg-ic100-102', '1x IG Reels — The Cart Challenge 30 Detik', 'Instagram', 1, '2026-10-22', 'creator',
    JSON_OBJECT('mode', 'kol', 'storyline', 'Storyline_The_Cart_Challenge_30_Detik.docx'),
    '18:30', 'Reels', 'Vertical 9:16', 'Vaper / Pod', 'Engagement',
    'https://www.instagram.com/ic100.liquid', 'https://drive.google.com/brief-ic100',
    '30 detik test cartridge anti gosong!', 'Rasa Fresh Lemon konsisten sampai tetes terakhir. #ISEENOLIMIT'
  ),
  (
    'deliv-ic100-103-editor', 'asg-ic100-103', 'Produksi Editor — Highlight Strawberry Smooth Berry', 'TikTok', 1, '2026-10-24', 'brand',
    JSON_OBJECT(
      'mode', 'editor',
      'batch', 'Batch 1',
      'format', 'Short-form 30s',
      'hook_cover', 'Strawberry Smooth Berry — Anti Gosong!',
      'copywriting_script', 'Scene 1: Unboxing pod. Scene 2: Close-up puff & text overlay MSRP Rp110.000.',
      'shotlist', '1) Close-up botol 2) Transition OOTD 3) CTA vapestore',
      'note_for_editor', 'Tambahkan SFX pop saat transisi warna merah strawberry',
      'editor_name', 'Raka Editor',
      'dl_revision', '2026-10-21',
      'editor_status', 'ACC',
      'e_link', 'https://drive.google.com/editor-cut-ic100-103'
    ),
    '20:00', 'TikTok Video', 'Vertical 9:16', 'Product Highlight', 'Conversion',
    'https://www.instagram.com/ic100.liquid', 'https://drive.google.com/brief-ic100',
    'Strawberry Smooth Berry — Anti Gosong!', 'Dapatkan IC 100 di vapestore terdekat.'
  ),
  (
    'deliv-djiwa-104-kol', 'asg-djiwa-104', '1x IG Reels — Match Your OOTD with Ice Black Coffee', 'Instagram', 1, '2026-11-30', 'creator',
    JSON_OBJECT('mode', 'kol', 'storyline', 'Match Your OOTD with Ice Black Coffee'),
    '19:00', 'Reels', 'Vertical 9:16', 'OOTD & Coffee', 'Awareness',
    'https://www.instagram.com/lab51liquid', 'https://drive.google.com/brief-djiwa',
    'Match Your OOTD with Ice Black Coffee', 'OG Taste with Ice Chill Sensation dari Kopi Djiwa Ice!'
  ),
  (
    'deliv-djiwa-105-editor', 'asg-djiwa-105', 'Produksi Editor — Djiwa Ice OOTD Cut', 'Instagram', 0, '2026-11-28', 'brand',
    JSON_OBJECT(
      'mode', 'editor',
      'batch', 'Batch 1',
      'format', 'Reels Cutdown 15s',
      'hook_cover', 'Kopi No. 1 di Indonesia versi Pod!',
      'copywriting_script', 'VO singkat 15 detik highlight Ice Black Coffee.',
      'shotlist', '1) Pouring coffee b-roll 2) Pod shot 3) Endcard',
      'note_for_editor', 'Color grade warm coffee tone',
      'editor_name', 'Dimas Editor',
      'dl_revision', '2026-11-25',
      'editor_status', 'In Review',
      'e_link', 'https://drive.google.com/editor-cut-djiwa-105'
    ),
    '17:00', 'Reels', 'Vertical 9:16', 'Brand Asset', 'Retention',
    'https://www.instagram.com/lab51liquid', 'https://drive.google.com/brief-djiwa',
    'Kopi No. 1 di Indonesia versi Pod!', 'Ramah di cartridge pod, awet seharian.'
  )
ON DUPLICATE KEY UPDATE
  `title` = VALUES(`title`),
  `output_owner` = VALUES(`output_owner`),
  `editorial_meta_json` = VALUES(`editorial_meta_json`);

-- Drafts, Reviews, Postings, Insights & Payouts
INSERT INTO `t_cineva_delivery_draft` (`deliverable_id`, `version`, `url`, `note`, `submitted_at`) VALUES
  ('deliv-ic100-101-kol', 1, 'https://drive.google.com/draft-ic100-101-v1', 'Draft v1 Reels Fresh Lemon', '2026-10-15 10:00:00.000'),
  ('deliv-ic100-102-kol', 1, 'https://drive.google.com/draft-ic100-102-v1', 'Draft v1 Cart Challenge', '2026-10-16 11:00:00.000'),
  ('deliv-djiwa-104-kol', 1, 'https://drive.google.com/draft-djiwa-104-v1', 'Draft v1 OOTD Ice Black Coffee', '2026-11-10 09:30:00.000')
ON DUPLICATE KEY UPDATE `url` = VALUES(`url`), `note` = VALUES(`note`);

INSERT INTO `t_cineva_delivery_review` (`review_id`, `deliverable_id`, `draft_version`, `decision`, `note`, `reviewed_at`, `actor`) VALUES
  (1, 'deliv-ic100-101-kol', 1, 'approved', 'ACC — hook kuat dan mention anti cepat gosong jelas.', '2026-10-16 14:00:00.000', 'hq-1'),
  (2, 'deliv-ic100-102-kol', 1, 'approved', 'ACC — siap posting.', '2026-10-17 15:00:00.000', 'hq-1'),
  (3, 'deliv-djiwa-104-kol', 1, 'approved', 'ACC — visual OOTD sesuai brief.', '2026-11-11 10:00:00.000', 'hq-2')
ON DUPLICATE KEY UPDATE `decision` = VALUES(`decision`), `note` = VALUES(`note`);

INSERT INTO `t_cineva_delivery_posting` (`deliverable_id`, `url`, `posted_at`) VALUES
  ('deliv-ic100-101-kol', 'https://www.instagram.com/reel/De9h_u-P1IP/', '2026-10-21'),
  ('deliv-ic100-102-kol', 'https://www.instagram.com/reel/DettTH0S4Qc/', '2026-10-21'),
  ('deliv-djiwa-104-kol', 'https://www.instagram.com/reel/DfrJ4AVyJA-/', '2026-11-20')
ON DUPLICATE KEY UPDATE `url` = VALUES(`url`), `posted_at` = VALUES(`posted_at`);

INSERT INTO `t_cineva_insight_snapshot` (`snapshot_id`, `deliverable_id`, `captured_at`, `likes`, `comments`, `shares`, `saves`, `reposts`, `views`, `reach`, `followers_at_capture`, `er_percent_bps`, `content_note`) VALUES
  ('ins-ic100-101', 'deliv-ic100-101-kol', '2026-10-29', 142, 18, 12, 9, 2, 1229, 1105, 2897, 632, 'Performa stabil, komentar positif soal rasa lemon.'),
  ('ins-ic100-102', 'deliv-ic100-102-kol', '2026-10-29', 165, 21, 14, 11, 3, 1402, 1260, 2511, 852, 'Engagement tinggi di segmen vaper.'),
  ('ins-djiwa-104', 'deliv-djiwa-104-kol', '2026-11-27', 118, 14, 8, 7, 1, 1340, 1190, 1744, 848, 'OOTD + coffee pairing menarik perhatian.')
ON DUPLICATE KEY UPDATE `views` = VALUES(`views`), `likes` = VALUES(`likes`);

INSERT INTO `t_cineva_payout` (`payout_id`, `assignment_id`, `amount`, `paid_at`, `evidence`) VALUES
  ('pay-ic100-101', 'asg-ic100-101', 100000, '2026-11-11', 'Transfer Batch 11 Nov 2026 19.05 (Redacted)'),
  ('pay-ic100-102', 'asg-ic100-102', 100000, '2026-11-11', 'Transfer Batch 11 Nov 2026 (Redacted)'),
  ('pay-djiwa-104', 'asg-djiwa-104', 100000, '2026-12-05', 'Done Payment 05/12/2026 (Redacted)'),
  ('pay-djiwa-105', 'asg-djiwa-105', 100000, '2026-12-05', 'Done Payment 05/12/2026 (Redacted)')
ON DUPLICATE KEY UPDATE `amount` = VALUES(`amount`), `paid_at` = VALUES(`paid_at`);

-- ----------------------------------------------------------------------------
-- 7. LEGACY / BRIDGE TALENT ASSIGNMENT & TICKET EAV SAMPLE
-- ----------------------------------------------------------------------------
INSERT INTO `data_job_talent_assignment` (`assignment_id`, `campaign_id`, `user_id`, `platform_target`, `ticket_id`, `status_visit`, `created_by`) VALUES
  (1, 1001, 101, 'Instagram', 'TCK-IC100-101', 'completed', 1),
  (2, 1001, 102, 'Instagram', 'TCK-IC100-102', 'completed', 1),
  (3, 1002, 104, 'Instagram', 'TCK-DJIWA-104', 'completed', 1)
ON DUPLICATE KEY UPDATE `status_visit` = VALUES(`status_visit`);

INSERT INTO `t_ticket` (`ticket_id`, `tenant_id`, `company_id`, `created_by`, `service_id`, `service_name`, `title`, `status`, `ref_entity_type`, `ref_entity_id`, `engine_source`) VALUES
  ('TCK-IC100-101', 7, 1, 101, 1, 'KOL Campaign', 'IC 100 LIQUID — Flora Dera Celsiana', 'completed', 'cineva_assignment', 'asg-ic100-101', 'cineva_matrix_seed'),
  ('TCK-DJIWA-104', 7, 1, 104, 1, 'KOL Campaign', 'DJIWA ICE LIQUID — Adinda Nabila Putri', 'completed', 'cineva_assignment', 'asg-djiwa-104', 'cineva_matrix_seed')
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);

INSERT IGNORE INTO `t_ticket_detail` (`detail_id`, `ticket_id`, `tenant_id`, `company_id`, `cstm_col`, `lbl_col`, `value`, `field_type`) VALUES
  (1, 'TCK-IC100-101', 7, 1, 'cstm_campaign', 'Campaign', 'IC 100 LIQUID', 'text'),
  (2, 'TCK-IC100-101', 7, 1, 'cstm_product', 'Product Variant', 'Fresh Lemon', 'text'),
  (3, 'TCK-DJIWA-104', 7, 1, 'cstm_campaign', 'Campaign', 'DJIWA ICE LIQUID', 'text');
