# Cineva UX/UI Upgrade (P0, P1, P2) — 2026-12-04

Ringkasan implementasi dan verifikasi peningkatan UX/UI Cineva pada `d:\Project\Cineva-V2-`, selaras dengan `AGENTS.md` (HOTS `D:/Kantor` tetap read-only, tema vendor coklat/emas/putih terisolasi di `CinevaVendorTheme`, EAV `cstm_col`/`lbl_col`/`value` terjaga, tanpa DDL DB baru) dan `3.Knowledge/architecture/handover_cineva_kol_2026_12_02.md`.

## 1. Cakupan Implementasi

### Fase P0 — Navigasi Post-Login, Shell Operasional Seragam, & Alur Mobile KOL
- **Post-login & tema login**:
  - `1.Frontend/HOTS/src/features/cineva-shared/roleLanding.ts`: `resolvePostLoginRoute(user, canUseAdminDesk)` mengarahkan KOL (`role_id === 5`) ke `/kol/mine`, Ops (`canUseAdminDesk`) ke `/ops/today` (setelah P1), dan fallback `/service-catalog`.
  - `1.Frontend/HOTS/src/pages/login/Loginpage.tsx`: memakai `resolvePostLoginRoute` saat `?redirect=` tidak ada (tetap menghormati `?redirect=`), mengganti kelas biru/abu hardcoded dengan token semantik `CinevaVendorTheme`.
  - `1.Frontend/HOTS/src/components/layout/AppLayout.tsx`: grup `"Cineva preview"` digerbang di balik `import.meta.env.VITE_CINEVA_PREVIEW === 'true'`.
  - `1.Frontend/HOTS/src/features/cineva-kol/KolShell.tsx`: tombol `Keluar` (target 44px) dan badge pengguna di header sehingga KOL tidak perlu masuk `AppLayout`.
- **Shell Ops 4-band seragam**:
  - `1.Frontend/HOTS/src/features/cineva-shared/CinevaOpsPageShell.tsx`: anatomi 4-band (`Header + Primary CTA` -> `KPI Tile Strip` -> `Pipeline/Status Filter Pills (N)` -> `Actionable Content`) di dalam `CinevaVendorTheme`.
  - Diadopsi pada `AdminDesk.tsx`, `ReviewDesk.tsx` (termasuk pill `Izin Terlambat (N)`, triase 1-klik `kolWorkApi.decideLateSubmission`, dan badge Gate `stageWindowState()`/`paymentGate`), serta `JobMarketplaceCampaigns.tsx`, `JobMarketplaceTalentAssignments.tsx`, dan `JobMarketplaceContentWorkflow.tsx`.
- **Alur Mobile KOL**:
  - `1.Frontend/HOTS/src/features/cineva-kol/WorkScreen.tsx`: `GateSummaryStrip`, `BriefSummaryAccordion` (*Ringkasan Brief & SOW*), banner tahap aktif berbasis `todayWIB()` + `stageWindowState`, dan `DeliverableCard` menjadi Progressive Stepper (`METRICS` `inputMode="numeric"`).
  - `1.Frontend/HOTS/src/features/cineva-kol/JobDetailScreen.tsx`: chip ringkasan di atas lipatan (Platform, Deadline WIB, Quota, Min Followers, verifikasi akun).
  - `1.Frontend/HOTS/src/features/cineva-kol/MyJobsScreen.tsx`: strip ringkasan aktif dan penghitung `(N)` pada tab `GROUPS`.

### Fase P1 + P2 — Role Isolation, Inline Table Editing, Brand Portal, & Deep Links
- **Navigasi & Isolasi Peran**:
  - `1.Frontend/HOTS/src/features/cineva-shared/RoleRoute.tsx`: memblokir akses KOL/Brand ke `/service-catalog`, `/my-tickets`, `/admin/*`, dan `/cineva/*` tanpa loop redirect.
  - `1.Frontend/HOTS/src/features/cineva-shared/CinevaOpsSidebar.tsx`: sidebar Ops 4 grup (*Hari Ini*, *Campaigns & Sourcing*, *Review & Workflow*, *Brand & Keuangan*) lewat prop `sidebar` `AppLayout` + `CINEVA_OPS_HEADER_TITLE`/`CINEVA_OPS_HEADER_SUBTITLE`.
  - `1.Frontend/HOTS/src/features/cineva-shared/OpsTodayPage.tsx`: halaman `/ops/today` (*"Ringkasan: Yang perlu dikerjakan hari ini"*) mengumpulkan pelamar menunggu, review draft, izin terlambat, dan tenggat WIB.
  - `1.Frontend/HOTS/src/App.tsx`: mount `/ops/today`, `/brand/*` (`BrandPortalApp`), dan `RoleRoute`.
- **Inline Edit Table, EAV, Bulk Actions, Saved Views, & Export Admin**:
  - `1.Frontend/packages/table-engine/src/types.ts` & `cells/EditableCell.tsx`: tambahan aditif opsional `editType?: 'text' | 'select' | 'url' | 'date'` dan `editOptions`, navigasi keyboard `Enter`/`Escape`/`Tab`, serta rollback nilai lama + `aria-invalid="true"` saat gagal simpan.
  - `1.Frontend/HOTS/src/features/cineva-shared/eavCellAdapter.ts`: mempertahankan `cstm_col`, `lbl_col`, `value` untuk kolom dinamis.
  - `1.Frontend/HOTS/src/features/cineva-shared/kolTableAdapter.ts`: adapter tabel `AdminDesk` & `ReviewDesk`, `SavedViewPreset` di `localStorage`, dan `exportAdminTableToXlsx` khusus admin.
  - `AdminDesk.tsx`, `ReviewDesk.tsx`, serta `JobMarketplace{Batches,Locations,Detail,Campaigns,TalentAssignments,ContentWorkflow}.tsx`: toggle `Kartu` / `Tabel` (`ReusableTableEngine`), aksi massal (`Konfirmasi`, `Tolak`, `Setujui draft`, `Setujui izin terlambat`), `SavedViewPreset`, dan ekspor Excel khusus admin.
- **Brand Portal Tertutup, Deep-Link, & Notice Sanksi Telat**:
  - `1.Frontend/HOTS/src/features/cineva-brand/BrandShell.tsx` & `BrandPortalApp.tsx`: portal `/brand/*` tertutup dengan `CinevaVendorTheme`, 3 menu datar (*Overview*, *Approval Draft*, *Laporan Campaign*), 4 KPI, progres campaign tanpa PII KOL maupun margin HQ, dual approval (`client` + `owner`, alasan wajib saat revisi/tolak), proyeksi RAB read-only (`budgetModel.ts`), `AssessmentReport.tsx` + `creatorGrade.ts` + rekap 14 hari, dan **nol tombol unduh/ekspor**.
  - `1.Frontend/HOTS/src/features/cineva-shared/deepLinks.ts`: builder tautan WA/Lark memakai `?redirect=` milik `ProtectedRoute`.
  - `1.Frontend/HOTS/src/features/cineva-kol/WorkScreen.tsx`: notice potongan sanksi telat 2–10% (`latePenalty.ts`) saat `isPastDeadline`.

## 2. Hasil Verifikasi (4 Desember 2026)
- `node 3.Knowledge/scripts/kol_pilot_2026_12_01/typecheck.cjs`: **PASS** (`ownedFilesChecked: 22`, `errorsInOwnedFiles: 0`, `errorsElsewhere: 55`, exit 0).
- `npm.cmd run test:campaigns`: **PASS** (`57/57` lulus, `fail: 0`, `skipped: 0`, line-limit `exceeded: []`).
- `npm.cmd run build:frontend`: **PASS** (`✓ 5049 modules transformed`, `✓ built in 2m 34s`, exit 0).
- Audit `1.Frontend/HOTS/src/features/cineva-brand/`: nol kontrol unduh/ekspor dan nol `console.log`. Tidak ada perubahan di `D:/Kantor`.

## 3. Dependensi Backend & Skema Tersisa
- **Brand `role_id` / RBAC server**: konfirmasi `role_id`/`role_name` akun Brand tertutup dan scoping campaign per perusahaan di `cinevaKolPrincipal.mjs` / backend agar `/brand/*` terhubung ke data campaign milik brand terkait.
- **Persetujuan DDL E1 & E2** (`usulan_ddl_budget_sanksi_2026_12_02.md`): penyimpanan budget campaign backend (RAB live di Brand Portal) dan pemotongan sanksi telat 2–10% di payout.
- **Konfirmasi Client C1 & C2**: target metrik per campaign (C1) untuk agregasi live `t_cineva_insight_snapshot` di `AssessmentReport.tsx`, dan konfirmasi ambang `creatorGrade.ts` (C2).
