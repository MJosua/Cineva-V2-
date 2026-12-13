# Implementasi Feedback Client Cineva — 7 Desember 2026

> **Status (13 Des 2026, malam):** "Kartu datar tegas" (tanpa shadow) sudah diganti shadow terlihat (revisi pengguna 13 Des). Palet espresso/emas/kertas tetap berlaku. Nilai yang berlaku ada di `3.Knowledge/riset-desain/PANDUAN-DESAIN.md` dan standar 3C.


Ringkasan implementasi atas feedback client (Faica Tora Bandung, 6 Desember 2026) pada `d:\Project\Cineva-V2-`, selaras dengan `AGENTS.md` (HOTS `D:/Kantor` tetap read-only, tema vendor terisolasi di `CinevaVendorTheme` / `cineva-vendor.css`, tanpa DDL DB baru, Portal Brand read-only tanpa unduhan).

## 1. Cakupan Perubahan

1. **Redesign Tampilan Admin / Founder (`4. Refrence/cineva_demo_redesign.html`)**:
   - `1.Frontend/HOTS/src/features/cineva-shared/cineva-vendor.css`: memperbarui token warna palet espresso/emas/kertas (`#c8922a`), tipografi `tabular-nums`, kartu datar tegas (`border-radius: 6px; box-shadow: none`), kontainer layar lebar (`max-width: 1760px`), sidebar ramping (`14.5rem`), grid desktop 2 kolom monitor-first pada Campaign Operations, serta target sentuh 44px pada perangkat touch/tablet.

2. **Content Studio di Tampilan Kreator & Admin (`4. Refrence/Cineva-Content-Studio-Demo.html`)**:
   - `1.Frontend/HOTS/src/features/cineva-kol/KolStudioScreen.tsx`: wrapper Content Studio (`StudioPreview`) dengan mode `'creator'` dan `'hq'`.
   - `1.Frontend/HOTS/src/features/cineva-kol/KolPilotApp.tsx` & `KolShell.tsx`: rute `/kol/studio` dan tab `Studio` untuk Kreator.
   - `1.Frontend/HOTS/src/App.tsx` & `1.Frontend/HOTS/src/features/cineva-shared/CinevaOpsSidebar.tsx`: rute `/ops/studio` dan menu `Content Studio` serta `Simulasi & Planner` (`/cineva/hq/campaigns`) di sidebar Admin/Founder Ops.

3. **Mekanisme Baru SOW Multi-Postingan & Lintas Platform**:
   - `2.Backend/Integrated-API/controller/hots_controller/jobmarketplace/CinevaApplications.js`: `validatePlan` menerima `platform` opsional per baris deliverable dan `createCampaignAssignment` menyimpan `item.platform || job.platform_name` ke `t_cineva_deliverable.platform` tanpa perubahan skema DB.
   - `1.Frontend/HOTS/src/features/cineva-kol/kolPilotModel.ts`, `AdminDesk.tsx`, `WorkScreen.tsx`: dukungan per-baris platform pada form terbitkan job (`DELIVERABLE_PLATFORMS`) dan ringkasan multi-deliverable/platform di `WorkScreen`.
   - `1.Frontend/HOTS/src/features/cineva-campaigns/AssignmentEditor.tsx` & `CampaignSetup.tsx`: dukungan output tambahan lintas platform (`TikTok`, `Instagram`, `YouTube`, `Threads`, `Facebook`, `Shopee`, `Brand asset`).

4. **Overview Brand: Jangkauan Wilayah Konten Vape (18+)**:
   - `1.Frontend/HOTS/src/features/cineva-campaigns/model.ts`: penambahan tipe opsional `CampaignRegionReach` dan `targetRegions` pada `Campaign`.
   - `1.Frontend/HOTS/src/features/cineva-brand/BrandPortalApp.tsx`: seksi read-only *Jangkauan Wilayah Konten (Khusus Vape / 18+)* di `BrandOverview` tanpa tombol unduh/ekspor maupun PII kreator.

5. **Simulasi Campaign Final IC 100 & Campaign Baru Des 2026–Jan 2027**:
   - `1.Frontend/HOTS/src/features/cineva-campaigns/seed.ts`: penambahan `targetRegions` pada `ic100Campaign()` (Okt–Nov 2026) dan pengayaan `campaign-demo-1` menjadi simulasi launch Des 2026–Jan 2027 multi-platform sambil mempertahankan kontrak ID dan jumlah campaign (`3` campaign seed).

## 2. Verifikasi

- `node --test 3.Knowledge/scripts/kol_pilot_2026_12_01/check.cjs`: **34/34 PASS** (termasuk unit test baru multi-post cross-platform SOW).
- `npm.cmd run test:campaigns`: **57/57 PASS** (`fail: 0`, `exceeded: []`).
- `node --experimental-strip-types --test 1.Frontend/HOTS/src/features/cineva-campaigns/contentPlannerSheet.test.ts`: **7/7 PASS**.
- Audit `1.Frontend/HOTS/src/features/cineva-brand/`: nol tombol unduh/ekspor dan nol `console.log`.
