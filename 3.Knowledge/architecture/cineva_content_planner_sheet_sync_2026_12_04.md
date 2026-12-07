# Cineva Content Planner & Google Sheets Sync (Option A + Option B)

Tanggal: 2026-12-04  
Status: Implemented (Frontend Adapter & UI Panel + Backend Sync Endpoints + Apps Script Template)

## 1. Ringkasan Arsitektur

Integrasi ini menyelaraskan operasional campaign Cineva dengan pola kerja Google Sheets **Content Planner (`Rencana Konten`)** dan **Content Management System (Apps Script)** melalui dua opsi yang saling melengkapi:

- **Option A — Core Schema, Sheet Adapter & UI Installation (`1.Frontend/HOTS/src/features/cineva-campaigns/`)**:
  - `contentPlannerSheet.ts`: Adapter murni dan konstanta master (`CONTENT_TYPES`, `CONTENT_FORMATS`, `CONTENT_PILLARS`, `CONTENT_GOALS`, `EDITORIAL_STATUSES`, `SOCIAL_PLATFORMS`), tipe `EditorialMeta` & `ContentPlannerRow`, serta fungsi konversi (`toContentPlannerRows`, `fromContentPlannerRows`, `toContentPlannerCsv`, `toContentPlannerTsv`, `parseContentPlannerCsv`, `mapQcToEditorialStatus`, `mapEditorialToQcStatus`).
  - `ContentPlannerSheetPanel.tsx` & `CampaignDesk.tsx`: Panel interaktif pada Campaign Desk untuk melihat tabel Content Planner, mengedit metadata editorial per deliverable, **Copy TSV (Google Sheets)**, **Download CSV**, dan **Import CSV/TSV** dengan pratinjau.
  - `1.Frontend/HOTS/src/features/cineva-kol/kolWorkModel.ts`: Penambahan metrik `reach` secara additive.

- **Option B — Backend Sync & Google Apps Script (`2.Backend/Integrated-API/app/modules/cineva-campaigns/` & `3.Knowledge/scripts/cineva_sheet_sync/`)**:
  - `sheetSync.mjs`: Pure converter & import-plan builder (`campaignToContentPlannerRows`, `normalizeContentPlannerRow`, `toSheetMatrix`, `fromSheetMatrix`, `buildSheetImportPlan`) yang berbagi kontrak kolom dan `MASTER_OPTIONS` yang identik dengan Option A.
  - `service.mjs` & `routes.js`: Endpoint opt-in additive:
    - `GET /api/cineva/v1/campaigns/:id/content-planner/export` (serta alias `GET /api/cineva/v1/content-planner/export?campaignId=...`)
    - `POST /api/cineva/v1/campaigns/:id/content-planner/import` (serta alias `POST /api/cineva/v1/content-planner/import`)
  - `3.Knowledge/scripts/cineva_sheet_sync/Code.gs`: Template Google Apps Script lengkap dengan menu `+ Content App`, sheet `SETUP` untuk master dropdown, `UrlFetchApp` pull/push (`dryRun` & `apply`), serta sidebar `Content Management System`.

## 2. Kontrak Kolom & Master Options

Header sheet (`Rencana Konten`) dan field `ContentPlannerRow`:
1. `Deliverable ID` (`deliverableId`)
2. `Assignment ID` (`assignmentId`)
3. `Tanggal Posting` (`publishDate`, `YYYY-MM-DD`)
4. `Waktu Posting` (`publishTime`)
5. `Akun` (`account`)
6. `Sosial Media` (`platform`)
7. `Tipe Konten` (`contentType`)
8. `Format Konten` (`format`)
9. `Judul Konten` (`title`)
10. `PIC` (`pic`)
11. `Referensi` (`referenceUrl`)
12. `Content Pillar` (`contentPillar`)
13. `Goals` (`goal`)
14. `Brief Content` (`briefLink`)
15. `Link Desain` (`designLink`)
16. `Link Post` (`postLink`)
17. `Hook` (`hook`)
18. `Caption` (`caption`)
19. `Status` (`status`)
20. `Views`, `Likes`, `Comments`, `Shares`, `Saves`, `Reposts`, `Reach`

Mapping Status QC ↔ Status Editorial:
- `approved` + `posting` → `Posted`
- `approved` (belum posting) → `Disetujui`
- `submitted` → `Review Desain`
- `revision_requested` → `Revisi`
- `not_submitted` → `Draft` (atau `Ide` saat import baru)

## 3. Invarian Backend & Keamanan

- **Transaksi Atomik**: `importContentPlanner` berjalan di dalam `withTransaction` (`beginTransaction` / `commit` / `rollback`). Jika ada baris tidak valid saat `dryRun: false`, seluruh batch di-rollback.
- **Batas Kuery & Batch (< 100 baris)**: Export menggunakan paginasi `limit` maksimal `config.maxPageSize` (100). Import dibatasi maksimal 100 baris per permintaan.
- **Tanpa Perubahan Skema DB / Tanpa Kolom Halusinasi**: Operasi DB hanya memakai tabel `t_cineva_*` yang sudah ada (`t_cineva_deliverable`, `t_cineva_delivery_posting`, `t_cineva_insight_snapshot`). `Link Post` hanya dicatat jika deliverable sudah berstatus `approved` QC; metrik `reach` didukung di kontrak adapter tanpa memaksa kolom baru di `t_cineva_insight_snapshot`.
- **Fail-Closed Auth**: Router memvalidasi principal via `runtime.authorize(req)`. Hanya HQ pemilik campaign yang dapat menjalankan import.

## 4. Panduan Pemasangan Google Apps Script (`Code.gs`)

1. Buka Google Sheet Content Planner → **Extensions > Apps Script**.
2. Salin isi [`3.Knowledge/scripts/cineva_sheet_sync/Code.gs`](../scripts/cineva_sheet_sync/Code.gs) ke `Code.gs`.
3. Muat ulang Google Sheet, lalu buka menu **`+ Content App > Setup / Refresh Dropdowns`** untuk membuat sheet `SETUP` dan validasi dropdown pada `Rencana Konten`.
4. Buka **`+ Content App > Pengaturan Koneksi`** untuk mengisi `CINEVA_API_BASE_URL`, `CINEVA_CAMPAIGN_ID`, dan `CINEVA_API_TOKEN`.
5. Gunakan **Pull dari Cineva API**, **Buka Content Management System** (sidebar editor), dan **Push ke Cineva API (Dry Run / Apply)**.

## 5. Verifikasi

- Backend unit & route tests:
  ```powershell
  node --test 2.Backend/Integrated-API/app/modules/cineva-campaigns/test/sheetSync.test.mjs
  node --test 2.Backend/Integrated-API/app/modules/cineva-campaigns/test/service.test.mjs
  ```
- Frontend adapter & UI tests:
  ```powershell
  node --experimental-strip-types --test 1.Frontend/HOTS/src/features/cineva-campaigns/contentPlannerSheet.test.ts
  ```
