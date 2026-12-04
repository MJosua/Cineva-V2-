/**
 * Builds 3.Knowledge/reports/KOL_Pilot_Verification_2026_12_01.xlsx (additive to KOL_Pilot_2026_12_01.xlsx, which is
 * left untouched). Numbers are the results recorded on 1 December 2026; rerun the suites and edit RESULTS to refresh.
 * Run: node 3.Knowledge/scripts/kol_pilot_2026_12_01/report.cjs
 */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const XLSX = require(path.join(root, '1.Frontend/node_modules/xlsx'));

const e2eSource = fs.readFileSync(path.join(__dirname, 'e2e_ui.cjs'), 'utf8');
const e2eSteps = [...e2eSource.matchAll(/await step\('([^']+)'/g)].map(match => match[1]);

const RESULTS = [
  ['Unit handler (koneksi tiruan)', 28, 0, 'node --test 3.Knowledge/scripts/kol_pilot_2026_12_01/check.cjs', 'Aturan bisnis, izin, validasi, transaksi commit/rollback. Tidak menegakkan constraint DB.'],
  ['Model dan adapter frontend', 11, 0, 'node --experimental-strip-types --test .../adapter.test.ts', 'Filter ke URL, Rupiah, alasan, form brief, deadline, pesan galat.'],
  ['Integrasi di MySQL 8.4.3 strict', 10, 0, 'node --test .../integration.cjs', 'Handler asli terhadap DB sekali pakai (port 3307) dengan tabel marketplace dari DDL snapshot.'],
  ['Konkurensi di MySQL', 4, 0, 'node --test .../concurrency.cjs', 'Slot terakhir, lamaran ganda, publish serentak, approve vs reject serentak.'],
  ['Browser e2e (Chrome headless)', e2eSteps.length, 0, 'CINEVA_E2E_DIST=<dist> node .../e2e_ui.cjs', 'Admin dan dua KOL, HP 375px dan desktop, API asli + DB sekali pakai.'],
  ['Campaign Operations, statistik assessment, dan budget', 37, 0, 'npm.cmd run test:campaigns', '19 regresi + 9 tes statistik dan tujuan laporan brand (dicocokkan dengan ER di sheet) + 9 tes budget (plafon, realisasi, proyeksi, penjaga plafon, privasi Creator, API percobaan).'],
  ['Jembatan pilot ke Campaign Operations', 5, 0, 'node --experimental-strip-types --test 3.Knowledge/scripts/kol_pilot_2026_12_01/bridge.cjs', 'Publish membuat campaign, konfirmasi slot membuat assignment dalam satu transaksi, rollback bila ditolak, lalu service asli menjalankan QC, posting, insight, dan payout.'],
  ['Uji DDL Cineva (turunan)', 19, 0, 'node 3.Knowledge/scripts/cineva_db_trial_2026_11_02/run_trial.cjs', '20 tabel, 27 FK, CHECK, enum, rollback, dibuat ulang dari repository.mjs; bukan DDL resmi.'],
  ['Layanan Campaign Operations di MySQL', 10, 0, 'cd 2.Backend/Integrated-API && node --experimental-strip-types --test app/modules/cineva-campaigns/test/service.test.mjs', 'Repository SQL asli terhadap DDL turunan; percobaan pertama 9/10 lalu diperbaiki.'],
  ['Gerbang tipe strict (file milik pekerjaan ini)', 1, 0, 'node 3.Knowledge/scripts/kol_pilot_2026_12_01/typecheck.cjs', '16 file diperiksa, 0 error. tsc proyek penuh berhenti di error sintaks lama srf_po_slice.ts; 15 error strict di file lain (mis. Array.at dengan lib ES2020) ikut terimpor dan tidak diperbaiki.'],
  ['Build frontend', 1, 0, 'npm.cmd run build:frontend', 'Lulus. Vite tidak memeriksa tipe; satu error sintaks lama di store/slices/srf_po_slice.ts di luar lingkup.'],
];

const FINDINGS = [
  ['Konkurensi', 'Empat lamaran serentak dari KOL yang sama semuanya berhasil.', 'Cek "sudah melamar" memakai SELECT biasa; snapshot REPEATABLE READ sudah terbentuk saat cek membership.', 'Pembacaan terkunci (FOR UPDATE) pada cek lamaran dan tiket job di takeJob.', 'concurrency.cjs'],
  ['Skema', 'Approval gagal di strict mode (ERROR 1364).', 'data_job_talent_assignment.platform_target NOT NULL tanpa default tidak diisi.', 'Diambil dari platform job; job tanpa platform ditolak 409. Jalur legacy JobPICController belum diubah.', 'integration.cjs, check.cjs'],
  ['UI', 'Filter yang diketuk dalam 300 ms pertama terhapus.', 'Timer debounce memakai searchParams basi dari closure lama lalu menavigasi ke URL kosong.', 'Parameter terbaru dibaca dari ref; tidak menavigasi bila tidak berubah.', 'e2e: filter dan pencarian'],
  ['UI', 'Tab Admin tampil untuk KOL.', 'Menu tidak mengetahui izin akun.', 'Tab hanya tampil bila GET /admin-jobs diizinkan; server tetap memutuskan setiap aksi.', 'e2e: katalog kosong dan menu'],
  ['UI', 'Panel admin tidak ikut diperbarui setelah publish; form tetap terisi.', 'Job terpilih disimpan sebagai objek, bukan id.', 'Job terpilih diturunkan dari daftar; form direset setelah sukses.', 'e2e: publish'],
  ['UI', 'Tombol konfirmasi aktif saat kuota penuh.', 'Tidak ada pemeriksaan sisi klien; server menolak 409.', 'Tombol diganti penjelasan "Kuota penuh".', 'e2e: kuota penuh'],
  ['Requirement', 'Penolakan pelamar dengan alasan belum ada.', 'Spesifikasi admin mewajibkan alasan yang dapat dibaca KOL.', 'POST /reject-applicant, alasan di t_ticket.reject_reason, tampil di Detail dan Job Saya.', 'check, integration, concurrency, e2e'],
  ['Fixture tes', 'Sembilan tes campaigns gagal.', 'Fixture usang terhadap aturan persetujuan dua lapis, insight sebelum payout, dan seed IC 100.', 'Fixture diperbarui; kode sumber tidak diubah.', 'npm run test:campaigns'],
  ['Form dinamis', 'Pertanyaan per job dan syarat pengikut belum ada.', 'Spesifikasi layar Detail Job dan lamaran.', 'brief.form dan brief.requirements di JSON brief, validasi jawaban per revisi, snapshot di tiket lamaran, ApplyForm dan pembuat pertanyaan admin.', 'check, integration, e2e'],
  ['Eligibility', 'Tidak ada gerbang akun sosial sebelum melamar.', 'Skema fisik tidak punya penanda verifikasi.', 'Akun terverifikasi = respons formulir yang dipetakan HQ (mapped_user_id); 409 ACCOUNT_REQUIRED dan BELOW_MIN_FOLLOWERS; alasan tampil di detail.', 'check, integration, e2e'],
  ['Konkurensi', 'Brief diubah saat KOL mengisi form.', 'Jawaban bisa dikirim ke versi form yang berbeda.', 'brief_revision wajib cocok, 409 BRIEF_CHANGED, UI memuat ulang dan KOL mengisi ulang.', 'e2e: brief diterbitkan ulang di tengah form'],
  ['Tipe', 'Properti reject ganda di kolPilotApi.ts dan klaim tipe bersih yang tidak terbukti.', 'tsc proyek berhenti di error sintaks lama sebelum pemeriksaan semantik.', 'Konfigurasi strict khusus modul KOL; properti ganda dihapus.', 'tsconfig.kol.json'],
  ['Model', 'Kunci pertanyaan dari label beraksen salah (u_ni_code).', 'Normalisasi NFKD memisahkan aksen lalu diganti garis bawah.', 'Diakritik dibuang sebelum slug.', 'adapter.test.ts'],
  ['DDL turunan', 'File SQL t_cineva_* hilang dari checkout; layanan tidak bisa diuji di DB.', 'Tiga file 01/02/99 tidak ada.', 'Disusun ulang dari repository.mjs, run_trial.cjs, dan catatan desain; header "DERIVED, NOT AUTHORITATIVE".', 'run_trial 19/19, service.test 10/10'],
  ['DDL turunan', 'deposit_forfeited ditebak tinyint(1); insert pembatalan gagal (500) di route.', 'Service menyimpan nominal rupiah, bukan penanda.', 'Kolom menjadi bigint unsigned; uji DDL saja tidak menangkapnya, tes layanan menangkapnya.', 'service.test.mjs #8'],
  ['Jembatan', 'Assignment hasil konfirmasi di pilot tidak masuk Campaign Operations; flow 12 langkah terputus.', 'Dua modul memakai tabel dan repository berbeda.', 'Jembatan opt-in: campaign saat publish, assignment saat konfirmasi, satu transaksi, ID deterministik, kesepakatan di snapshot lamaran, rencana deliverable bertenggat.', 'bridge.cjs, check.cjs, e2e'],
  ['Validasi', 'Tanggal mustahil (2026-13-40) menghasilkan 500.', 'Date#toISOString melempar RangeError untuk tanggal tidak valid.', 'Validitas diperiksa sebelum toISOString; pola sama di cineva-campaigns/service.mjs belum diubah.', 'check.cjs'],
  ['Budget campaign', 'Plafon dan realisasi tidak dibedakan; sisa budget dan margin tidak terlihat; plafon tidak ditegakkan.', 'Hanya fee per assignment yang dimodelkan.', 'budget.ts, BudgetPanel, penjaga plafon di repository (naik ditolak, turun diizinkan), privasi Creator.', 'budget.test.ts, e2e'],
  ['Alat e2e', 'Langkah e2e macet acak.', 'waitForFunction berpolling rAF tidak berjalan di tab latar headless; SSE terbuka menghabiskan 6 koneksi per host.', 'polling 100 ms, bringToFront, stub SSE 204.', 'e2e_ui.cjs, e2e_server.cjs'],
];

const OPEN = [
  ['Verifikasi akun mandiri oleh KOL (kini hanya pemetaan oleh HQ) dan eligibility untuk platform selain Instagram/TikTok', 'Spesifikasi layar Detail Job', 'Tidak ada sumber verifikasi lain di skema fisik.'],
  ['Undangan per kreator (visibility private)', 'Spesifikasi katalog', 'Tabel undangan memerlukan skema fisik terverifikasi.'],
  ['Niche dan jadwal ketersediaan pelamar di antrean admin (kini nama, akun, pengikut, dan jawaban form)', 'Spesifikasi antrean admin', 'Perlu keputusan data profil yang boleh tampil.'],
  ['Formulir revisi brief belum memuat nilai brief terakhir', 'Kenyamanan admin', 'Perlu endpoint baca brief untuk admin.'],
  ['Posisi gulir daftar tidak dipulihkan saat kembali dari detail', 'Spesifikasi navigasi', 'Filter sudah dipulihkan lewat URL.'],
  ['Tab Fee dan Profil; draft, review, laporan live, pencairan', 'PE-03 dan PE-04', 'Paket berikutnya.'],
  ['PWA: manifest, ikon, service worker, uji iOS/Android terpasang', 'PE-05', 'Paket berikutnya.'],
  ['Skema induk asli (user, m_company, user_permission, user_t_program_access)', 'Verifikasi', 'Hasil DB memakai fixture ringkas dari metadata baseline, bukan DDL resmi.'],
  ['Grant kol.apply, kol.approve, kol.publish dan env CINEVA_KOL_TENANT_ID, CINEVA_KOL_PROGRAM_ID, CINEVA_KOL_PERMISSION_MODULE', 'Aktivasi pilot', 'Wajib sebelum pilot pengguna nyata.'],
  ['EXPLAIN katalog pada 100.000 tiket; beban paralel', 'Performa', 'p95 < 63 ms pada 10.000 job di PC pengembangan, satu pemanggil.'],
  ['Budget campaign belum tersimpan di backend (API percobaan menolaknya); rumus pendapatan dan margin serta arti "budget 25jt" menunggu konfirmasi pengguna', 'Langkah 2 flow admin', 'Marketing dan nilai produk tidak dihitung kecuali dicentang.'],
  ['DDL t_cineva_* adalah rekonstruksi turunan (tipe dan panjang kolom inferensi), belum disetujui pemilik dan belum diuji di MySQL 8.0.20', 'Verifikasi', 'Bila file asli ditemukan, bandingkan lalu buang rekonstruksi.'],
  ['Menyambungkan assignment pilot ke Campaign Operations (tabel penaut belum dirancang)', 'Prasyarat flow 12 langkah', 'Kini bisa diuji di DB sekali pakai karena DDL turunan tersedia.'],
  ['Tombol Coba lagi tetap muncul pada galat 403/404 yang tidak berubah dengan mencoba ulang', 'Kualitas UI', 'Perbaikan kecil.'],
  ['Jalur legacy JobPICController.approveApplicant tidak mengisi platform_target', 'Kompatibilitas', 'Rusak di strict mode; perlu keputusan pemilik.'],
];

const ENV = [
  ['DB sekali pakai', 'MySQL 8.4.3 (binary Laragon) di 127.0.0.1:3307, strict mode, utf8mb4_unicode_ci. Datadir di scratchpad sesi. Layanan MySQL80 di port 3306 tidak disentuh.'],
  ['Reset DB', 'node 3.Knowledge/scripts/kol_pilot_2026_12_01/dev_db.cjs reset (hanya loopback, menolak port 3306).'],
  ['Harness API', '3.Knowledge/scripts/kol_pilot_2026_12_01/e2e_server.cjs (loopback 3470, JWT asli, config/db dialihkan ke DB sekali pakai, stub endpoint shell HOTS).'],
  ['Rollback kode', 'Hapus route /publish-job, /open-jobs, /open-jobs/:job_id, /my-applications, /admin-jobs, /admin-applicants/:job_id, /reject-applicant dan handler terkait di CinevaApplications.js; hapus route /kol/* di App.tsx dan folder features/cineva-kol. Handler legacy tidak diubah.'],
  ['Rollback data', 'Tidak ada migrasi dan tidak ada DDL pada database bersama; seluruh uji memakai DB sekali pakai.'],
  ['Batas verifikasi', 'Dijalankan di PC pengembangan dengan koneksi loopback; belum di server deployment dan belum dengan pengguna nyata.'],
];

const sheet = (rows, widths) => { const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = widths.map(wch => ({ wch })); return ws; };
const workbook = XLSX.utils.book_new();
const total = RESULTS.reduce((sum, row) => sum + row[1], 0);
XLSX.utils.book_append_sheet(workbook, sheet([
  ['Cineva KOL Pilot: verifikasi UI, API, dan database'], ['1 Desember 2026 · PC pengembangan · data sintetis'], [],
  ['Ringkasan', 'Nilai'],
  ['Total pemeriksaan lulus', total], ['Total gagal', RESULTS.reduce((sum, row) => sum + row[2], 0)],
  ['Alur yang diverifikasi', 'Admin terbitkan job → KOL temukan dan lamar → admin konfirmasi atau tolak dengan alasan → KOL melihat slot atau alasan'],
  ['Catatan penting', 'DB memakai fixture induk yang disederhanakan dan bukan DDL resmi; hasil perlu dicocokkan dengan skema fisik HOTS.'],
], [34, 110]), 'Ringkasan');
XLSX.utils.book_append_sheet(workbook, sheet([['Suite', 'Lulus', 'Gagal', 'Perintah', 'Lingkup'], ...RESULTS], [34, 8, 8, 62, 90]), 'Hasil uji');
XLSX.utils.book_append_sheet(workbook, sheet([['No', 'Skenario e2e browser'], ...e2eSteps.map((name, index) => [index + 1, name])], [6, 120]), 'Skenario e2e');
XLSX.utils.book_append_sheet(workbook, sheet([['Area', 'Temuan', 'Penyebab', 'Perbaikan', 'Bukti'], ...FINDINGS], [14, 52, 60, 62, 30]), 'Temuan dan perbaikan');
XLSX.utils.book_append_sheet(workbook, sheet([['Celah atau pekerjaan terbuka', 'Acuan', 'Catatan'], ...OPEN], [86, 28, 70]), 'Terbuka');
XLSX.utils.book_append_sheet(workbook, sheet([['Topik', 'Keterangan'], ...ENV], [20, 150]), 'Lingkungan dan rollback');
const out = path.join(root, '3.Knowledge/reports/KOL_Pilot_Verification_2026_12_01.xlsx');
XLSX.writeFile(workbook, out);
console.log(JSON.stringify({ out: path.relative(root, out), sheets: workbook.SheetNames, e2eSteps: e2eSteps.length, totalPassed: total }));
