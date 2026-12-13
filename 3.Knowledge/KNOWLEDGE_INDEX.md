# Cineva knowledge entry point

Updated: 2026-10-14. Workspace folders are separated; reusable UI, builder, report, media and selected client packages are integrated locally. Backend business engines have not been upgraded; no database migration has been performed. HOTS Kantor is read-only reference.

Status update 2026-10-18: local trigger/builder fixes verified; HQ/Creator Space interactive frontend dummy preview implemented with 9 domain tests and 19 A/B browser scenarios on dev/production preview. Existing 17 contract tests and 16 component browser checks pass. Database work excluded by user; real tenant/payment/local-LLM integration remains pending.

## Read first

- [Catatan UX Audit & Redesign Akses Cepat (11 Desember 2026, WIP)](architecture/ux_audit_fast_access_redesign_2026_12_11.md): temuan audit kritis Admin/KOL, rencana P0–P2, status checkpoint gelombang 2 dan langkah lanjut (verifikasi belum selesai).

- [Standar Simplifikasi UI/UX & Fundamental Mobile Web (10 Desember 2026)](architecture/ui_ux_simplification_mobile_standard_2026_12_10.md): standar simplifikasi desktop/SaaS (Cognitive Load, Progressive Disclosure, Hick's/Miller's Law, 60-30-10) dan fundamental mobile UX (Thumb Zone, touch target `44×44px`/`48dp`, single-column form, stacked card table, checklist audit). Bagian **3C** (13 Des 2026) mengikat sistem visual Apple × Cineva.
- [Panduan Desain Cineva (13 Desember 2026, diperbarui malam)](riset-desain/PANDUAN-DESAIN.md): **sumber nilai visual yang berlaku** — tipe `--cv-text-*` 13/14/16/17/22/28/32, radius konsentris 6/10/12/16 tanpa kapsul, shadow terlihat 0/1/2/inset/cta, warna identitas per client/job (kartu job Today/Wallet, kartu entitas Album), daftar hal yang sudah tidak berlaku (bagian 10). Riset pendukung `riset-desain/00–06` (bukti per 13 Des pagi), log kode di `CATATAN-UPDATE-STANDAR.md`, cara terap di skill `.claude/skills/cineva-design` (D1–D24).
- [Standar desain bersama HOTS + hierarki (13 Desember 2026)](standard/README.md): salinan `D:/Standard` — standar dasar HOTS (`standard/hots-design-standards/SKILL.md`: psikologi, alur, state, motion, UI01–UI13), pelajaran craft visual umum (`references/visual-craft-lessons.md`), profil vendor Cineva, dan urutan berlaku HOTS → 3C → PANDUAN → `cineva-design` → `apple-design`.
- [Cineva Matrix 2026 Implementation & Verification (7 Desember 2026)](architecture/cineva_matrix_2026_implementation_2026_12_07.md): kalkulator budget 60/40 & piutang produk, export/import worksheet multi-format (`.xlsx`, TSV, HTML, Print), mode produksi editor, endpoint Matrix backend, dan proposal DDL [usulan_ddl_matrix_2026_12_07.md](architecture/usulan_ddl_matrix_2026_12_07.md).
- [Cineva-Kantor Modernization & Package Sync (7 Desember 2026)](architecture/cineva_kantor_modernization_2026_12_07.md): sinkronisasi `@hots/data-security` `0.1.0`, `@hots/sheet-grid` `0.4.0`, `@hots/eslint-config` `0.5.0`, serta proposal DDL terkonsolidasi [cineva_target_ddl_consolidated_2026_12_07.md](architecture/cineva_target_ddl_consolidated_2026_12_07.md).
- [Cineva UX Overhaul & Responsive Verification (7 Desember 2026)](architecture/cineva_ux_overhaul_2026_12_07.md): login Cineva baru, layout full-width, `CampaignDesk` 4 sub-tab, Content Studio side-by-side, dan verifikasi headless Edge.
- [Multi-PC Setup & Package Sync Guide](handover/SETUP_NEW_PC.md): panduan setup `cineva_v2` (54 tabel DDL, `npm.cmd run db:seed:local -- --init`), `.env`, dan sinkronisasi paket `@hots/*`.
- [Handover Cineva KOL (2 Desember 2026)](architecture/handover_cineva_kol_2026_12_02.md): status ujung ke ujung terbaru (38/38 E2E, `.ics` kalender KOL/Admin, izin submit terlambat live, kalender tahap & perpanjangan live, model `latePenalty.ts`) dan sisa pekerjaan berprioritas.
- [Usulan DDL additive budget & sanksi telat (2 Desember 2026)](architecture/usulan_ddl_budget_sanksi_2026_12_02.md): usulan skema additive E1/E2 untuk persetujuan pemilik skema (bukan DDL otoritatif).
- [Rancangan PE KOL dan pilot lokal](architecture/hots_cineva_kol_rancangan_pe_2026_12_01.md)

- [Usulan DDL Cineva, backend dan frontend tersambung (2-3 Nov 2026)](architecture/cineva_ddl_trial_2026_11_02.md): 17+ tabel `t_cineva_*` diuji di MySQL terpisah, modul backend `cineva-campaigns` (opt-in), adapter API frontend dengan dummy sebagai bawaan; belum diterapkan ke hots. Skrip di [scripts/cineva_db_trial_2026_11_02](scripts/cineva_db_trial_2026_11_02/).
- [Aturan batch J: pembatalan, jendela tahap, pendaftar ganda (2 Nov 2026)](architecture/cineva_batch_j_rules_2026_11_02.md): informasi baru client, fungsi dan cara pakai, flow, UI, dan yang belum diterapkan (K6, L21, N18, N42, N45).
- [Panduan client: alur campaign dari awal sampai dibayar (2 Nov 2026)](handover/PANDUAN_CLIENT_ALUR_CAMPAIGN_2026_11_02.md): alur kantor Cineva dan member, fungsi tiap tombol, contoh kasus IC 100 + 2 campaign dummy di demo `cineva_full_demo_2026_11_02_03.html`. Salinan dokumen Claude Docs.
- [Penjelasan pertanyaan untuk client (2 Nov 2026)](handover/PENJELASAN_PERTANYAAN_CLIENT_2026_11_02.md): konteks dan opsi untuk K1, N6, N17, N18, L11, N38, N51/A2 dan N4; status batch jawaban 2 dan 3 Nov ada di [dokumen pertanyaan](handover/PERTANYAAN_UNTUK_CLIENT_2026_11_01.md) bagian H dan I.
- [Promosi package ke Kantor 29 Oktober](architecture/package_promotion_2026_10_29.md): content-kit/tenant-client 0.1.0 dan engine-client 0.3.0; scheduling/domain sudah setara, preserve upstream dan pekerjaan page-engine, 67 tes terisolasi; tanpa aktivasi aplikasi/DB/provider.
- [Requirement dari 2 voice note dan 1 video (1 Nov 2026)](architecture/voice_requirements_2_2026_11_01.md): hitungan crew per jam dan gatekeeper, timeline/kalender kerja, grade Premium/A/B/C, laman Brand berlangganan, produk KOL specialist dan RAB. Transkrip ASR di [reports](reports/voice_requirements_2026_11_01/); audio MP4 hanya lagu, isi video rekaman layar dashboard KOL. Analisis saja.

- [Pertanyaan dan jawaban client (1 Nov 2026)](handover/PERTANYAAN_UNTUK_CLIENT_2026_11_01.md): jawaban A1-G6 dan 44 pertanyaan terbuka (P1 20, P2 22, P3 2). Excel pendamping: [jawaban dan aturan](handover/Jawaban_Client_Cineva_2026_11_01.xlsx) serta [sisa pertanyaan](handover/Sisa_Pertanyaan_Client_Cineva_2026_11_01.xlsx). Dokumen live Claude Docs memuat daftar yang sama. Tanpa data pribadi dari sheet KOL atau formulir pendaftar.
- [Peta kode Cineva dan kesenjangan terhadap requirement (1 Nov 2026)](architecture/cineva_code_map_vs_requirements_2026_11_01.md): fitur yang sudah ada per folder, apa yang belum ada, dan cara menguji tanpa `node_modules` (`node --experimental-strip-types --test`). Pembacaan saja.
- [Review pandangan client: assessment akun dan DP anti-cancel](architecture/client_assessment_dp_review_2026_11_01.md): perhitungan kualitas akun (ER, kewajaran angka, median) dan DP di awal versus implementasi dummy saat ini; yang belum ada dan 4 pertanyaan terbuka untuk client. Review saja, tanpa perubahan runtime.

- [HTML demo Content Studio siap kirim](architecture/content_studio_portable_2026_10_22.md): satu HTML offline sekitar 1 MB + ZIP sekitar 258 KB, existing UI/theme, synthetic HQ/Creator, portable export terbaru dan 15 file-URL E2E. Tidak mengirim WhatsApp atau mengaktifkan provider.

- [Implementasi Content Studio](architecture/content_studio_implementation_2026_10_22.md): package lokal/renderer/8 template, UI HQ/Creator, scoped API, virtual-document MySQL adapter, worker/provider/AI ports, browser/HTTP/raster dan batas aktivasi production. Laporan implementasi terpisah dari baseline plan.

- [Upgrade approval/PIC PAR](architecture/par_approval_pic_2026_10_22.md): izin khusus edit Kantor sesi ini; remark kartu approval, executor sebagai Latest PIC setelah approval selesai, PIC kosong setelah paid, dan penggantian kolom Paid List dengan tanggal paid. Typecheck/build, 9 tes sintetis, 16 regresi scope dan query read-only; belum deploy.

- [Rencana Content Studio dan social publishing](architecture/content_studio_implementation_plan_2026_10_22.md): cakupan package HOTS yang diverifikasi, 7 tahap implementasi, 14 requirement, gate provider/live dan 84 tes fondasi. Dokumentasi/rencana saja, belum implementasi fitur.
- [Audit referensi client InstaDeck](architecture/client_reference_instadeck_2026_10_22.md): perbandingan 10 screenshot dengan source Cineva, gap generator carousel/publisher/brand kit/analytics dan batas dummy.

- [E2E lokal nyata HOTS/Overseas](architecture/local_live_e2e_2026_10_21.md): akun dummy Yosua dan Marcel, browser/API nyata tanpa interception. Login/list/detail berhasil sesuai scope; Marcel ditolak IndoUSA tetapi dashboard membocorkan agregat 47 PAR company lain. API tenant baru 404; OIDC lokal hidup tetapi login SSO portal belum aktif. Tidak mengedit source Kantor.

- [Aktivasi pilot SaaS dan hierarki company](architecture/saas_pilot_activation_2026_10_21.md): user mengizinkan penambahan DB HOTS melalui script; 4 tabel baru, Overseas 108, subtree Excom Kevin, pilot ticket baca, real MySQL rollback checks, dan inspeksi deployment SSH 105/104. Source/deploy HOTS tidak diubah; SSO production belum terverifikasi.

- [Implementasi fondasi tenant/SSO](architecture/tenant_foundation_2026_10_21.md): 3 package lokal, workspace UI, fail-closed backend mount, BFF/OIDC/registration/invitation adapters; Client pribadi langsung aktif dan akses perusahaan lewat undangan. Local tests/build/browser; runtime/DB/IdP nyata belum aktif. Koneksi diperiksa via MCP read-only sesuai arahan pengguna.

- [Standar SaaS dan SSO](architecture/saas_standards_sso_2026_10_21.md): definisi pengguna terbaru tenant = program (HOTS Normal/Overseas/Cineva), company = perusahaan; multi-company user dan role membership. Menggantikan interpretasi tenant-pelanggan pada rekomendasi audit sebelumnya. 12 standar, target SSO pusat dan source OIDC existing versus batas runtime.

- [Audit database dan semantik SaaS](architecture/database_saas_audit_2026_10_21.md): pengguna memilih HOTS aktual sebagai target Cineva; snapshot read-only 180 tabel/view, FK/index/kolom dan agregat ownership tersimpan di Cineva. Company legacy/work-data belum authoritative untuk tenant; tidak ada repair/migration. [Schema target](schema/hots_saas_baseline_2026_10_21.json).

- [Audit kesiapan SaaS dan isolasi Cineva/Overseas](architecture/saas_readiness_2026_10_21.md): 17 temuan source, 5 reproduksi query terisolasi, batas tenant/company/product, pilihan database, rancangan branding JSON dan tahapan acceptance. Belum ada edit aplikasi atau DB; physical DDL Cineva tetap diperlukan.

- [Domain/scheduling promotion to HOTS](architecture/package_promotion_2026_10_19.md): user-authorized new packages in Kantor frontend, 0.1.0 upstream and Cineva .2 forks, source/test parity and dummy validation; existing HOTS apps remain unchanged.

- [Modular notification/SSE](architecture/notification_package_2026_10_19.md): explicit user exception authorizes frontend `app-core` upgrade in Kantor to 0.6.0; Cineva fork/adapters and local backend notification-kit, dummy HTTP/SSE tests, remaining DB/auth boundaries.

- [Generic domain/scheduling packages](architecture/generic_packages_2026_10_19.md): local additive SDK `0.1.0-cineva.1`, parameterized contracts, offline validation/commands and Cineva resource scheduling adoption; dummy tests and explicit server boundaries.

- [Backlog modul reusable HOTS](architecture/reusable_module_backlog_2026_10_19.md): 12 capability, prioritas, adapter meeting/Cineva/hotel, batas calendar vs reservation, dan acceptance dummy; rancangan tanpa edit Kantor.

- [HOTS dan Cineva: capability review 19 Oktober](architecture/hots_cineva_capability_review_2026_10_19.md): kandidat upstream versus policy vendor, bug lama yang sudah diperbaiki upstream, dan batas readiness server.

- [Demo client Melin](architecture/client_demo_melin_2026_10_18.md): JSON dokumen HOTS/EAV, HTML offline mandiri, form editable/localStorage/export, milestone sumber dengan konflik tanggal tetap ditandai. Output di 5.Client-Demo; tes sintetis.

- [Crosscheck Excel live lokal](architecture/live_excel_reference_2026_10_18.md): permintaan terbaru pengguna menampilkan nama/isi sel asli, proxy loopback hanya baca, refresh tanpa rebuild; menggantikan snapshot tersamarkan. Tes tetap sintetis.

- [Preview tiga akun Excel](architecture/account_reference_2026_10_18.md): izin pengguna untuk tiga snapshot akun tersamarkan, route Creator/reference, hanya baca; tes tetap memakai fixture sintetis.

- [Campaign Operations A/B](architecture/cineva_campaign_operations_2026_10_18.md): campaign/batch/talent assignment, produk/fulfillment, draft/revisi/QC/post, payout dan insight; frontend dummy, DB tetap ditunda.

- [Workbook operasional asli: mapping dan gap](architecture/workbook_reference_2026_10_18.md): Simply Juun/IC100 dibaca read-only; campaign multi-talent, produk, deliverable, payout, insight dan kualitas data. Data asli tidak dimasukkan ke preview/test.

- [Pemantapan workflow, penawaran, CS dan booking](architecture/cineva_maturity_2026_10_18.md): tiga grup paralel diintegrasikan; revisi quote/persetujuan versi, tahapan layanan, antrean CS dan booking spesialis eksplisit, seluruhnya dummy.

- [Layanan, inquiry dan CS A/B](architecture/cineva_service_flow_2026_10_18.md): Paket 1–4 diimplementasikan sebagai frontend dummy, brief/quote, Creator ke HQ, CS AI/manusia, recovery dan E2E; backend nyata tetap ditunda.

- [Rencana implementasi requirement voice note](architecture/implementation_plan_voice_2026_10_18.md): lima paket berurutan, acceptance dummy per paket, CS AI/manusia dan alur Creator ke HQ; backend/DB nyata tetap ditunda.

- [Requirement dari voice note Cineva](architecture/voice_requirements_2026_10_18.md): OGG berisi narasi 2 menit 32 detik; transkrip bertimestamp, tiga layanan, AI/non-AI CS, estimasi dan kebutuhan jasa fotografer/videografer. Dibedakan antara ucapan eksplisit, interpretasi A/B dan gap implementasi.

- [Audio video dan requirement A/B](architecture/video_audio_requirements_2026_10_18.md): video referensi memiliki track audio efektif hening; tidak ada transkrip ucapan. Pemetaan A/B tetap diberi sumber visual/tertulis, bukan diklaim berasal dari narasi.

- [Refactor reusable table](architecture/table_refactor_2026_10_18.md): pemisahan hook urutan kolom, seleksi, dan grouping; batas 1.000 baris otomatis pada tes paket. Fork lokal table-engine .2, 19 browser checks komponen dummy.

- [Theme vendor Cineva](architecture/cineva_vendor_theme_2026_10_18.md): aksen coklat/emas/putih diterapkan lewat adapter frontend; HOTS core/original tetap, pengembangan upstream additive.

- [Audit sumber theme Cineva sebelum adaptasi](architecture/theme_source_audit_2026_10_18.md): membedakan branding coklat/emas/putih dari default biru HOTS. Adapter vendor sekarang aktif; isi konfigurasi theme DB tetap belum diverifikasi.

- [Preview interaktif HQ dan Creator Space](architecture/dual_product_preview_2026_10_18.md): route/preview A/B, fitur dummy, modular boundaries, cara menjalankan, E2E dan batas integrasi backend.

- [Referensi visual Creator Space](architecture/visual_reference_creator_space_2026_10_18.md): screenshot/video pengguna, pola layout/interaksi, dan aturan mempertahankan CSS/theme HOTS Cineva existing.

- [Kompatibilitas komponen 18 Oktober](architecture/component_compatibility_2026_10_18.md): perbaikan trigger/builder, fork versions, dummy browser E2E dan gap tersisa. Menggantikan status Cineva R02/R03 pada snapshot 14 Oktober.
- [Arah HQ dan Creator Space](architecture/cineva_dual_product_direction_2026_10_18.md): catatan produk Gemini dipetakan ke engine existing; tenant/finansial/AI dan DB belum diimplementasikan.

- [Status dan prompt perbaikan Cineva](handover/PROMPT_PERBAIKAN_CINEVA.md): fixed lokal versus adapter/pending, lokasi file dan langkah acceptance per tahap.

- [Handover untuk AI HOTS Kantor](handover/HOTS_ORIGINAL_HANDOVER_2026_10_14.md), [prompt chat Kantor](handover/PROMPT_AI_KANTOR.md), dan [Excel prioritas](handover/HOTS_Original_Handover.xlsx): 10 temuan, bukti, acceptance, batas upstream dan urutan perbaikan. Dokumen dibuat di Cineva; bukan perubahan atau deployment HOTS Kantor.

- [Reusable package integration](architecture/reusable_packages_2026_10_14.md), [local package registry](packages/REGISTRY.md) and [future HOTS notes](architecture/hots_reference_followups_2026_10_14.md): current package versions, adoption status and remaining work.

0. [Folder restructure](architecture/folder_restructure_2026_10_14.md), [FILE_MAP](FILE_MAP.md), [frontend APP_MAP](../1.Frontend/HOTS/APP_MAP.md) and [backend APP_MAP](../2.Backend/Integrated-API/APP_MAP.md): current paths and retrieval entry points. Run `npm.cmd run knowledge:index` from root after source/docs change; search with `npm.cmd run knowledge:search -- <words>`. Earlier audit paths are historical; resolve them using the restructure map.

1. [HOTS → Cineva audit](reports/hots_cineva_2026_10_14/AUDIT_HOTS_CINEVA.md): observed differences, architecture impact, risks and six upgrade phases.
2. [Excel report](reports/hots_cineva_2026_10_14/HOTS_Cineva_Upgrade_Audit.xlsx): comparison, package/module inventory and frontend file delta.
3. [Marketplace knowledge](jobmarketplace_knowledge.md): domain meaning and expected workflow; conceptual proposals are not all verified implementation.
4. [Schema draft](jobmarketplace_schema.md): explicitly a draft, not deployed DDL. Obtain latest physical Cineva schema before producing migration SQL.
5. [Endpoint design mapping](jobmarketplace_endpoint_mapping.md): target routes are proposals. Current implementation is 2.Backend/Integrated-API/routers/hots/hotsJobMarketplace.js, mounted under /hots_jobmarketplace.
6. [Kanban integration](job_marketplace_kanban_logic.md): marketplace/HOTS cross-schema integration and service 19. See audit A08–A13 for integrity and identity limitations.
7. [Original roadmap](jobmarketplace_roadmap.md): domain roadmap; platform prerequisite order is in the new audit.

## Upgrade decisions to preserve

- Adopt HOTS modular package/platform model while preserving Cineva campaign, pickup, talent, batch, location and content workflow.
- Backend platform engines remain shared; Cineva business rules belong in its program/config/adapter boundaries.
- Reuse shared form, builder, table, UI and API capabilities. Visual editing is the primary UX; raw JSON is advanced/import-export.
- Preserve cstm_col/lbl_col/value ticket EAV and the established profile attribute store; do not invent a physical schema from conceptual docs.
- Every DB write requires transaction, commit and rollback. Engine failure must not be swallowed before a success commit for mandatory synchronization.
- Use per-module SSE logging/events; emit business-change events after successful commit.
- Version and include required packages in the independent Cineva release. Do not rely on an absolute D:/Kantor path.
- Legacy code is archived in this knowledge folder only after a verified replacement; retain compatibility and rollback evidence.

## Verification boundaries

Current evidence covers source, manifests, package metadata and file hashes. Runtime, browser, physical Cineva schema, deployed DB ownership, identity-provider compatibility and production deployment remain unverified. SHA256 differences can include changed imports or refactors; they do not prove additional behavior.

## Reproduce audit

The one-time builder is audit_hots_cineva_2026_10_14.mjs in this folder. It uses the bundled artifact-tool via a temporary node_modules junction; it never imports application modules or connects to a database. Its knowledge-baseline count is fixed at the five original domain documents to avoid counting generated audit artifacts on reruns. Output provenance and relative-path comparisons are in reports/hots_cineva_2026_10_14/audit_evidence.json.
