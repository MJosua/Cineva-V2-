# Usulan Skema Additive: Matrix Campaign 2026 & Isolasi PII Creator

**Tanggal:** 7 Desember 2026  
**Status:** **USULAN untuk persetujuan pemilik skema (BUKAN DDL otoritatif; belum diterapkan ke database produksi, staging, maupun trial).**  
**Referensi terkait:** [Usulan DDL Budget & Sanksi Telat (2 Des 2026)](usulan_ddl_budget_sanksi_2026_12_02.md), [Uji Coba Skema `t_cineva_*` (2-3 Nov 2026)](cineva_ddl_trial_2026_11_02.md).

---

## 1. Tujuan & Batas Keamanan

Dokumen ini mendefinisikan usulan penambahan kolom dan tabel **additive & backward-compatible** untuk menyelaraskan database `t_cineva_*` dengan workbook operasional **MATRIX CAMPAIGN DATA 2026** (Deal Awal vs Final Realisasi, pembagian Handle Fee 60/40, Progress Konten, Assessment ER, dan Payment) sambil menutup **Risiko R5 (UU PDP — Pelindungan Data Pribadi)** atas data pribadi KOL.

> [!IMPORTANT]
> - Seluruh kolom pada tabel existing bersifat `NULL` atau memiliki nilai default aman sehingga query dan endpoint existing tetap berjalan tanpa regresi.
> - Endpoint backend `POST /campaigns/import-matrix` dan `GET /reports/worksheet/:type` saat ini **tidak** mengasumsikan kolom-kolom di bawah sudah ada di database fisik.
> - Setiap penulisan DB wajib menggunakan transaksi atomik (`beginTransaction` / `commit` / `rollback`) dan paginasi/batch maksimal 100 baris.

---

## 2. Kolom Additive pada Tabel Existing

### A. `t_cineva_campaign` (Header Matrix 2026 & Budget Deal Awal vs Final)

| Kolom usulan | Tipe usulan | Keterangan |
|---|---|---|
| `matrix_period` | `VARCHAR(32) NULL` | Periode/bulan campaign pada rekap tahunan (mis. `2026-01`, `2026-Q1`). |
| `matrix_pic_name` | `VARCHAR(100) NULL` | Nama PIC internal HQ yang menangani campaign. |
| `budget_target_talents` | `INT UNSIGNED NULL` | Target jumlah talent Deal Awal (`1..1000`). |
| `budget_final_talents` | `INT UNSIGNED NULL` | Jumlah talent Final Realisasi (`0..1000`). |
| `fee_per_talent_idr` | `BIGINT UNSIGNED NULL` | Fee rata-rata per talent (IDR bulat non-negatif). |
| `handle_fee_per_talent_idr` | `BIGINT UNSIGNED NULL` | Handle/admin fee per talent (mis. `40000` IDR), eksklusif dengan `budget_handling_percent`. |
| `product_receivable_idr` | `BIGINT UNSIGNED NOT NULL DEFAULT 0` | Piutang/penggantian produk pada Final Realisasi (IDR bulat). |
| `cineva_share_percent` | `TINYINT UNSIGNED NOT NULL DEFAULT 60` | Persentase share Cineva atas final handle fee (`CHECK (cineva_share_percent BETWEEN 0 AND 100)`). |
| `matrix_source_ref` | `VARCHAR(255) NULL` | Referensi sheet/workbook asal saat impor Matrix. |

**Guard proyeksi:** Seluruh kolom `budget_*`, `handle_fee_*`, `product_receivable_idr`, dan `cineva_share_percent` wajib **disembunyikan** dari proyeksi Creator (`p.product === 'creator'`) dan Brand (`p.product === 'brand'`).

---

### B. `t_cineva_assignment` (Detail KOL Matrix & Status Pembayaran)

| Kolom usulan | Tipe usulan | Keterangan |
|---|---|---|
| `kol_tier` | `VARCHAR(32) NULL` | Grade/tier akun KOL (`Premium`, `A`, `B`, `C`, `Nano`, `Micro`). |
| `handle_fee_amount` | `BIGINT UNSIGNED NOT NULL DEFAULT 0` | Porsi handle fee per assignment (IDR bulat, khusus HQ). |
| `payment_status` | `ENUM('unpaid','requested','partial','paid','cancelled') NOT NULL DEFAULT 'unpaid'` | Ringkasan status pembayaran untuk percepatan laporan worksheet `payment`. |
| `matrix_row_no` | `INT UNSIGNED NULL` | Nomor urut baris pada sheet Matrix asal untuk rekonsiliasi idempoten. |
| `internal_notes` | `VARCHAR(1000) NULL` | Catatan operasional PIC (khusus HQ, tidak diekspos ke Creator/Brand). |

---

### C. `t_cineva_deliverable` (Metadata Editorial & Content Planner)

| Kolom usulan | Tipe usulan | Keterangan |
|---|---|---|
| `publish_time` | `VARCHAR(10) NULL` | Rencana jam tayang (mis. `19:00`). |
| `content_type` | `VARCHAR(80) NULL` | Tipe konten (`Edukasi`, `Inspirasi`, `Promosi`, `Hiburan`, `Berita`, `Interaksi`). |
| `content_format` | `VARCHAR(80) NULL` | Format (`Carousel`, `Story`, `Single Image`, `Video Panjang`, `Teks / Thread`, `Reels / Shorts`). |
| `content_pillar` | `VARCHAR(80) NULL` | Pilar konten (`Product Knowledge`, `Behind The Scene`, `Tips & Trik`, `Quiz / Giveaway`, `Testimoni`). |
| `content_goal` | `VARCHAR(80) NULL` | Tujuan konten (`Awareness`, `Engagement`, `Leads`, `Traffic`, `Conversion`). |
| `reference_url` | `VARCHAR(2048) NULL` | URL referensi konten (`http://` atau `https://`). |
| `brief_link` | `VARCHAR(2048) NULL` | URL dokumen brief konten (`http://` atau `https://`). |
| `hook_text` | `VARCHAR(500) NULL` | Hook pembuka konten. |
| `caption_text` | `TEXT NULL` | Caption terencana/final. |

---

### D. `t_cineva_insight_snapshot` (Metrik Reach & Engagement Rate)

| Kolom usulan | Tipe usulan | Keterangan |
|---|---|---|
| `reach` | `BIGINT UNSIGNED NULL` | Jumlah jangkauan akun unik (`reach`) bila tersedia dari insight platform. |
| `followers_at_capture` | `BIGINT UNSIGNED NULL` | Snapshot jumlah followers saat insight diambil sebagai penyebut ER. |
| `er_percent_bps` | `INT UNSIGNED NULL` | Engagement Rate dalam basis points (`244` = `2.44%`) agar presisi integer tanpa floating-point drift. |

---

## 3. Tabel Terproteksi PII: `t_cineva_creator_pii` (UU PDP / Risiko R5)

Data pribadi sensitif KOL (nomor telepon/WhatsApp, alamat pengiriman produk, nomor rekening bank, nama pemilik rekening, NIK) **dilarang keras** disimpan pada `t_cineva_assignment`, log aplikasi, payload `import-matrix`, maupun hasil ekspor worksheet umum.

| Kolom usulan | Tipe usulan | Keterangan |
|---|---|---|
| `pii_id` | `CHAR(36) PK` | UUID record PII. |
| `program_id` | `INT UNSIGNED NOT NULL` | Scope program/tenant. |
| `company_id` | `INT UNSIGNED NOT NULL` | Scope perusahaan (isolasi multi-company). |
| `creator_user_id` | `BIGINT UNSIGNED NOT NULL` | Referensi user Creator (unik per `(program_id, company_id, creator_user_id)`). |
| `phone_ciphertext` | `VARBINARY(512) NULL` | Nomor telepon/WA terenkripsi (AES-256-GCM application-level). |
| `shipping_address_ciphertext` | `VARBINARY(2048) NULL` | Alamat pengiriman produk terenkripsi. |
| `bank_name` | `VARCHAR(100) NULL` | Nama bank (non-sensitif untuk tampilan ringkas). |
| `bank_account_ciphertext` | `VARBINARY(512) NULL` | Nomor rekening terenkripsi. |
| `bank_account_last4` | `CHAR(4) NULL` | 4 digit terakhir rekening untuk verifikasi UI tanpa dekripsi penuh. |
| `bank_holder_ciphertext` | `VARBINARY(512) NULL` | Nama pemilik rekening terenkripsi. |
| `nik_hash` | `CHAR(64) NULL` | Hash SHA-256 + pepper (tidak pernah menyimpan NIK plaintext). |
| `key_version` | `VARCHAR(32) NOT NULL` | Versi kunci enkripsi KMS/env untuk rotasi kunci. |
| `consent_version` | `VARCHAR(32) NOT NULL` | Versi persetujuan pemrosesan data pribadi (UU PDP). |
| `consent_captured_at` | `TIMESTAMP(3) NOT NULL` | Waktu persetujuan eksplisit oleh Creator. |
| `retention_until` | `DATE NULL` | Batas retensi data; setelah lewat wajib dianonimkan/dihapus. |
| `updated_by` | `VARCHAR(64) NOT NULL` | User ID pelaku perubahan terakhir. |
| `updated_at` | `TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)` | Waktu pembaruan terakhir. |

### Kontrol Akses & Kepatuhan UU PDP (Risiko R5)
1. **Isolasi Role:** Hanya role `hq` dengan permission eksplisit `finance_pii:read` / `fulfillment_pii:read` yang boleh membaca dekripsi; Creator hanya boleh melihat/memperbarui miliknya sendiri; **Brand ditolak 403** secara absolut.
2. **Audit Trail Wajib:** Setiap operasi baca dekripsi (`SELECT` dengan dekripsi) dan ubah wajib menulis log audit append-only (`actor_user_id`, `purpose`, `pii_id`, `accessed_at`) tanpa pernah mencatat plaintext PII ke log/SSE/console.
3. **Ekspor Aman:** Endpoint `GET /reports/worksheet/:type` tidak melakukan `JOIN` ke `t_cineva_creator_pii`; parser `parseMatrixImportPayload` secara otomatis membuang field PII (`phone`, `whatsapp`, `address`, `no_rekening`, `nik`, dll.) dan melaporkan `piiStrippedCount`.

---

## 4. Prasyarat Sebelum Eksekusi SQL

1. Persetujuan tertulis pemilik skema terhadap seluruh kolom additive dan desain isolasi `t_cineva_creator_pii`.
2. Verifikasi kompatibilitas terhadap skema fisik MySQL 8.0.20 target (`3.Knowledge/schema/`).
3. Verifikasi kunci enkripsi & prosedur rotasi (`key_version`) sebelum tabel `t_cineva_creator_pii` diaktifkan.
4. Uji migrasi dan skrip rollback di clone staging sebelum cutover produksi.
