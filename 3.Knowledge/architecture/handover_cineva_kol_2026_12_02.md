# Handover Cineva KOL (HOTS) per 2 Desember 2026

Dokumen ini ditulis karena sesi berikutnya dikerjakan oleh sesi lain tanpa konteks percakapan. Baca ini dulu, lalu `hots_cineva_kol_rancangan_pe_2026_12_01.md` (catatan utama) dan `keputusan_dan_pertanyaan_2026_12_01.md` (56 keputusan). Aturan kerja ada di `AGENTS.md` (root): HOTS di `D:/Kantor` read-only, DDL hanya dari skema fisik, setiap tulis DB wajib transaksi, skrip sekali pakai di `3.Knowledge/scripts`, reindex dengan `npm.cmd run knowledge:index`.

## 1. Status ringkas

Pilot KOL berjalan ujung ke ujung di database MySQL sekali pakai (port 3307, strict mode): KOL melihat katalog, melamar dengan form dinamis dan gerbang akun, admin menerima atau menolak, KOL melapor kerja (link draft, izin submit terlambat, revisi, posting, insight), admin mereview, menyusun kalender tahap + perpanjangan, mengekspor kalender `.ics` (KOL & Admin), dan pencairan dicatat Finance. Hasil uji terakhir (semua hijau, 2 Desember 2026): unit pilot 33/33, integrasi MySQL 11/11, concurrency 4/4, bridge 5/5, campaigns 57/57 (termasuk 6 tes `.ics` dan 3 tes `latePenalty`), paymentGate 4/4, e2e browser **38/38**, simulasi 48 KOL lulus, gerbang tipe strict **0 galat di 21 file milik pilot**, build frontend lolos.

Yang BELUM ada (menunggu persetujuan skema / input client / fase berikutnya): penyimpanan budget & sanksi telat di backend (usulan DDL additive sudah ditulis di `usulan_ddl_budget_sanksi_2026_12_02.md`, menunggu persetujuan E1/E2), subscription feed `.ics` backend / Google Calendar OAuth API (Tahap 1B & Tahap 2), pencairan otomatis, notifikasi keluar, sourcing admin dan ekspor listing, rekap 14 hari, laporan assessment dari data nyata, mock paket langganan, dan aktivasi produksi. Rinciannya di bagian 3.

## 2. Peta file

### Backend (`2.Backend/Integrated-API`)
| File | Isi |
|---|---|
| `controller/hots_controller/jobmarketplace/CinevaApplications.js` | Semua handler pilot: publishJob, searchJobs, jobDetail, takeJob, myApplications, adminJobs, adminApplicants, approveApplicant, rejectApplicant. `command(action, run, {readOnly, isolation})` = tenant, transaksi, membership, izin. takeJob berjalan di READ COMMITTED (lihat risiko R1). Cek ganda akun di takeJob (`DUPLICATE_ACCOUNT`). Jembatan ke Campaign Operations (`CINEVA_KOL_BRIDGE=1`). |
| `routers/hots/hotsJobMarketplace.js` | Rute pilot, hanya terpasang bila `CINEVA_KOL_PILOT=1` dan `LOCAL_DB_NAME=job_marketplace_hots`. |
| `config/cinevaKolPrincipal.mjs` | BARU. Resolver prinsipal untuk `/api/cineva/v1` (token HOTS ke `{userId, programId, companyId, product}`). |
| `app/modules/cineva-campaigns/{service,routes,repository,bootstrap}` | API Campaign Operations asli (campaign, assignment, draft, review, posting, insight, payout, late-request, stage-plan, extension, rating). Aktif bila `CINEVA_CAMPAIGNS_ENABLED=1` dan `CINEVA_PRINCIPAL_FACTORY=cinevaKolPrincipal.mjs`. |

### Frontend (`1.Frontend/HOTS/src/features`)
| File | Isi |
|---|---|
| `cineva-kol/` KolPilotApp, KolShell, CatalogScreen, JobDetailScreen, ApplyForm, MyJobsScreen, AdminDesk, kolPilotModel/Api, useCursorList | UI pilot, rute `/kol/*` di bawah ProtectedRoute (di `App.tsx`). |
| `cineva-kol/WorkScreen.tsx`, `ReviewDesk.tsx`, `kolWorkApi.ts`, `kolWorkModel.ts` | BARU. Layar kerja KOL (`/kol/mine/:applicationId`) dan review admin (`/kol/admin/review`), memakai API `/api/cineva/v1`. Id assignment = `pickup-<application_id>`. |
| `cineva-campaigns/budgetModel.ts`, `budget.ts` | Model budget: plafon keras, `handlingPercent` atau `adminFeePerTalent` (salah satu), anggaran KOL = plafon dikurangi penanganan. Hanya frontend/dummy. |
| `cineva-campaigns/creatorGrade.ts` | Grade Premium/A/B/C dari Mean ER 10 postingan terakhir; ambang dapat diubah. Belum tampil di UI. |
| `cineva-campaigns/stageGate.ts`, `stages.ts` | Penguncian aksi Creator oleh jendela tanggal tahap (dipasang di `repository.updateAssignment`, repositori dummy). |
| `cineva-campaigns/paymentGate.ts` | Gerbang payout; `deliverableOwner` disamakan dengan UI. |
| `cineva-campaigns/assessment*.ts(x)` | Laporan brand (data contoh, bukan data nyata). |

### Skrip dan tes (`3.Knowledge/scripts`)
| File | Fungsi dan cara jalan |
|---|---|
| `kol_pilot_2026_12_01/dev_db.cjs` | Reset database sekali pakai (127.0.0.1:3307; menolak port 3306). `node .../dev_db.cjs reset`. |
| `check.cjs`, `integration.cjs`, `concurrency.cjs` | `node --test 3.Knowledge/scripts/kol_pilot_2026_12_01/<file>`. |
| `bridge.cjs` | `node --experimental-strip-types --test .../bridge.cjs` (flag wajib: service mengimpor paket TS). |
| `simulation.cjs` | Simulasi 48 KOL sampai pencairan, `SIM_SEED=<n>` opsional. Menulis `reports/KOL_Simulasi_Banyak_KOL_2026_12_01.xlsx`. |
| `e2e_ui.cjs`, `e2e_server.cjs` | E2E browser. Build dulu: dari `1.Frontend/HOTS`, `VITE_API_URL=http://127.0.0.1:3470 npx vite build --outDir <dist> --emptyOutDir`; lalu `CINEVA_E2E_DIST=<dist> node 3.Knowledge/scripts/kol_pilot_2026_12_01/e2e_ui.cjs`. (`vite dev` rusak oleh CJS di tenant-contracts; selalu pakai build.) |
| `typecheck.cjs` | Gerbang tipe strict untuk file milik pilot (`tsconfig.kol.json`). File baru di `cineva-kol/` otomatis ikut. |
| `decisions_register.cjs`, `questions_to_xlsx.cjs/.ps1` | Membangun register keputusan (md) dan Excel dari `pertanyaan_terbuka_2026_12_01.md`. |
| `cineva_campaigns_2026_10_18/*.test.ts` | Suite campaigns: `npm.cmd run test:campaigns` (budget, creatorGrade, stageGate, assessment, execution, finance, foundation). `paymentGate.test.ts` ada di folder sumber: `node --experimental-strip-types --test 1.Frontend/HOTS/src/features/cineva-campaigns/paymentGate.test.ts`. |
| `report.cjs` | Laporan verifikasi `reports/KOL_Pilot_Verification_2026_12_01.xlsx` (SheetJS). |
| `cineva_db_trial_2026_11_02/*.sql` | DDL `t_cineva_*` TURUNAN dari `repository.mjs`, tidak otoritatif, hanya untuk database sekali pakai. |

### Dokumen Knowledge (`3.Knowledge/architecture`)
`hots_cineva_kol_rancangan_pe_2026_12_01.md` (catatan utama), `keputusan_dan_pertanyaan_2026_12_01.md` (register 56 keputusan, otomatis), `pertanyaan_terbuka_2026_12_01.md` (sumber pertanyaan dan jawaban), `rekomendasi_aturan_2026_12_01.md` (rasional dan pembaruan 2 Des), `cineva_admin_campaign_flow_2026_12_01.md` (flow admin 12 langkah dan jawaban client bagian 7), `kol_simulasi_banyak_kol_2026_12_01.md` (simulasi, e2e, UI live), `cineva_ddl_trial_2026_11_02.md`. Laporan Excel di `3.Knowledge/reports`.

## 3. Pekerjaan yang belum selesai (dipetakan)

Prioritas: P1 sebelum rilis, P2 fitur berikutnya, P3 nanti. "Blokir" = menunggu orang.

| # | Item | Prio | Status dan keterkaitan | Blokir |
|---|---|---|---|---|
| 1 | **Sanksi telat** 2-10% dari fee + penggantian biaya pembelian bila brand mengirim barang (client 2 Des) | P1 | Model domain & tes unit selesai (`latePenalty.ts`, 3/3 lulus) + usulan DDL additive di `usulan_ddl_budget_sanksi_2026_12_02.md`. Penyimpanan DB & potongan di payout menunggu persetujuan pemilik skema. | Skema (E2) |
| 2 | **Layar KOL untuk izin submit terlambat** | P1 | **SELESAI (2 Des 2026).** Backend `getAssignment` mengembalikan `lateRequests` dan menjaga duplikat pending; UI live di `WorkScreen.tsx` & `ReviewDesk.tsx`; teruji E2E browser penuh (step 24). | tidak |
| 3 | **Budget tersimpan di backend** | P1 | `budget` ditolak API (`apiMapping.ts`). Usulan DDL additive kolom `budget_*` di `t_cineva_campaign` ditulis di `usulan_ddl_budget_sanksi_2026_12_02.md`. Implementasi DB/endpoint menunggu persetujuan pemilik skema. | E1, E2 (persetujuan pemilik skema) |
| 4 | **Jendela tahap dan perpanjangan di UI live** | P1 | **SELESAI (2 Des 2026).** `WorkScreen.tsx` menampilkan kalender tahap live + ekspor `.ics`; `ReviewDesk.tsx` menyediakan form `stage-plan`, perpanjangan (bukti wajib, maks 2 hari/2 kali), dan ekspor `.ics` (mode gabungan per tahap / per task); teruji E2E browser penuh (step 23). | tidak |
| 5 | **Pembelian produk: tiga opsi** (reimburse di luar budget, tanpa reimburse, dikirim brand) | P2 | Belum dimodelkan sebagai pengaturan campaign; terkait fulfillment dan biaya Cineva (A6). | tidak |
| 6 | **Pencairan otomatis sesuai format contoh Finance** | P2 | Pencairan kini manual (Finance mencatat nominal, tanggal, bukti). Format contoh belum diterima. | Contoh dari client |
| 7 | **Grade creator di UI dan laporan** | P2 | `creatorGrade.ts` selesai dan teruji, belum dipakai. Tabel grade (Premium >=7, A >=5, B >=3, C di bawahnya) adalah rekomendasi yang disetujui, padahal client memberi tiga versi yang bertentangan; konfirmasi bila client menyanggah. Perlu sumber ER per postingan dari insight live. | Konfirmasi client (C2, G2) |
| 8 | **Laporan assessment dari data nyata** | P2 | `AssessmentReport` memakai data contoh dan target contoh (C1). Perlu agregasi dari `t_cineva_insight_snapshot` per campaign, akses hanya admin dan brand, satu master per brand, ditambah umpan balik klien (kerja sama lagi atau tidak). | Target per campaign (C1) |
| 9 | **Sourcing admin dan ekspor listing** | P2 | Belum ada. Brief Heineken: kota audiens, rate card per SOW, ketersediaan, skala 1-5 admin, ekspor Excel (read-only di web; ekspor hanya oleh admin). | Data kolom |
| 10 | **Rekap 14 hari dan jadwal kirim/posting** | P2 | Belum ada (langkah 6 dan 12 flow admin). | tidak |
| 11 | **Notifikasi keluar** | P2 | Belum ada. Kanal: WhatsApp (templat tautan) dan Lark; sesekali meeting. | Akses kanal |
| 12 | **Mock paket langganan** CAPEXA/CiN-Pact (Basic, Pro, Ultra; paket 1, 3, 12 bulan; referral 5-10% sekali; trial 1 minggu fitur Pro) | P3 | Client meminta divisualisasikan dulu; tanpa kode penagihan. Sudah ada halaman mock "Paket Basic & Pro" di preview. | tidak |
| 13 | **Aturan campaign lain**: jenis SOW selain Reels/VT, pembulatan lembur per blok 30 menit, dokumen legal/KTP brand 17+ (H3, H4, H6) | P3 | Disetujui sebagai rekomendasi, belum dikodekan. | tidak |
| 14 | **Cek ganda lanjutan** | P3 | Hanya username (per job, tanpa kunci). WhatsApp dan nama dicek di registrasi campaign, belum di jalur pilot karena skema `data_t_job_form_response` belum dikonfirmasi. Tambah skenario e2e browser untuk pesan `DUPLICATE_ACCOUNT`. | Skema |
| 15 | **Aktivasi produksi** | P1 saat rilis | Lihat bagian 5. | Pemilik skema |
| 16 | **Hutang teknis lama** | P3 | `JobPICController.approveApplicant` rusak di strict mode (`platform_target`), keputusan E4: nonaktifkan untuk Cineva, belum dikerjakan. `isDate` di `cineva-campaigns/service.mjs` melempar RangeError untuk tanggal mustahil. 15 galat strict di luar file milik pilot. `approveApplicant`/`rejectApplicant` masih REPEATABLE READ. Jembatan belum memetakan produk/SKU. | tidak |

Asumsi yang perlu dikonfirmasi: "poin" = fee yang disepakati (tidak ada buku poin terpisah); payout tidak menyentuh gateway (tanpa gateway, invoice digital).

## 4. Informasi detail penting

- **Keputusan bisnis** (ringkas): biaya administrasi klien Cece Rp30-40 rb per KOL dengan budget total Rp4 juta termasuk administrasi; di luar itu 25-30% total budget. Anggaran KOL = plafon dikurangi penanganan; plafon keras, naik hanya lewat amandemen yang disetujui owner dengan alasan. Pembatalan: klien batal DP hangus (atau 15% bila tanpa alasan masuk akal); tim atau KOL yang batal membayar 15% dari total fee. Sanksi telat 2-10% fee. Perpanjangan terpisah dari submit terlambat, wajib bukti, maks 2 hari dan 2 kali, payment ikut bergeser. Setujui draft butuh persetujuan client dan owner. Payment creator setelah semua kewajiban (posting dan insight) terpenuhi; klien 14 hari kerja sejak rekap dan invoice di-ACC; hari kerja Senin-Kamis. Akun brand tertutup (dibuat Cineva), RAB dan laporan hanya tampil di web tanpa unduhan. Desain mengikuti tema vendor coklat, emas, putih.
- **Pembagian peran**: `kol.publish` atau `kol.approve` = admin/HQ; `kol.apply` = KOL. Program 103, modul `kol`, tenant 7 di database uji.
- **Tanggal**: layanan mencap persetujuan dalam WIB (UTC+7). Tes harus memakai tanggal WIB (`wib()`/`wibDay()`), bukan UTC, atau gagal antara 00.00 dan 07.00 WIB.
- **Preview dummy** (`cineva-preview.html`): kalender seed bertanggal Oktober 2026 sehingga semua tahap tertutup; creator di preview ditolak penjaga tahap sampai HQ memakai "Buka ulang". Ini perilaku yang disengaja.
- **Penulisan**: Markdown Knowledge harus diindeks ulang; kolom jawaban di `pertanyaan_terbuka_2026_12_01.md` berformat `[Dijawab] ...` atau `[Sebagian] ... Sisa: ...`; jalankan `decisions_register.cjs` dan `questions_to_xlsx.cjs` setelah mengubahnya.
- **Excel COM** dipakai untuk workbook pertanyaan; PowerShell: koma mengikat lebih kuat dari `+`, kurung-kan penggabungan. Heredoc panjang di Bash gagal: tulis skrip ke scratchpad dengan Write.

## 5. Risiko dan prasyarat produksi

- **R1** takeJob memakai READ COMMITTED (`SET TRANSACTION`). Wajib `binlog_format=ROW` bila binlog aktif; periksa di server produksi (MySQL 8.0.20). Penyebab perubahan: `data_t_job_pickup` tanpa kunci unik membuat gap lock lintas job saling mengunci (deadlock ditemukan simulasi). Dua akun kembar yang melamar pada detik yang sama masih bisa lolos keduanya.
- **R2** DDL `t_cineva_*` turunan, belum diuji di MySQL 8.0.20 dan belum disetujui pemilik skema. Pilot diuji di 8.4.3. Skema fisik tabel `user`, `m_company`, `user_permission`, `user_t_program_access` belum diterima (uji memakai fixture ringkas).
- **R3** Aktivasi: `CINEVA_KOL_PILOT=1` dan `LOCAL_DB_NAME=job_marketplace_hots` (rute pilot), `CINEVA_KOL_BRIDGE=1`, `CINEVA_CAMPAIGNS_ENABLED=1`, `CINEVA_PRINCIPAL_FACTORY=cinevaKolPrincipal.mjs`, `CINEVA_KOL_PROGRAM_ID`, `CINEVA_KOL_PERMISSION_MODULE`, `CINEVA_KOL_TENANT_ID`; tabel `t_cineva_*` di database yang sama dengan marketplace; proses Node butuh `--experimental-strip-types`. Hak `kol.*` diberikan admin HOTS. Mulai di staging.
- **R4** Alamat kanonik PWA belum ditetapkan (usulan `/hots/creator/`).
- **R5** Data pribadi KOL (alamat, WhatsApp, rekening) belum dikumpulkan sistem; kebijakan simpan: database creator disimpan selamanya (client), akses dibatasi HQ dan PIC.

## 6. Rencana yang akan dilakukan (urutan disarankan)

1. **Izin submit terlambat di UI live** (item 2): tombol "Ajukan submit terlambat" di `WorkScreen` saat `WINDOW_CLOSED`, daftar keputusan di `ReviewDesk`; tambah langkah e2e. Selesai bila e2e menunjukkan KOL ditolak setelah tenggat, mengajukan, admin menyetujui, KOL mengirim.
2. **Jendela tahap live** (item 4): tampilkan kalender tahap dan jendela di `WorkScreen`, form perpanjangan (bukti wajib, maks 2 hari dan 2 kali) untuk admin, selaraskan dengan backend `stage-plan` dan `extensions`.
3. **Sanksi telat** (item 1): rancang kolom potongan dengan pemilik skema (bersama item 3), hitung 2-10% dari fee, tampilkan di payout. Tes unit untuk persen dan batas.
4. **Budget di backend** (item 3): ajukan DDL (kolom budget di `t_cineva_campaign`) sebagai usulan ke pemilik skema, endpoint, pemakaian di jembatan; ubah `apiMapping.ts` agar tidak menolak. Hanya setelah E1 dan E2 disetujui.
5. **Grade dan laporan assessment dari data nyata** (item 7 dan 8): agregasi insight, tampilkan grade di profil KOL dan laporan brand, akses admin dan brand saja.
6. **Sourcing dan ekspor listing**, **rekap 14 hari**, **notifikasi** (item 9-11) sesuai kebutuhan.
7. **Mock paket langganan** (item 12) dan **aturan campaign lain** (item 13).
8. **Hutang teknis** (item 16) dan skenario e2e cek ganda (item 14).

Setiap langkah: jelaskan dampak arsitektur sebelum mengedit; tes unit dulu, lalu integrasi MySQL, lalu e2e; jalankan `typecheck.cjs`; catat di Knowledge; reindex; perbarui Excel laporan bila berkaitan dengan audit.

## 7. Cara memverifikasi cepat (semua harus hijau)

```
node --test 3.Knowledge/scripts/kol_pilot_2026_12_01/check.cjs
node --test 3.Knowledge/scripts/kol_pilot_2026_12_01/integration.cjs
node --test 3.Knowledge/scripts/kol_pilot_2026_12_01/concurrency.cjs
node --experimental-strip-types --test 3.Knowledge/scripts/kol_pilot_2026_12_01/bridge.cjs
node --experimental-strip-types 3.Knowledge/scripts/kol_pilot_2026_12_01/simulation.cjs
npm.cmd run test:campaigns
node --experimental-strip-types --test 1.Frontend/HOTS/src/features/cineva-campaigns/paymentGate.test.ts
node 3.Knowledge/scripts/kol_pilot_2026_12_01/typecheck.cjs
```
Lalu build frontend dan e2e seperti di bagian 2. MySQL sekali pakai harus berjalan di 127.0.0.1:3307 (lihat `dev_db.cjs` untuk `CINEVA_DEV_*`).

## 8. Demo untuk client (2 Desember 2026)

`3.Knowledge/reports/Cineva_KOL_Demo.html`: satu file HTML mandiri (tanpa server dan tanpa pustaka luar) dengan data di `localStorage` (kunci `cineva_kol_demo_v1`). Ganti peran Admin atau KOL (delapan KOL fiktif, antara lain yang pengikutnya kurang dan yang akunnya belum terverifikasi). Data tugas berpola workbook Cimol Bojot AA: dua job (TikTok dan Instagram), delapan outlet Bekasi (satu KOL per outlet), tiga pilar konten, tag caption wajib, alur storyline, draft, revisi, posting dengan kode boosting, insight H+7, pencairan, dan laporan ER, CPV, CPE, serta grade. Nama KOL, akun, dan angka fiktif; tombol Reset demo mengembalikan data awal. Aturan demo sama dengan keputusan: persetujuan client dan owner wajib keduanya, storyline sebelum draft video, gerbang pencairan, alasan wajib saat menolak. Diuji dengan Chrome headless (alur lengkap, tanpa galat skrip, tanpa overflow di 320, 375, 1280 px). Skrip uji ada di scratchpad sesi dan tidak disimpan; demo ini tidak terhubung ke backend dan tidak berbagi kode dengan `/kol`.
