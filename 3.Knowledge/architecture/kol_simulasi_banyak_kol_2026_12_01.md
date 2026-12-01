# Simulasi banyak KOL mengambil job sampai pencairan (1 Desember 2026)

Skrip: `3.Knowledge/scripts/kol_pilot_2026_12_01/simulation.cjs` (reset database uji sekali pakai, handler pilot asli, service Campaign Operations asli).
Jalankan: `node --experimental-strip-types 3.Knowledge/scripts/kol_pilot_2026_12_01/simulation.cjs` (opsional `SIM_SEED=<angka>`).
Keluaran: `3.Knowledge/reports/KOL_Simulasi_Banyak_KOL_2026_12_01.xlsx` (sheet Ringkasan dan Per KOL).

## Dasar data
Profil KOL sintetis (bukan orang sungguhan) mengikuti distribusi form pendaftaran di workbook CIMOL BOJOT AA: followers median sekitar 10K, tier Nano/Micro/Macro, niche Foodies/Lifestyle/Reviewer, domisili Bekasi/Jakarta/Depok, akun TikTok dan Instagram. Alur kerja di workbook (visit, storyline, preview draft, revisi, caption, link posting, insight H+7, rekening) dipetakan ke deliverable draft, posting, insight, dan pencairan.

## Skenario
1. Admin menerbitkan dua job: TikTok (kuota 12, minimal 1.000 followers, fee Rp350.000) dan Instagram (kuota 8, minimal 5.000, fee Rp500.000), keduanya dengan form dinamis dan rencana deliverable.
2. 48 KOL membuka katalog, mengambil job pertama yang memenuhi spesifikasi, dan melamar dalam gelombang paralel. Ada yang tidak punya akun terverifikasi, followers kurang, akun kembar (tiga pasangan), dan jawaban form salah lalu dibetulkan.
3. Admin menerima sesuai kuota dan menolak sisanya dengan alasan terbaca (niche tidak sesuai, konten kurang cocok, kuota penuh).
4. KOL yang diterima mengirim link draft; admin mereview tiap link: disetujui, atau diminta revisi lalu draft kedua disetujui (persetujuan klien dan owner wajib keduanya). Ada KOL yang tidak mengirim draft, dan ada yang berhenti sebelum posting.
5. Yang selesai posting dan insight mengajukan pencairan; Finance mencatat pembayaran. Pencairan ditolak (`PAYOUT_GATE_CLOSED`) untuk yang belum posting atau insight.
"Poin" diperlakukan sebagai fee yang disepakati: sistem tidak punya buku poin terpisah.

## Hasil (seed bawaan)
48 KOL (27 Nano, 21 Micro): 10 ditolak sistem (9 tanpa akun terverifikasi, sisanya followers kurang), 3 akun kembar ditolak `DUPLICATE_ACCOUNT`, 35 masuk antrean. Admin menerima 18 (10 TikTok, 8 Instagram; tidak pernah melebihi kuota), menolak 17 (8 karena kuota penuh). Draft terkirim 14, 4 diminta revisi, 14 disetujui; 13 posting dan insight (rata-rata ER views 8,04%) dan 13 dicairkan, total Rp5.150.000. Lima percobaan pencairan sebelum syarat terpenuhi ditolak. Invarian lolos: kuota, satu assignment per KOL, tidak ada pencairan tanpa posting, jumlah buku pembayaran sama dengan yang dicatat Finance, dan KOL tidak bisa membuka assignment KOL lain. Lima seed berbeda semuanya lolos.

## Temuan: deadlock lamaran paralel (diperbaiki)
Simulasi menemukan `ER_LOCK_DEADLOCK` pada `takeJob` saat KOL melamar dua job berbeda bersamaan. Penyebab: `data_t_job_pickup` tidak punya kunci unik, sehingga pembacaan `FOR UPDATE` untuk "sudah melamar" di REPEATABLE READ memegang gap lock yang melintasi batas job. Perbaikan: transaksi lamaran dijalankan di READ COMMITTED (`command(..., { isolation })`), dan pembacaan cek ganda tidak mengunci. Konsekuensi: dua kembaran yang melamar pada detik yang sama masih bisa lolos keduanya (admin tetap melihat keduanya). READ COMMITTED mensyaratkan `binlog_format=ROW` bila binlog aktif (bawaan MySQL 8); periksa di server produksi sebelum rilis. `approveApplicant` dan `rejectApplicant` belum diubah.

## E2E UI untuk lapor kerja, review link, dan pencairan (2 Desember 2026)
`e2e_ui.cjs` kini 30 langkah (sebelumnya 24). Enam langkah baru berjalan di UI Campaign Operations (`cineva-preview.html`, repositori dummy lokal yang dipakai bersama oleh rute HQ dan Creator lewat localStorage):
1. Penguncian tahap: creator mengirim draft setelah tahap Drafting tertutup dan ditolak dengan pesan "Hubungi PIC campaign untuk membuka ulang" (kalender seed bertanggal Oktober 2026, jadi seluruh tahap tertutup).
2. HQ (PIC) membuka ulang tahap Drafting, Posting, dan Insight dengan alasan dan persetujuan klien, lalu menetapkan fee talent Rp100.000.
3. Creator mengirim link draft; HQ meminta revisi dengan catatan; creator melihat catatan dan mengirim ulang.
4. HQ menyetujui QC (tombol tertutup sampai persetujuan client dan owner dicentang keduanya).
5. Creator mengisi link posting dan insight, lalu mengajukan payout.
6. HQ (Finance) mencatat payout dengan referensi bukti; creator melihat "Cash sudah dibayar Rp100.000".
Catatan: jalur ini memakai data dummy di browser, bukan database pilot; kerumunan KOL dan API nyata dicakup `simulation.cjs`. Akibat penjaga tahap, demo preview kini menolak aksi creator sampai HQ membuka ulang tahapnya.

### Cacat yang ditemukan e2e (diperbaiki)
`paymentGate.ts` menganggap deliverable tanpa `outputOwner` eksplisit sebagai milik Creator, sedangkan `ExecutionPanel` menganggapnya milik brand bila tidak wajib posting. Creator tidak pernah memenuhi syarat "Semua deliverable Creator sudah disetujui QC" pada data seperti seed (checkout produk dibayar brand), sehingga payout terkunci selamanya. Kini keduanya memakai `deliverableOwner`; tes ada di `paymentGate.test.ts` (jalankan dengan `node --experimental-strip-types --test`, tidak ikut `test:campaigns`).

## UI KOL dan admin terhubung ke API Campaign Operations (2 Desember 2026)

Layar baru di `/kol` memakai data nyata (database pilot) lewat API `/api/cineva/v1`, bukan repositori dummy:
- **KOL**: Job Saya > Aktif > kartu job membuka `WorkScreen` (`/kol/mine/:applicationId`): kirim link draft, lihat catatan revisi, kirim ulang, catat posting dan insight (angka tak terbaca ditolak, tidak dihitung 0), ajukan pencairan (syarat tampil sebagai daftar centang), lihat fee lunas dan bukti.
- **Admin**: tab Review (`ReviewDesk`, `/kol/admin/review`): pilih campaign, buka link draft, minta revisi (catatan wajib) atau setujui (dua persetujuan, client dan owner, wajib dicentang), lalu catat pencairan Finance dengan referensi bukti.
- Id assignment = `pickup-<application_id>` (dari jembatan pilot). File: `cineva-kol/kolWorkModel.ts`, `kolWorkApi.ts`, `WorkScreen.tsx`, `ReviewDesk.tsx`.
- **Prinsipal**: `2.Backend/Integrated-API/config/cinevaKolPrincipal.mjs` memetakan token HOTS ke `{userId, programId, companyId, product}` dengan aturan membership yang sama dengan handler pilot (`kol.publish` atau `kol.approve` = hq; `kol.apply` saja = creator; selain itu ditolak). Pengaktifan: `CINEVA_CAMPAIGNS_ENABLED=1`, `CINEVA_PRINCIPAL_FACTORY=cinevaKolPrincipal.mjs`, plus `CINEVA_KOL_PROGRAM_ID`, `CINEVA_KOL_PERMISSION_MODULE`, `CINEVA_KOL_TENANT_ID`, dan tabel `t_cineva_*` di database yang sama. Proses Node butuh `--experimental-strip-types` karena service mengimpor paket TypeScript bersama.
- **E2E**: `e2e_ui.cjs` 36 langkah; enam langkah baru berjalan di database nyata (KOL Satu dan admin): buka slot, kirim draft, revisi, persetujuan ganda, posting dan insight (dengan validasi), pengajuan dan pencatatan pencairan, dan KOL lain tidak bisa membuka slot (404 dalam kata-kata). `e2e_server.cjs` memasang router campaign asli. Tanggal yang dibandingkan dengan "hari ini" memakai WIB (`wibDay`), karena antara 00.00 dan 07.00 WIB tanggal UTC masih kemarin.
- **Belum**: sanksi telat 2-10% dari fee (catatan client 2 Desember) belum dimodelkan di layar ini; pencairan otomatis sesuai format contoh Finance menunggu contoh; layar KOL belum meminta izin submit terlambat (API `late-requests` sudah ada).
