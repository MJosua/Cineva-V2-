# USULAN DDL TERKONSOLIDASI untuk Persetujuan Pemilik Skema (BUKAN DDL Otoritatif)

**Tanggal:** 7 Desember 2026  
**Status:** **USULAN DDL TERKONSOLIDASI untuk Persetujuan Pemilik Skema (BUKAN DDL Otoritatif; belum diterapkan ke database produksi `hots` maupun staging).**  
**Basis Referensi Fisik:**
- `D:/Kantor/3.Knowledge/schema/hots.json` (snapshot fisik HOTS Kantor 2026-12-04, read-only)
- [Usulan DDL Budget & Sanksi Telat (2 Des 2026)](usulan_ddl_budget_sanksi_2026_12_02.md)
- [Usulan DDL Matrix Campaign 2026 & Isolasi PII Creator (7 Des 2026)](usulan_ddl_matrix_2026_12_07.md)
- [Skrip Uji Coba Trial `02_cineva_tables.sql`](../scripts/cineva_db_trial_2026_11_02/02_cineva_tables.sql)
- Skrip DDL trial terkonsolidasi: [`03_matrix_and_saas_sync.sql`](../scripts/cineva_db_trial_2026_11_02/03_matrix_and_saas_sync.sql)

> [!IMPORTANT]
> - Seluruh perubahan pada tabel existing bersifat **additive & backward-compatible** (`NULL` atau `DEFAULT` aman).
> - Setiap penulisan DB di aplikasi wajib memakai transaksi atomik (`beginTransaction` / `commit` / `rollback`) dan paginasi `LIMIT ? OFFSET ?` (maksimal 100 baris).
> - Tipe FK ke `m_company(company_id)`, `m_company_program_list(program_id)`, dan `user(user_id)` mengikuti skema fisik `hots.json` (`int NOT NULL`), sedangkan FK ke `t_cineva_*` mengikuti `02_cineva_tables.sql` (`varchar(36)` / `bigint unsigned`).

---

## A. Budget & Sanksi Telat (E1/E2)

### A.1. Penambahan Kolom `t_cineva_campaign` (Budget)

| Kolom | Tipe MySQL 8 | Keterangan |
|---|---|---|
| `budget_cap_idr` | `bigint unsigned DEFAULT NULL` | Plafon keras total budget (IDR bulat). |
| `budget_target_talents` | `int unsigned DEFAULT NULL` | Target jumlah talent Deal Awal (`1..1000`). |
| `budget_planned_per_talent_idr` | `bigint unsigned DEFAULT NULL` | Alokasi awal per talent (IDR bulat). |
| `budget_handling_mode` | `enum('percent','per_talent') DEFAULT NULL` | Metode penanganan (`percent` atau `per_talent`). |
| `budget_handling_percent` | `decimal(5,2) DEFAULT NULL` | Persentase penanganan bila mode `percent`. |
| `budget_admin_fee_per_talent_idr` | `bigint unsigned DEFAULT NULL` | Biaya admin per KOL bila mode `per_talent`. |
| `budget_include_marketing` | `tinyint(1) NOT NULL DEFAULT 0` | Flag alokasi marketing terpisah. |
| `budget_product_mode` | `enum('reimburse_outside','no_reimburse','brand_shipped') DEFAULT NULL` | Opsi pembelian/pengiriman produk. |

**Guard Proyeksi:** Seluruh kolom `budget_*` wajib disembunyikan dari proyeksi `creator` dan `brand`.

### A.2. Tabel Baru `t_cineva_late_penalty`

| Kolom | Tipe MySQL 8 | Keterangan |
|---|---|---|
| `penalty_id` | `bigint unsigned NOT NULL AUTO_INCREMENT` | Primary Key. |
| `assignment_id` | `varchar(36) NOT NULL` | FK ke `t_cineva_assignment(assignment_id)` (`ON DELETE RESTRICT`). |
| `deliverable_id` | `varchar(36) DEFAULT NULL` | FK opsional ke `t_cineva_deliverable(deliverable_id)`. |
| `late_request_id` | `bigint unsigned DEFAULT NULL` | FK opsional ke `t_cineva_late_submission(request_id)`. |
| `agreed_fee_idr` | `bigint unsigned NOT NULL` | Snapshot fee saat sanksi diputuskan. |
| `penalty_percent` | `tinyint unsigned NOT NULL` | `CHECK (penalty_percent BETWEEN 2 AND 10)`. |
| `fee_penalty_idr` | `bigint unsigned NOT NULL` | Hasil `ROUND(agreed_fee_idr * penalty_percent / 100)`. |
| `product_replacement_idr` | `bigint unsigned NOT NULL DEFAULT 0` | Penggantian produk bila brand mengirim barang. |
| `total_deduction_idr` | `bigint unsigned NOT NULL` | `fee_penalty_idr + product_replacement_idr`. |
| `reason` | `varchar(1000) NOT NULL` | Alasan sanksi oleh PIC. |
| `decided_by` | `varchar(64) NOT NULL` | User ID PIC/owner yang memutuskan. |
| `created_at` | `timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)` | Waktu pencatatan (append-only). |

---

## B. Matrix Campaign 2026 & Isolasi PII (UU PDP / Risiko R5)

### B.1. Kolom Additive `t_cineva_campaign`

| Kolom | Tipe MySQL 8 | Keterangan |
|---|---|---|
| `brand_instagram` | `varchar(100) DEFAULT NULL` | Handle Instagram brand. |
| `brief_url` | `varchar(2048) DEFAULT NULL` | Tautan dokumen brief campaign. |
| `drive_folder_url` | `varchar(2048) DEFAULT NULL` | Tautan folder Google Drive aset campaign. |
| `assessment_url` | `varchar(2048) DEFAULT NULL` | Tautan dokumen/sheet assessment akun KOL. |
| `keep_months` | `smallint unsigned DEFAULT NULL` | Masa retensi/keep materi campaign (bulan). |
| `target_regions_json` | `json DEFAULT NULL` | Daftar region/kota target dalam JSON array. |
| `budget_final_talent_count` | `int unsigned DEFAULT NULL` | Jumlah talent Final Realisasi (`0..1000`). |
| `budget_product_receivable_idr` | `bigint unsigned NOT NULL DEFAULT 0` | Piutang/penggantian produk pada Final Realisasi (IDR). |
| `budget_cineva_share_percent` | `tinyint unsigned NOT NULL DEFAULT 60` | Persentase share Cineva atas final handle fee (`CHECK (0..100)`). |
| `matrix_period` | `varchar(32) DEFAULT NULL` | Periode/bulan campaign pada rekap tahunan. |
| `matrix_pic_name` | `varchar(100) DEFAULT NULL` | Nama PIC internal HQ. |
| `fee_per_talent_idr` | `bigint unsigned DEFAULT NULL` | Fee rata-rata per talent (IDR bulat). |
| `handle_fee_per_talent_idr` | `bigint unsigned DEFAULT NULL` | Handle/admin fee per talent (IDR bulat). |
| `matrix_source_ref` | `varchar(255) DEFAULT NULL` | Referensi sheet/workbook asal saat impor Matrix. |

### B.2. Kolom Additive `t_cineva_assignment`

| Kolom | Tipe MySQL 8 | Keterangan |
|---|---|---|
| `all_data_drive_url` | `varchar(2048) DEFAULT NULL` | Tautan folder Drive seluruh data konten/raw KOL. |
| `data_status` | `varchar(64) DEFAULT NULL` | Status kelengkapan data KOL pada worksheet Matrix. |
| `kol_tier` | `varchar(32) DEFAULT NULL` | Grade/tier akun KOL (`Premium`, `A`, `B`, `C`, `Nano`, `Micro`). |
| `handle_fee_amount` | `bigint unsigned NOT NULL DEFAULT 0` | Porsi handle fee per assignment (khusus HQ). |
| `payment_status` | `enum('unpaid','requested','partial','paid','cancelled') NOT NULL DEFAULT 'unpaid'` | Ringkasan status pembayaran. |
| `matrix_row_no` | `int unsigned DEFAULT NULL` | Nomor urut baris pada sheet Matrix asal. |
| `internal_notes` | `varchar(1000) DEFAULT NULL` | Catatan operasional PIC (khusus HQ). |

### B.3. Kolom Additive `t_cineva_deliverable`

| Kolom | Tipe MySQL 8 | Keterangan |
|---|---|---|
| `editorial_meta_json` | `json DEFAULT NULL` | Metadata editorial terstruktur (platform/planner extras). |
| `publish_time` | `varchar(10) DEFAULT NULL` | Rencana jam tayang (mis. `19:00`). |
| `content_type` | `varchar(80) DEFAULT NULL` | Tipe konten. |
| `content_format` | `varchar(80) DEFAULT NULL` | Format konten (`Carousel`, `Reels / Shorts`, dll.). |
| `content_pillar` | `varchar(80) DEFAULT NULL` | Pilar konten. |
| `content_goal` | `varchar(80) DEFAULT NULL` | Tujuan konten. |
| `reference_url` | `varchar(2048) DEFAULT NULL` | URL referensi konten. |
| `brief_link` | `varchar(2048) DEFAULT NULL` | URL dokumen brief konten. |
| `hook_text` | `varchar(500) DEFAULT NULL` | Hook pembuka konten. |
| `caption_text` | `text DEFAULT NULL` | Caption terencana/final. |

### B.4. Kolom Additive `t_cineva_insight_snapshot`

| Kolom | Tipe MySQL 8 | Keterangan |
|---|---|---|
| `content_note` | `text DEFAULT NULL` | Catatan evaluasi konten/insight oleh PIC/analyst. |
| `reach` | `bigint unsigned DEFAULT NULL` | Jumlah jangkauan akun unik (`reach`). |
| `followers_at_capture` | `bigint unsigned DEFAULT NULL` | Snapshot followers saat insight diambil. |
| `er_percent_bps` | `int unsigned DEFAULT NULL` | Engagement Rate dalam basis points (`244` = `2.44%`). |

### B.5. Tabel Terproteksi PII: `t_cineva_creator_pii` (UU PDP)

- `pii_id char(36) NOT NULL` (PK)
- `program_id int NOT NULL`, `company_id int NOT NULL`, `creator_user_id int NOT NULL` (FK ke `m_company_program_list`, `m_company`, `user`, `UNIQUE KEY uq_cineva_creator_pii_scope (program_id, company_id, creator_user_id)`)
- Kolom terenkripsi AES-256-GCM (`phone_ciphertext varbinary(512)`, `shipping_address_ciphertext varbinary(2048)`, `bank_name varchar(100)`, `bank_account_ciphertext varbinary(512)`, `bank_account_last4 char(4)`, `bank_holder_ciphertext varbinary(512)`, `nik_hash char(64)`)
- Metadata kepatuhan (`key_version varchar(32) NOT NULL`, `consent_version varchar(32) NOT NULL`, `consent_captured_at timestamp(3) NOT NULL`, `retention_until date DEFAULT NULL`, `updated_by varchar(64) NOT NULL`, `updated_at timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)`)

---

## C. Adopsi Tabel SaaS / Integrasi / Mention / Snapshot dari HOTS Kantor (`hots.json` 2026-12-04)

Kolom dan indeks di bawah disalin persis dari `D:/Kantor/3.Knowledge/schema/hots.json` (InnoDB, `utf8mb4_unicode_ci`):

1. **`user_t_integration_key`**
   - Kolom: `key_id bigint NOT NULL AUTO_INCREMENT` (PK), `user_id int NOT NULL`, `key_prefix char(12) NOT NULL`, `key_sha256 char(64) NOT NULL`, `label varchar(80) NOT NULL`, `scope varchar(10) NOT NULL`, `expires_at datetime NOT NULL`, `last_used_at datetime DEFAULT NULL`, `revoked_at datetime DEFAULT NULL`, `revoked_by int DEFAULT NULL`, `created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Indeks: `UNIQUE KEY uq_integration_key_sha256 (key_sha256)`, `KEY idx_integration_key_user (user_id, revoked_at, expires_at)`
   - Relasi fisik Kantor: `user_id` -> `hots.user.user_id`.

2. **`t_ticket_comment_mention`**
   - Kolom: `mention_id bigint NOT NULL AUTO_INCREMENT` (PK), `comment_id bigint NOT NULL`, `ticket_id varchar(50) NOT NULL`, `mentioned_user_id int NOT NULL`, `created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Indeks: `UNIQUE KEY uq_comment_mention (comment_id, mentioned_user_id)`, `KEY idx_mention_user (mentioned_user_id, created_at)`, `KEY idx_mention_ticket (ticket_id)`
   - Relasi fisik Kantor: `mentioned_user_id` -> `hots.user.user_id`.

3. **`form_m_schema_snapshot`**
   - Kolom: `schema_id bigint unsigned NOT NULL AUTO_INCREMENT` (PK), `form_id bigint unsigned NOT NULL`, `schema_hash char(64) NOT NULL`, `schema_json json NOT NULL`, `created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Indeks: `UNIQUE KEY uq_form_schema_hash (form_id, schema_hash)`, `UNIQUE KEY uq_form_schema_owner (form_id, schema_id)`
   - Relasi fisik Kantor: `form_id` -> `hots.form_m_definition.form_id` (FK ditambahkan saat tabel `form_m_definition` tersedia di skema target).

4. **`t_tenant_company_grant`**
   - Kolom: `grant_id bigint unsigned NOT NULL AUTO_INCREMENT` (PK), `user_id int NOT NULL`, `program_id int NOT NULL`, `root_company_id int NOT NULL`, `include_descendants tinyint(1) NOT NULL`, `role_key varchar(80) NOT NULL`, `permissions json NOT NULL`, `is_active tinyint(1) NOT NULL`, `version bigint unsigned NOT NULL`, `created_at timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)`
   - Indeks: `UNIQUE KEY uq_tenant_company_grant (user_id, program_id, root_company_id)`, `KEY idx_tenant_grant_program (program_id)`, `KEY idx_tenant_grant_root (root_company_id)`
   - Relasi fisik Kantor: FK ke `user(user_id)`, `m_company_program_list(program_id)`, `m_company(company_id)`.

5. **`t_tenant_runtime_store`**
   - Kolom: `app_key varchar(80) NOT NULL`, `store_kind varchar(20) NOT NULL`, `key_hash char(64) NOT NULL`, `payload json NOT NULL`, `expires_at bigint unsigned NOT NULL`, `is_active tinyint(1) NOT NULL`, `created_at timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)`, `updated_at timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)`
   - PK komposit: `PRIMARY KEY (app_key, store_kind, key_hash)`
   - Indeks: `KEY idx_tenant_store_expiry (is_active, expires_at)`

6. **`sys_m_cron_job`**
   - Kolom: `job_id int NOT NULL AUTO_INCREMENT` (PK), `job_key varchar(50) NOT NULL`, `job_name varchar(100) NOT NULL`, `handler_name varchar(100) NOT NULL`, `description varchar(255) DEFAULT NULL`, `cron_expression varchar(50) NOT NULL`, `is_active tinyint(1) NOT NULL`, `params_json json DEFAULT NULL`, `last_run_at datetime DEFAULT NULL`, `last_duration_ms int DEFAULT NULL`, `last_status enum('SUCCESS','FAILED','RUNNING') DEFAULT NULL`, `last_error text DEFAULT NULL`, `created_by int DEFAULT NULL`, `updated_by int DEFAULT NULL`, `created_at datetime DEFAULT CURRENT_TIMESTAMP`, `updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`
   - Indeks: `UNIQUE KEY job_key (job_key)`, `KEY idx_cron_active (is_active)`, `KEY idx_cron_handler (handler_name)`

---

## D. Rollback SQL (Hanya untuk Lingkungan Staging/Trial Setelah Persetujuan)

```sql
-- 1. Drop tabel baru (urutan anak -> induk)
DROP TABLE IF EXISTS `t_cineva_late_penalty`;
DROP TABLE IF EXISTS `t_cineva_creator_pii`;
DROP TABLE IF EXISTS `t_ticket_comment_mention`;
DROP TABLE IF EXISTS `user_t_integration_key`;
DROP TABLE IF EXISTS `form_m_schema_snapshot`;
DROP TABLE IF EXISTS `t_tenant_company_grant`;
DROP TABLE IF EXISTS `t_tenant_runtime_store`;
DROP TABLE IF EXISTS `sys_m_cron_job`;

-- 2. Drop kolom additive pada tabel existing
ALTER TABLE `t_cineva_insight_snapshot`
  DROP COLUMN `er_percent_bps`,
  DROP COLUMN `followers_at_capture`,
  DROP COLUMN `reach`,
  DROP COLUMN `content_note`;

ALTER TABLE `t_cineva_deliverable`
  DROP COLUMN `caption_text`,
  DROP COLUMN `hook_text`,
  DROP COLUMN `brief_link`,
  DROP COLUMN `reference_url`,
  DROP COLUMN `content_goal`,
  DROP COLUMN `content_pillar`,
  DROP COLUMN `content_format`,
  DROP COLUMN `content_type`,
  DROP COLUMN `publish_time`,
  DROP COLUMN `editorial_meta_json`;

ALTER TABLE `t_cineva_assignment`
  DROP COLUMN `internal_notes`,
  DROP COLUMN `matrix_row_no`,
  DROP COLUMN `payment_status`,
  DROP COLUMN `handle_fee_amount`,
  DROP COLUMN `kol_tier`,
  DROP COLUMN `data_status`,
  DROP COLUMN `all_data_drive_url`;

ALTER TABLE `t_cineva_campaign`
  DROP CHECK `chk_cineva_campaign_share_percent`,
  DROP COLUMN `matrix_source_ref`,
  DROP COLUMN `handle_fee_per_talent_idr`,
  DROP COLUMN `fee_per_talent_idr`,
  DROP COLUMN `matrix_pic_name`,
  DROP COLUMN `matrix_period`,
  DROP COLUMN `budget_cineva_share_percent`,
  DROP COLUMN `budget_product_receivable_idr`,
  DROP COLUMN `budget_final_talent_count`,
  DROP COLUMN `target_regions_json`,
  DROP COLUMN `keep_months`,
  DROP COLUMN `assessment_url`,
  DROP COLUMN `drive_folder_url`,
  DROP COLUMN `brief_url`,
  DROP COLUMN `brand_instagram`,
  DROP COLUMN `budget_product_mode`,
  DROP COLUMN `budget_include_marketing`,
  DROP COLUMN `budget_admin_fee_per_talent_idr`,
  DROP COLUMN `budget_handling_percent`,
  DROP COLUMN `budget_handling_mode`,
  DROP COLUMN `budget_planned_per_talent_idr`,
  DROP COLUMN `budget_target_talents`,
  DROP COLUMN `budget_cap_idr`;
```
