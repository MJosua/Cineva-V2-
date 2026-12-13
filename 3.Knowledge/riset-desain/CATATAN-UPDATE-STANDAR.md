# Catatan Lanjutan: Update Standar Desain (13 Des 2026)

Status (13 Des malam): riset, panduan, standar, tahap 1 kode, revisi bentuk/shadow, kartu job, dan kartu Album **selesai**. Knowledge disinkronkan: `PANDUAN-DESAIN.md` adalah sumber nilai yang berlaku (bagian 10 mendaftar yang usang), berkas riset 00–06 dan dokumen arsitektur lama diberi banner status. Skill `.claude/skills/cineva-design` memuat katalog D1–D24.

## Sudah selesai
- `PANDUAN-DESAIN.md`: panduan gabungan. Keputusan D1–D4 sudah dijawab (bagian 8).
  - **D1:** skala HIG "Mac+" (Body 14) di desktop, skala iPad (Body 17) di layar sentuh.
  - **D2:** font sistem ala Apple. Ini sengaja menggantikan Bricolage/Instrument pilihan klien.
  - **D3:** tombol gaya Apple penuh (Filled/Tinted/Gray/Plain). Bentuk kapsul dibatalkan pengguna 13 Des malam; diganti radius konsentris 10/6.
  - **D4:** skill `apple-design` v1.2.2 (MIT, ditinjau, tanpa skrip) dipasang di `.claude/skills/apple-design` (di root repo Cineva-V2-).
- Standar resmi `3.Knowledge/architecture/ui_ux_simplification_mobile_standard_2026_12_10.md` sekarang punya **bagian 3C (V1–V10)** dan 4 butir checklist baru.
- `AGENTS.md` menunjuk ke 3C, panduan ini, dan skill `apple-design`.
- Indeks Knowledge dibangun ulang (`npm.cmd run knowledge:index`). Bagian 3C sudah bisa ditemukan lewat `knowledge:search`.

## Tahap 1 kode — selesai 13 Des 2026
Diverifikasi di preview pada 1440/1024/390, terang dan gelap. Konsol tanpa error baru, `tsc` bersih untuk berkas yang diubah.
- `cineva-vendor.css`: token `--cv-*` (tipe Mac+/iPad, font sistem, radius 10/12/16 (awalnya kapsul, lihat revisi di bawah), shadow espresso, fill Gray, hero). Skala tipe dibangkitkan `cineva-design/scripts/gen-type-scale.py`. `.uppercase` dimatikan. Tombol kapsul + outline menjadi Gray. Kartu 12px, naik saat hover. Satu hero gradasi espresso. Header kaca. **B1 beres**: selektor `.rounded-lg.border:is(.bg-card,.bg-white)`, karena `tailwind-merge` membuang `bg-card`. Garis emas pada semua kartu job dihapus.
- `CinevaProgram.tsx`: KPI HQ "Sisa pembayaran" sekarang dalam Rupiah. Disclaimer "data demo terpisah" dihapus. Ada `CreatorGreeting` di dashboard Creator.
- `JobCards.tsx`: filter tidak lagi terbungkus di desktop. `SummaryCards.tsx`: angka uang lebih besar.
- Hasil ukur: teks 12px turun dari 57% ke 0%. Kartu gelap `rgb(35,30,26)`, tidak lagi navy.
- Sapaan `greetingFor`: pagi <11, siang <15, sore <18, malam (WIB). Nama kreator belum ada di data demo, jadi sapaan tanpa nama.

### Revisi pengguna (13 Des, malam)
- Kapsul di dalam kartu 12px dinilai tidak konsisten. Diganti radius konsentris: kontrol 10px, tab 6px (`--cv-radius-control`, `--cv-radius-inner`).
- Shadow tidak terlihat. Sekarang ada `--cv-shadow-0/1/2/inset/cta`, dengan versi gelap (bayangan pekat + tepi atas terang). Cincin fokus keyboard dipulihkan.
- KPI Rp di 390 keluar kartu. Sekarang memakai baris penuh di HP.

### Kartu job "thumbnail = palet" (13 Des, malam)
- Keputusan pengguna: gabungan Today (daftar utama) dan Wallet (daftar sekunder), unggah + fallback. Prototipe tiga arah ada di `riset-desain/kartu-job-arah/index.html`.
- Kode: `jobPalette.ts` (ekstraksi palet, fallback client, kompres WebP ≤480px), `JobVisualCards.tsx`, `JobCards.tsx` (job aktif → Today, selesai/arsip/kalender → Wallet), `JobEditor.tsx` (field Thumbnail), `model.ts` (`thumbnail?`, `palette?`; view model, bukan DB), CSS `.cv-today/.cv-wallet/.cv-glass/.cv-chip/.cv-job-art` di adapter.
- Diverifikasi: unggah 640×400 menjadi 3 KB WebP, kartu berubah ke hue 201, tersimpan. Diperiksa di 1280/390, terang dan gelap, tanpa overflow. `tsc` bersih untuk berkas yang diubah. Selektor `job-card`, heading judul, dan tombol "Buka detail" sengaja dipertahankan.
- **E2E (13 Des):** `scripts/cineva_job_cards_2026_12_13/e2e.mjs` **lulus 11/11**: Today/Wallet, fallback client, kontras ≥ 4.5:1, klik + keyboard, unggah + reload, tolak non-gambar, hapus gambar, kalender, arsip/pulihkan, 390 + gelap, tanpa exception. Hasil di `reports/cineva_job_cards_2026_12_13/`.
- E2E lama `dual_product_2026_10_18`: 7 cek pertama lulus, termasuk semua yang memakai kartu. Selektor yang usang diperbarui: heading ganda di kartu langkah berikutnya, label "Catat pembayaran (Rp)", tanggal bentrok mengikuti seed Des 2026, dan tombol "Siapkan draft jadwal". Cek ke-8 (Cineva Assistant) masih gagal karena layar Assistant sudah didesain ulang lebih dulu (judul draft dan tanggal acuan berubah). Penyebabnya bukan kartu job; perlu ditulis ulang terpisah.
- **E2E lama diperbarui (13 Des, lanjutan): `dual_product_2026_10_18/e2e.mjs` lulus 19/19, exit 0** (dua kali berturut-turut, Chrome lokal, hasil di `reports/dual_product_rerun_2026_12_13/`). Yang diubah hanya selektor dan data uji (tiap perubahan diberi komentar), tanpa mengubah perilaku app: (1) Assistant: judul draft kini `h3` "Shoot Navi Cafe", "besok" dihitung dari `creatorReferenceClock` 7 Des → `2026-12-08 10:00`. (2) Judul job tampil ganda (kartu langkah berikutnya, daftar Today, sorotan Pengingat) → `.first()`. (3) Tombol paket "Simulasikan Pro" → "Aktifkan Creator Pro". (4) Kalender: E2E Pro job diberi jadwal `2026-12-08T14:00` supaya tetap 2 job/hari bersama draft Assistant. (5) Copy "Penyimpanan dummy/lokal browser gagal". Cek Starter limit dan Reload 6.100.000 lulus tanpa diubah.
- ~~Temuan untuk app: default jadwal `2026-10-19T14:00` di `JobEditor.tsx`~~ — diperbaiki, lihat bagian Album di bawah.
- Menjalankan E2E di mesin ini: Playwright tidak ada di repo. Pasang `playwright-core` di folder sementara, set `NODE_PATH` ke node_modules-nya (dengan alias `playwright`), dan `CINEVA_TEST_CHROMIUM` ke Chrome lokal.
- Belum: thumbnail contoh di seed demo, unggah ke backend asli (nanti URL, bukan data URL), dan penamaan ulang `--p-*` bila palet dipakai di detail job.

### Kartu entitas "Album" + tanggal default (13 Des, malam)
- Permintaan pengguna: kartu di menu lain yang polos diberi bentuk opsi A. Diterapkan ke Brand & clients, kartu campaign (Campaign operations / Assignment campaign), Pembayaran (HQ + Creator), Pengingat, Paket layanan, dan Paket Creator. Kartu alat (estimator, form Assistant, metrik laporan, kalender, konfigurasi tarif) sengaja tetap standar.
- Kode: `albumProps()`, `initialsOf()`, `tierPalettes` (`jobPalette.ts`), CSS `[data-cineva-album]` di adapter.
- Bug tanggal default diperbaiki: `referenceClock` + `defaultScheduledAt()` di `model.ts`, job baru default besok 14.00 WIB (`2026-12-08T14:00`).
- Verifikasi: tangkapan layar headless 1280/390, terang dan gelap, tanpa overflow dan tanpa exception. E2E kartu 11/11, E2E lama 19/19.

### Hierarki standar + D:/Standard (13 Des, malam)
- Standar HOTS bersama `D:/Standard/hots-design-standards` dipelajari. Yang diadopsi dan yang diganti vendor dicatat di PANDUAN bagian 11, standar 3C, dan skill `cineva-design` (bagian Hierarki + 2 butir checklist).
- Ditambahkan ke `D:/Standard`: `README.md` (hierarki dan alur standardisasi), `hots-design-standards/references/visual-craft-lessons.md` (pelajaran umum), `references/vendor-cineva.md`, salinan skill `cineva-design` dan `apple-design`. `SKILL.md` HOTS hanya ditambah satu butir dan satu baris indeks; versi sebelumnya ada di `D:/Standard/_archive/`.
- Tidak menyentuh `D:/Kantor` maupun `D:/Kantor-Brain`.
- Atas permintaan pengguna, isi `D:/Standard` disalin ke repo di `3.Knowledge/standard/` (termasuk SKILL HOTS; pengguna memilih memasukkannya walau repo publik). Skill tidak diduplikasi; tetap di `.claude/skills/`.

## Langkah berikutnya (perubahan kode)
Yang sudah selesai dicoret dari daftar ini; sisanya berurutan menurut `05-audit-app.md` bagian 6 (status per temuan ada di banner berkas itu):
1. **Token spasi** (M1): 4/8/12/16/24/32/48 sebagai `--cv-space-*`, lalu buang padding ad-hoc.
2. **Varian tombol Tinted/Plain** dan **varian terpilih** untuk chip dan tanggal kalender (B3, V4).
3. **≤ 4 ukuran font per layar**: audit ulang dengan `cineva-design/scripts/measure.js`.
4. **Delete Test** per layar: deskripsi, identitas dobel, catatan demo, bahasa campur (M5, M8, M9).
5. **Kartu di dalam kartu** di detail campaign (M4), lalu bar bawah HP dan alur daftar → detail campaign (K20).
6. Kartu job: thumbnail contoh di seed demo; unggah ke backend asli (URL, bukan data URL); palet di halaman detail job.
7. Blocker demo dari `06-audit-demo.md` yang belum dicek ulang: angka uang di 1024px, logo dan tombol Keluar di varian Ops Today.
8. Usulan upstream (tidak boleh diubah dari Cineva): `dark:bg-gray-800` di `packages/ui-kit/.../card.tsx`, teks header < 12px dan tombol "Tema gelap" di `AppLayout`.

## Catatan
- Pakai skill `apple-design` dalam **mode Review**. Aksen biru Apple diganti espresso, dan copy tetap bahasa Indonesia.
- Berkas berbahasa Portugis dari skill (`pt-br-copy.md`, `exemplo.html.md`) sengaja tidak disalin. `SKILL.md` masih menyebutnya, dan ketiadaannya aman diabaikan.
