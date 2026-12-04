# Usulan Skema Additive: Budget Campaign & Sanksi Telat (E1/E2)

**Tanggal:** 2 Desember 2026  
**Status:** USULAN untuk persetujuan pemilik skema (BUKAN DDL otoritatif; belum diterapkan ke database produksi maupun trial).

## 1. Tujuan
Menutup blokir skema untuk dua item P1 pada [Handover Cineva KOL](handover_cineva_kol_2026_12_02.md):
- **Item 1 (Sanksi telat 2–10% fee + penggantian produk):** mencatat potongan keterlambatan per assignment/deliverable agar pencairan (`t_cineva_payout`) menghitung net fee secara transparan.
- **Item 3 (Budget campaign di backend):** menyimpan plafon keras, target jumlah talent, mode penanganan (`handling_percent` atau `admin_fee_per_talent`), serta penanda biaya marketing/produk pada `t_cineva_campaign`.

## 2. Entitas & Kolom Usulan (Additive, Backward-Compatible)

> Semua kolom bersifat nullable atau memiliki default aman agar data/query existing tetap berjalan tanpa regresi. Penulisan wajib dilakukan dalam transaksi (`commit`/`rollback`).

### A. Penambahan pada `t_cineva_campaign` (Budget — Item 3)
| Kolom usulan | Tipe usulan | Keterangan |
|---|---|---|
| `budget_cap_idr` | `BIGINT UNSIGNED NULL` | Plafon keras total budget (IDR bulat). `NULL` = belum diatur. |
| `budget_target_talents` | `INT UNSIGNED NULL` | Target jumlah talent (1..1000). |
| `budget_planned_per_talent_idr` | `BIGINT UNSIGNED NULL` | Alokasi awal per talent (IDR bulat). |
| `budget_handling_mode` | `ENUM('percent','per_talent') NULL` | Salah satu metode penanganan (sesuai `budgetModel.ts`). |
| `budget_handling_percent` | `DECIMAL(5,2) NULL` | Persentase penanganan (mis. 25–30%) bila mode `percent`. |
| `budget_admin_fee_per_talent_idr` | `BIGINT UNSIGNED NULL` | Biaya admin per KOL (mis. Rp30–40 rb) bila mode `per_talent`. |
| `budget_include_marketing` | `TINYINT(1) NOT NULL DEFAULT 0` | Flag alokasi marketing terpisah. |
| `budget_product_mode` | `ENUM('reimburse_outside','no_reimburse','brand_shipped') NULL` | Menyiapkan 3 opsi pembelian produk (Item 5). |

**Guard/Constraint usulan:**
- Plafon hanya boleh naik lewat catatan amandemen (`t_cineva_budget_amendment` atau audit event) yang disetujui owner dengan alasan wajib.
- Proyeksi Creator (`p.product === 'creator'`) wajib tetap membuang seluruh kolom `budget_*`.

### B. Tabel Additive `t_cineva_late_penalty` (Sanksi Telat — Item 1)
| Kolom usulan | Tipe usulan | Keterangan |
|---|---|---|
| `penalty_id` | `BIGINT UNSIGNED AUTO_INCREMENT PK` | Identitas potongan. |
| `assignment_id` | `VARCHAR(64) NOT NULL` | FK ke `t_cineva_assignment(assignment_id)` (`RESTRICT`). |
| `deliverable_id` | `VARCHAR(64) NULL` | FK opsional ke `t_cineva_deliverable(deliverable_id)`. |
| `late_request_id` | `INT NULL` | FK opsional ke `t_cineva_late_submission(request_id)`. |
| `agreed_fee_idr` | `BIGINT UNSIGNED NOT NULL` | Snapshot fee saat sanksi diputuskan. |
| `penalty_percent` | `TINYINT UNSIGNED NOT NULL` | Wajib `CHECK (penalty_percent BETWEEN 2 AND 10)`. |
| `fee_penalty_idr` | `BIGINT UNSIGNED NOT NULL` | Hasil `ROUND(agreed_fee_idr * penalty_percent / 100)`. |
| `product_replacement_idr` | `BIGINT UNSIGNED NOT NULL DEFAULT 0` | Penggantian produk bila brand mengirim barang. |
| `total_deduction_idr` | `BIGINT UNSIGNED NOT NULL` | `fee_penalty_idr + product_replacement_idr`. |
| `reason` | `VARCHAR(1000) NOT NULL` | Alasan sanksi oleh PIC. |
| `decided_by` | `VARCHAR(64) NOT NULL` | User ID PIC/owner yang memutuskan. |
| `created_at` | `TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)` | Waktu pencatatan (append-only). |

**Relasi dengan Payout (`service.mjs`):**
- `netFee = MAX(0, assignment.feeAmount - SUM(total_deduction_idr))`
- `remaining = netFee - SUM(payouts.amount)`
- Logika kalkulasi dan validasi sudah siap dan teruji di `1.Frontend/HOTS/src/features/cineva-campaigns/latePenalty.ts`.

## 3. Prasyarat Sebelum Eksekusi SQL
1. Persetujuan pemilik skema untuk E1 & E2 dan verifikasi terhadap skema fisik MySQL 8.0.20 target.
2. Uji migrasi + rollback di clone staging sebelum cutover.
