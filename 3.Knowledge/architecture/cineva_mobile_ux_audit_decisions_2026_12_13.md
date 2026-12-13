# Catatan Keputusan Audit Mobile UX Cineva HOTS (13 Desember 2026)

> **Status (13 Des 2026, malam):** K28 (usulan radius) **sudah diterapkan** dengan nilai 6/10/12/16, tanpa squircle. Teks minimal kini 13px (`text-xs` dinaikkan). Kartu "Berikutnya" kini hero bergradasi dengan shadow-2; garis emas tinggal di satu KPI sorotan dan tier Populer; kartu paket kini Album. Keputusan K lain tetap berlaku. Nilai yang berlaku ada di `3.Knowledge/riset-desain/PANDUAN-DESAIN.md` dan standar 3C.


Status: **diterapkan di working tree, belum di-commit.**

Acuan:
- [ui_ux_simplification_mobile_standard_2026_12_10.md](ui_ux_simplification_mobile_standard_2026_12_10.md), standar proyek: target sentuh 44px, viewport 390×844, nol overflow horizontal.
- WCAG 2.2 AA.
- Pedoman platform Android/Apple.
- Studi NN/g tentang navigasi tersembunyi.

Lingkup: hanya file khusus Cineva di `1.Frontend/HOTS/src/features/cineva-*`, `creator-space`, `cineva-preview.html` dan `cineva-vendor.css`. Paket bersama (`1.Frontend/packages/*`, `src/components/ui/*`, `AppLayout.tsx`) **tidak** diubah, sesuai aturan AGENTS.md: presentasi Cineva berada di adapter tema vendor.

## Cara kerja dan sumber bukti

| Tim | Yang dilakukan |
|---|---|
| Penilai | Audit otomatis di browser (390×844) pada 26 layar (13 HQ, 13 Creator), plus review kode terhadap standar. |
| User | Uji manual visual sebagai staf HQ dan kreator di layar HP. |
| Desainer | Menyusun spesifikasi perbaikan dan mengoreksi diagnosis yang keliru. |
| Programmer | Tiga paket kerja dengan kepemilikan file terpisah (WP1 shell/tema, WP2 dashboard/kalender, WP3 campaign/form). |

Setiap baris "Diubah menjadi" di bawah sudah dicocokkan dengan `git diff` working tree pada 13 Desember 2026.

### Hasil audit otomatis 390px: sebelum dan sesudah

| Ukuran | Sebelum | Sesudah |
|---|---|---|
| Overflow horizontal | 0 di semua layar | 0 di semua layar |
| Target < 24px (WCAG 2.5.8) | `hq/calendar` 12 (sebagian input tersembunyi Radix, false positive); checkbox 13×13 di `hq/campaigns` | 0 di semua layar |
| Target < 44px (standar proyek) | `hq/calendar` 14, ditambah banyak di layar campaign | 1 per layar: tombol "Tema gelap" di header `AppLayout` (paket bersama, tidak diubah) |
| Input dengan font < 16px | `hq/campaigns` 9, `creator/campaigns` 2, layar support 2, estimator 1, assistant 1 | 0 |
| Teks < 12px | `hq/campaigns` 12 node | 2–3 per layar, berasal dari header `AppLayout` (paket bersama) |
| Label bahasa Inggris di `main` (Running/Wait Pay/Paid/Partial/Unpaid) | ada | 0 |

---

## Kasus keputusan

Setiap kasus berisi: temuan beserta buktinya → alasan diubah → diubah dari → menjadi → untuk apa.

### K1. Navigasi HP hanya lewat hamburger
- **Temuan:** semua 13 tujuan per produk tersembunyi di drawer. Tim user harus membuka drawer untuk hampir semua tugas. Skor navigasi dari tim penilai: 3/10.
- **Alasan:**
  - NN/g (179 partisipan): navigasi tersembunyi di mobile dipakai 57%, navigasi kombinasi (terlihat + tersembunyi) 86%.
  - Android merekomendasikan bar navigasi berisi 3–5 tujuan.
  - Apple: tab bar untuk navigasi, bukan aksi.
- **Dari → menjadi:**
  - Komponen baru `CinevaBottomNav.tsx`: maksimal 4 item `primary` plus slot "Menu" yang membuka drawer.
  - Hanya tampil di bawah `md` dan memakai `aria-current`.
  - Item aktif ditandai garis atas, jadi tidak hanya mengandalkan warna.
  - Memakai `pb-[env(safe-area-inset-bottom)]`.
  - `NavItem` di `navigation.ts` mendapat field `primary?` dan `shortLabel?`.
- **Untuk apa:** tugas harian bisa dijangkau dengan satu ketukan, tanpa membuka drawer.
- **Status:** **belum aktif.** Pemilihan 4 tujuan per produk adalah keputusan produk dan masih ditandai `TODO(human)` di `navigation.ts`. Selama belum ada item `primary`, komponen ini tidak merender apa-apa dan padding bawah tidak ditambahkan.

### K2. Ring fokus emas hampir tidak terlihat
- **Temuan:** outline fokus `#c8922a` di latar terang kontrasnya sekitar 2,5:1.
- **Alasan:** WCAG 1.4.11 (kontras non-teks) mensyaratkan minimal 3:1.
- **Dari → menjadi:**
  - `--ring: 38 72% 44%` menjadi `28 46% 30%` (sekitar 7:1 di latar terang).
  - Outline 2px `--cineva-gold` menjadi outline 2px `hsl(var(--primary))` plus halo emas 4px.
  - Aturan fokus diperluas ke `a`, `[role=checkbox]`, `[role=tab]` dan `[tabindex]`.
- **Untuk apa:** pengguna keyboard bisa melihat posisi fokus. Warna emas tetap ada sebagai aksen merek.

### K3. Checkbox jadi batang tipis dan tinggi
- **Temuan:** checkbox Radix di Resource Scheduler tampil seperti batang vertikal.
- **Diagnosis yang dikoreksi desainer:** penyebabnya **bukan** `ResourceScheduler`, melainkan aturan vendor `main button{min-height:44px}` yang ikut meregangkan `<button role="checkbox">`.
- **Dari → menjadi:**
  - Aturan min-height tombol (pointer coarse dan ≤768px) sekarang mengecualikan `role=checkbox/switch/radio`. Nilainya 2.75rem (sebelumnya 44px dan 2.5rem).
  - Checkbox dan radio dibuat 1.25rem dengan `accent-color`.
  - Target sentuh dipindahkan ke baris `<label>`: `min-h-11` di `ResourceScheduler`, `ExecutionPanel` dan `StagePlanPanel`.
- **Untuk apa:** kotak centang kembali berbentuk kotak, dan area sentuhnya tetap 44px lewat label.

### K4. Kolom isian bikin iPhone zoom sendiri
- **Temuan:** 15 input/select dengan font < 16px tersebar di campaign, support, estimator dan assistant.
- **Alasan:** iOS Safari otomatis memperbesar halaman saat fokus ke field dengan font < 16px, sehingga layout bergeser.
- **Dari → menjadi:**
  - CSS vendor: di bawah 767px, `input` / `select` / `textarea` di `main` dan `[role=dialog]` mendapat `font-size:16px`.
  - Select `h-9`/`h-10` di campaign menjadi `h-11`: 12 di `ContentPlannerSheetPanel`, plus `CampaignDesk`, `StagePlanPanel`, `CampaignSourceDesk`, `ResourceScheduler` dan `JobDetail`.
- **Untuk apa:** halaman tidak melompat saat mengetik, dan semua kontrol setinggi 44px.

### K5. Tipe keyboard salah di form
- **Temuan:** WhatsApp dan telepon memakai keyboard teks; umur dan jumlah followers juga keyboard teks.
- **Dari → menjadi:**
  - `RegistrationDesk` (WhatsApp) dan `CreatorWorkflowPanel` (telepon penerima): `type="tel" inputMode="tel" autoComplete="tel"`.
  - Umur dan followers IG/TikTok: `inputMode="numeric"`.
- **Untuk apa:** keyboard angka langsung muncul, jadi pengetikan lebih cepat dan lebih sedikit salah ketik.

### K6. Kartu "Menunggu QC" tidak bisa diketuk
- **Temuan:** tim user (persona staf HQ) menyerah mencari item QC. Kartu di dashboard hanya menampilkan angka.
- **Alasan:** pola *information scent*: angka yang menuntut tindakan sebaiknya menjadi pintu ke tindakan itu.
- **Dari → menjadi:**
  - Kartu dibungkus `<Link>` ke `/hq/campaigns?tab=talent&filter=qc&campaign=<id>`. Campaign dipilih yang antrean QC-nya terbanyak.
  - Teks kartu sekarang "Terbanyak: <judul>" atau "Tidak ada antrean QC", plus "Buka antrean →".
  - `CampaignDesk` membaca `tab`, `campaign` dan `filter=qc` dari URL sebagai state awal. Filter mendapat opsi "Menunggu QC (n)" dan pesan khusus saat kosong.
  - Predikat `needsQc` disamakan dengan perhitungan `hqMonitoring`: draft `submitted`, atau storyline versi terakhir belum direview.
- **Untuk apa:** dari dashboard ke antrean QC cukup satu ketukan.
- **Verifikasi browser:** mengetuk "Buka antrean →" membuka tab Talent dengan filter "Menunggu QC (1)" dan "Campaign Vape Liquid IC 100".

### K7. Kalender selalu terbuka 19 Oktober
- **Temuan:** kalender HQ dan Creator terbuka di Oktober 2026 dan kembali ke sana setiap dikunjungi, padahal data seed sudah dipindah ke Desember.
- **Diagnosis:** nilai tetap `'2026-10'` / `'2026-10-19'` di `CalendarView.tsx`, dan `'2026-10-19T10:00'` di `ResourceScheduler.tsx`.
- **Dari → menjadi:**
  - Default ke hari ini dalam WIB (`Intl.DateTimeFormat` dengan zona `Asia/Jakarta`).
  - Tanggal yang dipilih disimpan di `sessionStorage` (`cineva_calendar_day`), dengan validasi tanggal.
  - Tombol bulan sebelumnya/berikutnya (44×44, ber-aria-label) dan tombol "Hari ini".
  - Nama bulan dalam bahasa Indonesia dengan `aria-live`.
  - Input `Bulan kalender` tetap ada karena dipakai skrip e2e. Tanggal dipotong ke hari terakhir bulan tujuan bila perlu.
  - Hitungan job per hari `text-[10px]` menjadi `text-xs`.
- **Untuk apa:** kalender langsung menunjukkan hari kerja yang relevan, dan pilihan tanggal tidak hilang saat pindah halaman.
- **Verifikasi browser:** kalender terbuka di Desember 2026 dengan tanggal 13 terpilih.

### K8. Label status campur bahasa Inggris
- **Temuan:** Running / Wait Pay / Done / Paid / Partial / Unpaid muncul di antarmuka berbahasa Indonesia.
- **Alasan:** heuristik Nielsen #2 (sesuai dengan bahasa pengguna) dan #4 (konsistensi).
- **Dari → menjadi:**
  - `model.ts`, hanya nilai label (key dan tipe tetap): Berjalan / Menunggu bayar / Selesai, dan Lunas / Sebagian / Belum dibayar.
  - Teks "Running & menunggu pembayaran" di kartu Job aktif dan "(Running / Wait Pay)" di Creator ikut diterjemahkan.
  - Badge diberi `whitespace-nowrap` di `JobCards` dan `CreatorViews`.
- **Untuk apa:** satu bahasa di seluruh layar.
- **Dampak:** lihat bagian "Dampak ke pengujian".

### K9. Angka rupiah terpotong di tengah
- **Temuan:** nilai uang di kartu ringkasan terbungkus ke baris baru di tengah angka pada layar 390px.
- **Dari → menjadi:** di `SummaryCards`, `break-words text-lg` menjadi `whitespace-nowrap tabular-nums text-base sm:text-lg xl:text-2xl`, dan grid 4 kolom mulai dari `xl` (sebelumnya `lg`).
- **Untuk apa:** angka uang tetap utuh dan digitnya sejajar.

### K10. Dashboard HQ terlalu panjang (8 KPI)
- **Temuan:** 8 kartu KPI berturut-turut. Standar proyek menetapkan 3–5 KPI dan progressive disclosure.
- **Dari → menjadi:**
  - `SummaryCards` di dashboard HQ dibungkus `<details>` "Ringkasan keuangan" yang tertutup secara default. Dashboard Creator tidak berubah.
  - Ditambahkan catatan "Campaign dan project produksi memakai data demo terpisah." Ini menjawab temuan bahwa angka dashboard dan campaign berbeda; data belum disatukan, lihat bagian "Ditunda".
- **Untuk apa:** yang terlihat pertama hanya 4 KPI operasional, sementara keuangan tinggal satu ketukan.

### K11. Kontrol demo bercampur dengan kerja nyata
- **Temuan:** tombol "Reset data lokal" ada di header. Kreator melihat pilihan "API Live (MySQL cineva_v2)" dan switcher akun.
- **Dari → menjadi:**
  - "Reset data lokal" dipindah ke `<details>` "Pengaturan demo" di akhir halaman (tetap tidak tampil di layar reference).
  - Blok sumber data di `CampaignSourceDesk` menjadi `<details data-testid="campaign-source">` tertutup, dengan ringkasan "Pengaturan demo · sumber data: …".
  - "Akun aktif" menjadi "Pengaturan demo · akun".
  - Di `ServiceDesk`, pemilih "Workspace dummy" diberi awalan "Demo:".
- **Untuk apa:** aksi destruktif dan teknis tidak bersaing dengan tugas utama (hukum Hick, pencegahan error).

### K12. Halaman campaign sangat panjang dan ada petunjuk hover-only
- **Temuan:** semua panel creator terbuka sekaligus. Tabel terpotong di HP. Petunjuk "Arahkan kursor…" tidak bisa dipakai di layar sentuh.
- **Dari → menjadi:**
  - Bila ada lebih dari 1 creator yang terlihat, panel per creator menjadi `<details>`. Hanya panel pertama terbuka, dan ada badge "Perlu QC".
  - Kolom pertama tabel di `RegistrationDesk` dan `CreatorWorkflowPanel` dibuat `sticky left-0`.
  - Petunjuk hover diganti menjadi "Detail tiap tahap ada di panel creator di bawah."
- **Untuk apa:** halaman lebih pendek, dan saat menggulir tabel ke samping nama creator tetap terlihat.

### K13. Target sentuh dan teks kecil di area campaign
- **Temuan:** link "All Data Drive" sekitar 20px. Ada `text-[10px]` / `text-[11px]` di `CampaignDesk`, `StageGantt`, `WorksheetExportMenu`, `ContentPlannerSheetPanel` dan `FinancePanel`. Tombol filter di `RegistrationDesk` memakai `size="sm"`.
- **Dari → menjadi:**
  - Link "All Data Drive" menjadi `inline-flex min-h-11`.
  - Semua `text-[10/11px]` menjadi `text-xs` (12px).
  - `size="sm"` dihapus dari tombol filter.
  - Input berkas dibungkus label "Pilih berkas" (44px) plus nama berkas atau "Belum ada berkas", di `StagePlanPanel`, `ContentPlannerSheetPanel` (2) dan `CreatorWorkflowPanel`.
  - Checkbox "Klien sudah menyetujui" kehilangan `aria-label="Disetujui klien"`, sehingga nama aksesibelnya sama dengan teks yang terlihat (WCAG 2.5.3).
- **Untuk apa:** semua kontrol memenuhi 44px, dan teks minimal 12px.

### K14. Header lipatan `<summary>` setinggi 20–24px
- **Temuan:** audit ulang setelah WP1–3 masih menemukan "Buka ulang tahap", "Catat perpanjangan waktu" (20px) dan "Konfigurasi tarif dummy" (24px). Juga link bergaya tombol `h-9`/`h-10` (40px).
- **Keputusan:** diperbaiki sekali di CSS vendor, bukan per file, supaya lipatan yang dibuat nanti ikut patuh.
- **Dari → menjadi:** di bawah 767px, `main summary { min-height: 2.75rem; padding-block: 0.625rem }` dan `main a.inline-flex:is(.h-9,.h-10) { min-height: 2.75rem }`.
- **Verifikasi browser:** semua summary dan tombol-tautan di dashboard HQ/Creator, campaign dan services terukur 44px.

### K15. Shell: drawer, pindah produk, scroll, loading, error
- **Temuan:**
  - Tombol tutup drawer 32px, item menu 32px.
  - "Beralih produk" hanya ada di HQ, jadi kreator tidak bisa kembali ke HQ.
  - Posisi scroll terbawa antar-halaman.
  - Loading dan error hanya berupa teks, tanpa cara mencoba lagi.
- **Dari → menjadi:**
  - Di `ProductSidebar`: tombol tutup `h-11 w-11`, toggle grup `min-h-11`, item menu `h-11` di HP (`md:h-8` di desktop).
  - "Beralih produk" tampil di kedua produk. Produk aktif mendapat `aria-current="page"`.
  - Di `CinevaProgram`: `scrollTo(0,0)` setiap `pathname` berubah.
  - Loading berupa 3 skeleton dengan `role="status"`. Error berupa `role="alert"` plus tombol "Coba lagi".
  - `size="sm"` dihapus dari dua tombol dashboard.
  - CSS: trigger sidebar minimal 44px, `color-scheme` light/dark, blok `prefers-reduced-motion`.
  - `cineva-preview.html`: `viewport-fit=cover` dan `theme-color`.
- **Untuk apa:** halaman baru selalu terbuka dari atas, ada jalan pulang ke HQ, dan pengguna tidak terjebak saat ada error.

### K16. Dashboard Creator tanpa "apa berikutnya"
- **Temuan:** persona kreator tidak melihat deadline terdekat di dashboard.
- **Dari → menjadi:** kartu baru `NextScheduleCard` di `CreatorViews.tsx`:
  - Judul "Jadwal berikutnya", menampilkan job terdekat dengan tanggal dan jam WIB serta platform.
  - Tombol "Buka detail" dan link "Semua pengingat". Saat kosong: "Belum ada jadwal mendatang".
  - Memakai filter dan urutan yang sama dengan `RemindersView` (helper `upcomingJobs` dan `formatWib`).
- **Untuk apa:** menjawab pertanyaan pertama kreator saat membuka aplikasi (prinsip Zeigarnik: tugas yang belum selesai ditampilkan di depan).

### K17. Tombol Export memakan kolom sendiri di header campaign
- **Temuan dari pemilik produk, lewat screenshot:** "Export Worksheet" berdiri di kolom kanan, terpisah dari judul. Akibatnya deskripsi, chip ringkasan, dan link referensi terjepit di kolom kiri, dan di bawah tombol tersisa ruang kosong.
- **Selain itu:** di HP, 4 tab bagian campaign terbungkus tidak rata. "Talent & QC (8)" tersisa sendirian di baris kedua.
- **Alasan:**
  - Gestalt proximity: aksi milik campaign diletakkan sebaris dengan identitas campaign.
  - Konten yang panjang perlu memakai lebar penuh supaya tidak menambah tinggi halaman.
- **Dari → menjadi (di `CampaignDesk.tsx`):**
  - **Baris 1:** judul dan badge (brand, Keep) di kiri, `WorksheetExportMenu` di kanan (`shrink-0`).
  - **Baris 2:** deskripsi selebar kartu.
  - **Baris 3–4:** chip ringkasan dan link referensi, juga selebar kartu.
  - **Tab:** `grid grid-cols-2` di HP (2×2 sama lebar), `sm:flex sm:flex-wrap` mulai 640px.
  - Teks tombol "Export Worksheet ▾" tidak diubah karena dipakai `cineva_matrix_e2e_2026_12_07/e2e.mjs:385`.
- **Untuk apa:** header lebih pendek dan rapi, dan semua tab terlihat sama penting.
- **Verifikasi browser (390px dan 1440px):**
  - Di 390px, deskripsi selebar kartu dan tab tampil 2×2.
  - Di 1440px, judul, badge, dan Export ada dalam satu baris.
  - Menu ekspor tetap di dalam layar (kiri 121px, kanan 361px dari 390px), dan overflow 0.
- **Catatan:** menu ekspor tidak menutup dengan tombol Escape. Perilaku ini sudah ada sebelumnya dan belum diubah.
- **Revisi (hasil detektor L1):** di 390px judul terbungkus 3 baris, dan Export (153px) masih menyisakan ruang kosong 62px di sampingnya.
  - Baris 1 menjadi `flex-col sm:flex-row`, sehingga di HP Export turun ke bawah judul (`self-start`).
  - Setelah revisi, detektor melaporkan 0 pelanggaran di 390px dan 1440px.

### K18. Pita header kosong di kanan atas (pelanggaran L3, L6)
- **Temuan dari pemilik produk:** banyak halaman menampilkan area kosong di kanan atas.
- **Diagnosis (diukur di browser):** ada tiga pita bertumpuk, dan sisi kanan ketiganya kosong.
  1. Bar preview yang isinya hanya tombol "Tema gelap" (`cineva-preview.tsx`).
  2. Header aplikasi (`AppLayout`). Sisi kanannya kosong karena pencarian dan notifikasi dimatikan di mode `offline`.
  3. Label kecil "Cineva HQ · Internal Operations" di atas judul halaman. Label ini juga mengulang identitas yang sudah ada di header aplikasi.
- **Dari → menjadi:**
  - Bar preview dihapus. Tombol tema dipindah ke posisi `fixed` di sisi kanan header aplikasi. Di HP tombolnya ikon 44×44 dengan `aria-label` "Tema gelap"/"Tema terang", jadi nama yang dipakai e2e tetap sama.
  - Label kecil di atas judul dihapus. Judul halaman tetap `<h1>`.
- **Untuk apa:** menghilangkan dua pita kosong dan pengulangan identitas, sehingga konten naik sekitar satu baris.
- **Verifikasi:** tombol tema tidak menimpa judul header di HQ maupun Creator pada 390px, dan overflow 0.
- **Usulan upstream (tidak diubah dari Cineva):** prop opsional `headerActions` di `AppLayout`, supaya aksi halaman bisa mengisi sisi kanan header tanpa `position: fixed`.

### K19. Sidebar: semua grup terbuka, tidak ada menu utama (pelanggaran L5)
- **Temuan dari pemilik produk:** sub-menu sangat banyak tanpa dilipat, dan tidak ada menu utama yang selalu tampil (misalnya halaman assignment).
- **Dari → menjadi (di `ProductSidebar.tsx`):**
  - Blok "Menu utama" di atas berisi item `primary` (sumber yang sama dengan bar bawah mobile). Sebelum item dipilih, isinya Dashboard.
  - Grup lain tertutup secara default dan menampilkan jumlah item. Grup yang memuat halaman aktif otomatis terbuka. Pilihan buka/tutup diingat selama sesi (`sessionStorage` `cineva_nav_groups`).
  - Item yang sudah dipin tidak tampil lagi di grupnya.
- **Dampak e2e:** fungsi `nav()` di `dual_product`, `cineva_maturity` dan `cineva_service_flow`, serta klik "Kalender visit" versi mobile, sekarang membuka grup yang tertutup lebih dulu. Label pembayaran lama di skrip yang sama sekalian diperbarui (Lunas / Sebagian / Belum dibayar). Sintaks skrip dicek dengan `node --check`. **Browser e2e belum dijalankan.**
- **Status:** daftar menu utama masih menunggu keputusan produk (`TODO(human)` di `navigation.ts`).

### K20. Campaign Creator: daftar dan detail ditumpuk di satu halaman (pelanggaran L2, L4) — **TERBUKA**
- **Temuan dari pemilik produk (screenshot `creator/campaigns`, tema gelap):**
  - Daftar campaign berupa tombol yang lebarnya mengikuti teks dan menumpuk tidak rata, sehingga sisi kanan baris kosong.
  - Detail campaign lengkap (tab Ringkasan / Pendaftaran / Content Planner / Talent & QC) ditempel langsung di bawah daftar.
- **Diagnosis:** `CampaignDesk.tsx`. Mulai lebar 640px daftar dirender sebagai `flex flex-wrap` berisi `<button>` selebar teks. Detail adalah state lokal (`selected`) tanpa URL sendiri. Di bawah 640px daftar berupa `<select>`.
- **Solusi yang disepakati:**
  1. **Halaman daftar:** quick-view card selebar kolom, dalam grid 1 kolom di HP dan 2–3 di desktop. Tiap kartu memuat judul, brand, status assignment (belum diambil / berjalan / menunggu QC / selesai), deadline terdekat, fee, dan satu aksi "Buka".
  2. **Halaman detail sendiri:** URL ber-id, misalnya `/creator/campaigns/:assignmentId` (HQ: `/hq/campaigns/:campaignId`), baik assignment sudah diambil maupun belum. Tombol Back kembali ke daftar.
  3. Tautan "Buka antrean" dari dashboard (K6) diarahkan ke URL detail itu, tidak lagi ke query `?campaign=`.
- **Risiko yang harus dijaga:** e2e memakai "Pilih campaign" dan tab "Talent & QC". Perubahan ini butuh rute baru di `CinevaProgram` dan pemecahan `CampaignDesk.tsx`.

### K21. Kontrol bulan dobel di halaman kalender (pelanggaran L6)
- **Temuan dari pemilik produk:** ada kolom bulan berikon kalender di halaman yang sudah berupa kalender, di bawah navigasi ‹ Desember 2026 ›.
- **Diagnosis:** WP2 menambahkan navigasi ‹ › tetapi mempertahankan `<Input type="month" aria-label="Bulan kalender">` karena dipakai `dual_product_2026_10_18/e2e.mjs`.
- **Selain itu:** subjudul "Kalender & jadwal" mengulang judul halaman ("Kalender visit" / "Crew & schedule").
- **Dari → menjadi (di `CalendarView.tsx`):**
  - Judul bulan menjadi satu-satunya pemilih bulan: `<label>` berisi nama bulan berbahasa Indonesia dan ikon ⌄, ditimpa `<input type="month" aria-label="Bulan kalender">` transparan.
  - Mengklik judul memanggil `showPicker()`. Fokus terlihat lewat `focus-within`.
  - Subjudul menjadi `sr-only`, karena strukturnya tetap dibutuhkan pembaca layar.
- **Verifikasi:** hanya ada 1 input berlabel "Bulan kalender" (151×44). Mengisinya dengan `2026-11` mengubah judul menjadi "November 2026". Overflow 0.

### K22. Baris judul halaman kosong di kanan (pelanggaran L3)
- **Temuan dari pemilik produk (screenshot kalender):** "Kalender visit" sendirian di barisnya, sementara navigasi bulan ada di baris bawah.
- **Dari → menjadi:**
  - Komponen baru `PageActions.tsx`, yaitu context dan portal. Di `CinevaProgram`, judul halaman sekarang berada di baris `flex flex-wrap justify-between` dengan slot di kanan. Slot ini `empty:hidden`, jadi tidak memakan ruang bila tidak dipakai.
  - Layar mana pun cukup membungkus kontrolnya dengan `<PageActions>`. Di luar `CinevaProgram`, kontrol dirender di tempat.
  - Kalender menjadi pemakai pertama: ‹ bulan › dan "Hari ini" dipindah ke slot judul.
- **Verifikasi:**
  - 1440px: judul dan navigasi bulan berada di satu baris.
  - 390px: navigasi turun tepat di bawah judul dengan jarak 8px. Overflow 0.
- **Lanjutan:** layar lain yang punya aksi utama (Tambah job, Buat campaign) bisa memakai slot yang sama.

### K23. Pengingat ada di sidebar, padahal kanan atas header kosong
- **Temuan dari pemilik produk:** Pengingat seharusnya di kanan atas, seperti pola notifikasi.
- **Fakta kode:**
  - `RemindersView` hanya menampilkan `upcomingJobs(data.jobs)`. Data ini sama dengan kartu "Jadwal berikutnya" di dashboard dan isi Kalender.
  - Teksnya masih menulis "Referensi tanggal: 7 Desember 2026, 08.00 WIB" secara tetap.
  - Sisi kanan header `AppLayout` kosong di mode `offline` karena pencarian dan `NotificationBell` dimatikan.
- **Solusi:**
  - Ikon lonceng di kanan atas header, dengan badge jumlah jadwal dalam beberapa hari ke depan. Mengetuknya membuka popover berisi daftar singkat plus link "Lihat di kalender".
  - Halaman Pengingat dihapus dari menu, dan tampilan "Mendatang" dipindah sebagai mode daftar di Kalender.
  - Tanggal tetap diganti dengan tanggal hari ini (WIB).
- **Kendala arsitektur:** `AppLayout` (HOTS) belum punya slot aksi header. Ada dua pilihan:
  - (a) Tambahkan prop opsional `headerActions` di `AppLayout`. Perubahannya aditif dan default tetap, tapi menyentuh file HOTS bersama, jadi perlu persetujuan dan dicatat sebagai usulan upstream.
  - (b) Tetap di sisi Cineva dengan posisi `fixed`, seperti tombol tema preview. Cara ini rapuh, karena posisinya tidak ikut layout header.
- **Status:** **DITERAPKAN (sementara, jalur c)** pada 13 Des 2026. `AppLayout` tetap tidak diubah.
  - `cineva-shared/HeaderActions.tsx` menaruh aksi lewat portal ke wadah kanan header yang sudah ada dan kosong saat `offline` (selektor `header.sticky > div:first-child > div:last-child`). Posisinya ikut layout header, jadi tidak rapuh seperti `fixed`. Kalau wadah tidak ditemukan, aksi tetap tampil di pojok kanan atas.
  - `creator-space/CreatorHeader.tsx` → `ReminderBell`:
    - Lonceng dengan badge jumlah jadwal dalam 7 hari sejak jam referensi demo.
    - Popover berisi 5 jadwal teratas. Mengetuk satu jadwal membuka detail job.
    - Link "Semua pengingat" dan "Buka kalender".
  - Tombol tema preview juga dipindah ke slot ini lewat prop `headerExtras`, tidak lagi `fixed`.
  - **Usulan upstream (tetap berlaku):** prop opsional `headerActions?: ReactNode` di `AppLayout`. Setelah tersedia, `HeaderActions` cukup diganti prop itu.
- **Tidak diubah:**
  - Jam referensi demo tetap `2026-12-07 08.00 WIB` (`creatorReferenceClock`). Data demo bergantung padanya, jadi teks "Referensi tanggal" di halaman Pengingat masih tetap.
  - Mode daftar "Mendatang" di Kalender belum dibuat. Halaman Pengingat tetap ada sebagai rute tersembunyi, dibuka lewat lonceng.
- **Verifikasi 390×844:**
  - Tombol lonceng, Akun, dan Tema masing-masing 44×44 tanpa tumpang tindih. Overflow 0.
  - Popover di x 8–312, muat di layar.
  - Konsekuensi: judul header "Cineva Creator Space" turun jadi 2 baris. Header milik `AppLayout`, jadi tidak diubah.

### K24. Audit menu Creator: 13 menu untuk fungsi yang masih sederhana
Fakta diambil dari `CinevaProgram.tsx` (pemetaan `screen`) dan `CreatorViews.tsx`.

| Menu sekarang | Isinya sebenarnya | Rekomendasi |
|---|---|---|
| Dashboard Creator | Ringkasan, jadwal berikutnya, ringkasan uang, daftar job | **Tetap**, sebagai "Beranda" |
| Pengingat | `upcomingJobs`, data yang sama dengan dashboard dan kalender | **Hapus dari menu**. Jadi lonceng header (K23) plus mode daftar di Kalender |
| Assignment campaign | `CampaignDesk` (assignment, pendaftaran, planner, QC) | **Tetap**, termasuk menu paling sering dipakai |
| Kolaborasi | `JobCards` (job aktif) | **Tetap**. "Arsip" dilebur menjadi tab "Selesai" di sini |
| Arsip selesai | `JobCards archived` (komponen sama dengan Kolaborasi) | **Lebur** ke Kolaborasi |
| Kalender visit | `CalendarView` | **Tetap**, ditambah mode daftar "Mendatang" |
| Akun referensi Excel | `ReferenceAccounts`, data referensi Excel live yang hanya-baca | **Keluarkan dari menu kreator**. Ini data demo/referensi, pindahkan ke "Pengaturan demo" |
| Content Studio | `StudioPreview` | **Tetap** |
| Cineva Assistant | Form yang membuat draf job dari kalimat | **Jadikan aksi**, misalnya "Tambah job → dengan asisten" di Kolaborasi, bukan halaman |
| Layanan Cineva | `ServiceDesk` | **Lebur** bersama Bantuan menjadi satu "Bantuan & Layanan" (tab) |
| Bantuan & CS | `ServiceDesk supportOnly` (komponen sama) | **Lebur** (lihat atas) |
| Pembayaran | `SummaryCards` + `PaymentsView` | **Tetap** |
| Paket Creator | Pilih paket langganan | **Pindah** ke menu akun di kanan atas header (setingkat pengaturan akun) |

- **Hasil:** 13 menu menjadi **7 tujuan**: Beranda, Assignment, Kolaborasi, Kalender, Content Studio, Pembayaran, Bantuan & Layanan. Pengingat dan Paket pindah ke header, Assistant menjadi aksi, dan Akun referensi pindah ke pengaturan demo.
- **Dasar:**
  - Hick's Law dan batas 3–5 item per blok (§1 standar ini).
  - L6 (satu informasi = satu tempat): Pengingat, Arsip, dan Bantuan terbukti duplikat secara komponen.
  - NN/g: tampilkan navigasi bila ≤ 4 item utama.
- **Kandidat bar bawah / menu utama (4):** Beranda, Assignment, Kalender, Pembayaran. Ini sesuai temuan tim user: kreator paling butuh deadline, tugas campaign, dan status bayar. Keputusan akhir ada di `TODO(human)` `navigation.ts`.
- **Risiko e2e:** link "Kalender visit", "Layanan Cineva" dan "Bantuan & CS" dipakai skrip. Nama link perlu dipertahankan atau skripnya diperbarui bersamaan.
- **Status:** **DITERAPKAN** 13 Des 2026, disetujui pemilik produk ("terapkan").
  - **Menu (sidebar):** 7 tujuan dalam dua grup.
    - Kerja: Dashboard, Assignment, Kolaborasi, Kalender.
    - Studio & Keuangan: Content Studio, Pembayaran, Bantuan & Layanan.
  - **Rute tetap hidup**, dicatat di `productHiddenScreens` (`navigation.ts`), sehingga deep link dan link dashboard tidak putus.
    - `parent` membuat menu induk ikut menyala, misalnya `archive` → Kolaborasi dan `support` → Bantuan & Layanan.
    - `menuKeyFor()` dipakai sidebar dan bar bawah.
  - **Kolaborasi:** tab "Aktif | Arsip selesai" (`ScreenTabs`), tombol "Cineva Assistant", dan "Tambah job" berada di slot judul (K22).
    - `JobCards` mendapat mode `standalone`: judul "Kolaborasi kamu N" yang dobel dengan judul halaman (L6) hanya tersisa untuk pembaca layar.
    - Di dashboard dan kalender judul itu tetap tampil.
  - **Bantuan & Layanan:** tab "Layanan Cineva | Bantuan & CS".
  - **Akun (header kanan):** Paket Creator dan Akun referensi Excel.
  - **HQ tidak diubah.**
- **E2E:** skrip diperbarui dengan helper `navVia()` (buka via tab induk) dan `account()` (buka via menu Akun), plus lonceng → "Semua pengingat".
  - `dual_product`: Assistant, Paket Creator, Arsip selesai, Pengingat.
  - `cineva_maturity`: Layanan Cineva → Bantuan & Layanan; Bantuan & CS lewat tab.
  - `cineva_service_flow`: Layanan Cineva → Bantuan & Layanan.
  - `node --check` lulus. **Belum dijalankan**, karena Playwright dan runtime yang dirujuk skrip (`C:/Users/test/...`) tidak ada di mesin ini.
- **Verifikasi manual (browser preview):**
  - 13 rute Creator di 390×844 dan 1440×900: judul benar, overflow 0, detektor L1 = 0 pelanggaran.
  - Di 1440, menu aktif sesuai `parent`.
  - Item menu Akun 44px.
- **Belum:** menu utama (`primary`) masih kosong, jadi hanya Dashboard yang dipin dan bar bawah mobile belum tampil. Menunggu pilihan pemilik produk di `TODO(human)` `navigation.ts`.

### K25. Fokus: satu warna = "lakukan ini" (F1–F3 dari audit fokus)
- **Temuan:** lihat [`cineva_focus_hierarchy_audit_2026_12_13.md`](cineva_focus_hierarchy_audit_2026_12_13.md).
  - Tombol utama espresso hanya 1,45:1 terhadap teks biasa, jadi tidak tampak sebagai warna.
  - Fill primer dipakai sekaligus untuk aksi, status terpilih, dan identitas, hingga 2–3 per layar.
  - Di layar Assignment versi HP, satu-satunya "primer" adalah tab terpilih.
- **Dari → menjadi:**
  - **Token (adapter vendor, bukan paket HOTS):** `--cineva-focus*` di `cineva-vendor.css`.
    - Terang: emas `39 65% 47%`, teks `25 28% 13%` (5,60:1), hover `40 70% 55%` (7,34:1), tepi `38 77% 31%` (5,01:1 vs latar).
    - Hover sengaja dibuat lebih terang. Emas yang digelapkan turun ke 4,38:1 dan gagal AA.
    - Gelap: emas `41 72% 62%`, teks gelap (9,09:1).
  - **F1/F3:** kelas `cineva-focus` (`cineva-shared/focus.ts` → `focusAction`), satu per layar:
    - Dashboard Creator: "Buka detail" (jadwal berikutnya).
    - Kolaborasi dan Projects: "Tambah job". Di dashboard dan kalender tombol ini menjadi outline.
    - Content Studio: "Konten baru". Tombol "Buat konten pertama" menjadi outline.
    - Layanan: "Permintaan jasa baru", dan menjadi outline saat form terbuka.
    - Campaign operations HQ: "Buat campaign", dan menjadi outline saat form terbuka.
  - **F2:** satu aturan CSS menetralkan semua elemen `.bg-primary` yang membawa `aria-pressed="true"`, `aria-selected="true"`, atau `aria-current="page"`. Tampilannya menjadi latar `--accent` + teks `--foreground` (13,10:1) + cincin dalam `--primary` (9,02:1) + tebal 600.
  - **Elemen yang belum mengumumkan statusnya diberi `aria-pressed`** (sekaligus perbaikan WCAG 4.1.2): chip campaign (CampaignDesk), tab/slide/jenis/kategori Studio, tampilan Views, filter Registrasi, daftar SupportQueue dan ServiceDesk.
  - **Tombol "Edit Grid / Tutup Grid Excel" (Content Planner) menjadi outline tanpa `aria-pressed`.** Tombol itu aksi yang labelnya berubah, bukan pilihan.
- **Verifikasi** (`focus-audit.js` versi baru menghitung `focusCtas` dan sisa fill primer):
  - 1440 tema terang, 12 layar: tombol fokus ≤ 1 di semua layar.
    - Fill primer lain = 0, kecuali "Simpan tarif dummy" (submit form mesin HOTS di Layanan HQ, dibiarkan).
  - 390 tema terang (7 layar) dan tema gelap (4 layar): fokus ≤ 1, fill primer lain 0, overflow 0.
  - Blur test 1440: di dashboard Creator dan Campaign operations, tombol emas menjadi satu-satunya titik berwarna di area konten.
- **Belum / di luar F1–F3:**
  - Layar tanpa langkah berikutnya (0 fokus): Assignment Creator, Kalender, Pembayaran, Dashboard HQ. Ini F5.
  - Elemen #1 masih judul atau sapaan (F4).
  - Sidebar gelap masih massa terbesar (T4).
  - "Pengaturan demo" masih menonjol (T7).
  - Luas aksen tetap ±1–4%. Satu tombol memang tidak akan mencapai 5–15%, jadi target F3-luas perlu dikalibrasi ulang (lihat audit §7).
  - Aplikasi KOL (`cineva-kol/*`) belum disentuh.

### K26. Fokus: titik fokus dominan + langkah berikutnya selalu terlihat (F4–F5)
- **Temuan (audit fokus T1, T5, T6, T7):**
  - Elemen paling menonjol adalah sapaan, slogan, atau judul, bukan informasi atau aksi utama.
  - Empat layar tidak punya langkah berikutnya: Assignment Creator, Kalender, Pembayaran, Dashboard HQ.
  - Semua KPI berbobot sama.
  - "Pengaturan demo" masuk 3 besar elemen menonjol.
- **Dari → menjadi:**
  - **Komponen baru** `cineva-shared/NextStepCard.tsx`:
    - Eyebrow "Langkah berikutnya", lalu judul `text-xl/2xl` sebagai titik fokus.
    - Keterangan dan progres opsional (`role="progressbar"`, isi emas; memanfaatkan goal gradient).
    - Satu tombol `focusAction`, dan garis kiri emas.
  - **Dashboard Creator:**
    - Kartu sapaan "Hai, Creator." dihapus. Isinya (job aktif, sisa bayar) duplikat dengan KPI (L6), dan link Excel sudah ada di menu Akun (K24).
    - "Jadwal berikutnya" naik ke paling atas sebagai `NextStepCard`, dengan progres "Tahap n dari 3 · status" dan link "Semua pengingat (n)".
    - Bila tidak ada jadwal, kartu itu mengarah ke Kolaborasi.
  - **Dashboard HQ:**
    - Kartu slogan diganti `NextStepCard`. Bila ada antrean: "n kiriman menunggu QC" → "Buka antrean QC" (deep link yang sama dengan kartu QC lama). Bila tidak ada: "Buka Campaign Operations".
    - Kartu QC di grid dihapus (sekarang menjadi hero), jadi grid tinggal 3 kolom.
    - Di HP, label KPI boleh turun ke dua baris dan ikon disembunyikan, supaya "Sisa pembayaran" tidak terpotong.
  - **Pembayaran:** `NextStepCard` "Catat pembayaran {job dengan sisa terbesar}" dengan progres diterima/fee, lalu ringkasan, lalu daftar. Ringkasan dipindah dari `CinevaProgram` ke `PaymentsView`.
  - **Assignment (Creator):** `NextStepCard` dari `workflowSteps(assignment)` dengan prioritas perlu tindakan → berjalan → belum, plus progres "x dari n langkah selesai". Tombol "Kerjakan sekarang" / "Perbaiki sekarang" membuka tab Talent & QC dan menggulir ke `#kerjakan-{assignmentId}`.
  - **Kalender:** `JobCards focusAdd` menjadikan "Tambah job" sebagai aksi fokus dan menaikkannya ke baris judul (y 614 → 201 di 390px).
  - **F4 KPI:** `SummaryCards` hanya menyorot "Belum dibayar" (bila > 0): angka lebih besar dan garis emas 3px lewat `data-highlight`. Angka lain netral. Di HQ yang disorot adalah "Sisa pembayaran". Aturan CSS garis emas diubah dari semua kartu ringkasan menjadi hanya `[data-highlight="true"]`.
  - **T7:** "Pengaturan demo" menjadi teks kecil abu-abu tanpa kotak bergaris putus.
- **Verifikasi:**
  - **1440 terang (11 layar):** tepat 1 tombol fokus di setiap layar, dan fill primer lain 0.
  - **F4 rasio elemen #1/#2** (diukur dengan alat versi lama, angkanya terlalu tinggi; angka yang berlaku ada di K27):

    | Layar | Rasio |
    |---|---|
    | Dashboard Creator | 1,62 |
    | Assignment | 1,59 |
    | Pembayaran | 1,51 |
    | Dashboard HQ | 1,69 |
    | Dashboard Creator, tema gelap | 1,43 |

  - **390:** 10 layar, tombol fokus terlihat tanpa scroll di y 133–425 (target ≤ 600), overflow 0.
  - Blur test dashboard Creator 1440: urutan mata = kartu "Berikutnya" (garis + tombol emas) → KPI "Belum dibayar" → sisanya.
- **Belum:**
  - F4 di layar daftar/alat (Kolaborasi, Kalender, Studio, Layanan, Projects, Campaign operations HQ) tidak lolos rasio 1,3, karena judul halaman atau kartu daftar setara. Lihat kalibrasi di audit §7.2.
  - Sidebar dominan (T4) dan F6 (gerak) belum dikerjakan.
  - E2E belum dijalankan (Playwright tidak tersedia).

### K27. F4 wajib di semua layar + koreksi alat ukur
- **Keputusan pengguna (13 Des 2026):** rasio elemen paling menonjol terhadap elemen kedua minimal **1,3 di semua layar**, bukan hanya layar pusat. Usulan kalibrasi di audit §7.2 ditolak.
- **Koreksi alat ukur** (`3.Knowledge/scripts/ui_focus_audit_2026_12_13/focus-audit.js`). Angka rasio K26 terlalu tinggi karena:
  - Skor teks memakai lebar kotak elemen. Judul blok di kontainer lebar jadi terlihat dominan walau teksnya pendek. Contoh: dashboard Creator tercatat 1,62, padahal nyatanya 1,03.
  - Judul yang berisi ikon tidak dihitung, karena hanya elemen tanpa anak yang diukur.
  - Latar gradien (hero Studio) dianggap transparan.
  - Isi `<details>` yang tertutup dihitung terlihat.
  - Semuanya sudah diperbaiki: lebar sekarang diukur lewat `Range` pada teks, elemen dengan simpul teks langsung ikut dihitung, gradien dibaca dari warna stop pertamanya, dan `details` tertutup dikecualikan. Keluaran baru `dominance` = rasio #1/#2.
- **Dari → menjadi:**
  - **Skala tipografi:**
    - Judul halaman h1 turun dari `text-2xl/3xl` ke `text-lg/xl` (18/20px), karena perannya orientasi.
    - Judul `NextStepCard` naik ke `text-2xl/3xl` (24/30px).
    - Judul seksi `JobCards` turun ke `text-lg`.
    - Judul campaign di panel detail turun ke `text-base/lg`.
  - **Daftar (`JobCards standalone`)** untuk Kolaborasi dan Projects:
    - Kartu "Langkah berikutnya" = `nextJob()` (model.ts: job berjalan dulu, lalu menunggu bayar, lalu jadwal terdekat), dengan progres tahap.
    - Aksi fokus "Buka detail", atau "Catat pembayaran" bila statusnya menunggu bayar. "Tambah job" jadi sekunder dan baru menjadi fokus bila tidak ada job aktif.
    - Arsip: kartu ringkasan ("n selesai · total fee"). Pencarian/filter disembunyikan bila belum ada isi.
  - **Kalender:**
    - Kartu tanggal terpilih (judul = nama hari dan tanggal), dengan aksi fokus "Tambah job" yang membuka editor berisi tanggal itu (09.00 WIB).
    - `JobCards showAdd={false}`, sehingga hanya ada satu tombol "Tambah job". Prop `focusAdd` dihapus.
  - **Content Studio:**
    - Hero slogan diganti langkah berikutnya dari data: peninjau melihat "Tinjau: …", kreator melihat "Lanjutkan: draf", "n konten menunggu persetujuan", atau "Mulai konten pertama."
    - "Konten baru" menjadi fokus hanya bila tidak ada target; selain itu bergaya garis (`studio-hero-secondary`).
    - Tombol "Buat konten pertama" di area kosong dihapus (duplikat CTA, F5).
  - **Campaign ops (HQ):** kartu "n talent menunggu QC" dengan progres langkah seluruh talent. "Tinjau QC" pindah ke tab Talent & QC dengan filter Menunggu QC. "Buat campaign" jadi sekunder selama ada antrean.
  - **Assignment (Creator):** judul menjadi "Langkah n: {label} — {detail}", supaya tidak hanya satu kata ("Draft").
  - **Layanan:** kartu untuk HQ ("n permintaan perlu ditanggapi" → "Tanggapi sekarang") dan Creator ("n penawaran menunggu keputusanmu" → "Tinjau penawaran"). Ringkasan konfigurasi tarif dibuat teks kecil abu-abu.
  - **Antrean CS:** kartu "n percakapan menunggu agen" ("Tangani sekarang" khusus HQ). Baris status "Menunggu agen: n · …" pindah ke keterangan kartu, `role="status"` tetap (dipakai e2e).
  - **Assistant:** judul kartu = langkah "Ceritakan pekerjaanmu" (24/30px). Tombol kirim menjadi fokus sebelum ada draf; "Periksa & buat job" menjadi fokus setelahnya.
  - **Estimator:**
    - Judul kartu "Isi kebutuhan shoot". Tombol kirim form HOTS menjadi fokus lewat `HotsForm focusSubmit` + `[data-cineva-focus-submit] .hdf-submit` di vendor CSS.
    - Setelah dihitung: total 30px dengan "Gunakan untuk project" sebagai fokus. Judul seksi "Estimator & simulasi" dikecilkan (L6).
  - **Pengingat, Paket Creator, Klien, Referensi Excel:**
    - Judul seksi yang mengulang judul halaman diganti `NextStepCard`: pengingat terdekat; paket aktif dengan kuota Starter (progres x/3, aksi "Upgrade ke Creator Pro"); "n brand · k dengan project aktif" dengan aksi "Tambah client".
    - Saat Excel gagal dibaca: "Jalankan pembaca Excel lokal" dengan aksi "Coba baca lagi".
  - **Paket layanan HQ:** tier unggulan ("Populer") saja yang memakai garis emas dan harga 30px (efek Von Restorff); tier lain 20px abu-abu.
- **Verifikasi:** 26 layar (13 Creator + 13 HQ):

  | Ukuran | Tema | Lolos rasio ≥ 1,3 | Rasio terendah |
  |---|---|---|---|
  | 1440 | terang | 26/26 | 1,59 |
  | 390 | terang | 26/26 | 1,43 |
  | 390 | gelap | 26/26 | 1,31 |

  - Tombol fokus ≤ 1 per layar, tombol isi lain 0, overflow 0.
  - Di 390, tombol fokus berada di y ≤ 592.
  - Uji klik: Kalender membuka editor `2026-12-13T09:00` (satu tombol "Tambah job"), Kolaborasi membuka dialog job, Campaign HQ pindah ke tab Talent & QC dengan filter "Menunggu QC (1)".
- **Pengecualian F5 (layar form):** di Estimator 390, tombol kirim berada di y = 924, di bawah semua kolom. Langkah berikutnya di layar form adalah mengisi kolom pertama, dan kolom itu terlihat (judul langkah y 384, kolom pertama berakhir di y 588). Tombol kirim tidak dipindah ke atas kolom, karena itu pola anti-form.
- **Belum:**
  - E2E belum dijalankan (Playwright tidak tersedia).
  - Keadaan "ada data" di Referensi Excel ("Hai, {nama}.") belum diukur karena pembaca Excel tidak berjalan.
  - Sidebar dominan (T4) dan F6 masih terbuka.

### K28. Konsistensi radius, padding, warna (diterapkan 13 Des malam sebagai 6/10/12/16, lihat PANDUAN 3.3)

- **Pemicu:** pengguna merasa terganggu karena radius tidak sama. Contohnya hero Content Studio (radius 20px) yang berisi tombol emas dengan radius 4px.
- **Riset:**
  - **Apple memakai radius konsentris.** Sudut elemen di dalam berbagi titik pusat dengan sudut wadahnya: radius dalam = radius luar − jarak, dengan batas minimum (WWDC25 sesi 356, SwiftUI `ConcentricRectangle`).
  - **Apple memakai sudut kontinu (squircle), bukan seperempat lingkaran.** Kelengkungannya naik bertahap, jadi tidak ada "sambungan" antara sisi lurus dan sudut. Di CSS ini baru tersedia lewat `corner-shape: squircle` (Chrome/Edge 139+, belum di Safari/Firefox), jadi hanya bisa dipakai sebagai peningkatan dengan `@supports`.
  - **Design system umumnya memakai radius dan spasi dari skala token bernama, bukan nilai bebas.** Nilai yang disetel per komponen pelan-pelan melenceng.
- **Pengukuran 26 layar (pengukur in-page, 13 Des):**
  - **Radius aktual:** 2 · 4 · 6px + pill di seluruh app, karena `--radius: 0.375rem` sehingga `lg` 6, `md` 4, `sm` 2. Content Studio punya pulau sendiri 7 · 10 · 12 · 14 · 16 · 20px (`studio.css`). Token panduan (kontrol 8 · kartu 12 · overlay 16) **belum pernah diterapkan**.
  - **Pasangan kotak-dalam-kotak yang tidak konsentris di sudut:** 0. Gangguan visual yang dirasakan berasal dari **skala**: wadah besar (20px) dengan kontrol kecil (4px), dan Studio berbeda dari layar lain.
  - **Padding kartu:** 6 nilai (12 · 16 · 20 · 24 · 28 · 32px).
  - **Warna isi tombol:** konsisten, yaitu 1 emas fokus, 1 espresso, dan permukaan netral. Yang lepas dari token:
    - hex tetap di hero Studio (`#332820`, `#f4e6cc`, `#dfc397`, `#e7daca`);
    - 5 varian alfa `muted` (0,2 · 0,3 · 0,4 · 0,5 · 0,6).
- **Usulan:**
  1. **Radius 3 tingkat + pill** dari satu variabel vendor. Contoh: `--radius: 0.75rem` menghasilkan kartu 12, kontrol 10, kecil 8. Hero, dialog, dan sheet memakai 16. Chip dan badge memakai pill. `studio.css` dipetakan ke token yang sama (20→16, 14/12→12, 10/7→8).
  2. **Konsentris hanya bila elemen menempel di sudut wadah** (jarak < radius luar), misalnya tab di dalam bingkai tab: dalam = luar − padding, minimum 4px.
  3. **Padding kartu 2 nilai:** 16 (padat/HP) dan 24 (hero/form desktop).
  4. **Warna:** hex Studio diganti token, dan alfa `muted` disatukan menjadi 2 tingkat (0,4 latar, 0,6 hover).
  5. **Squircle:** `@supports (corner-shape: squircle)` hanya untuk kartu dan hero, dengan cadangan `border-radius` biasa.
- **Status:** menunggu persetujuan pengguna, termasuk pilihan skala (12/10/8 vs 10/8/6). Lihat keputusan terbuka D3 di `3.Knowledge/riset-desain/PANDUAN-DESAIN.md`.

---

## Diagnosis yang dikoreksi

- **Checkbox batang:** penyebabnya CSS vendor, bukan `ResourceScheduler` (lihat K3).
- **Kalender Oktober:** penyebabnya nilai tetap di kode, bukan data (lihat K7).
- **Huruf rusak `Â·` di `CampaignDesk.tsx`:** **tidak ada** di source (file UTF-8 valid). Kemungkinan besar berasal dari charset respons API/MySQL. Belum diperbaiki.

## Ditunda (bukan bagian perubahan ini)

1. Menyatukan dataset dummy dashboard dan campaign.
2. Pembatasan per peran, supaya kreator tidak melihat kontrol HQ/MySQL. Saat ini kontrol tersebut hanya disembunyikan di dalam "Pengaturan demo".
3. Data crew berupa nama orang, bukan peran.
4. Charset API (`Â·`).
5. Usulan untuk paket bersama, yang tidak boleh diubah dari sisi Cineva: tombol "Tema gelap" dan teks header < 12px di `AppLayout`, ukuran `Checkbox` dan `SidebarMenuButton` di ui-kit, serta `viewport-fit` di `index.html` utama.
6. Contoh tombol `size="sm"` di `AssistantView` (bukan tombol utama).

## Dampak ke pengujian

- **Test kontrak `dual_product_2026_10_18` gagal 1 dari 9** ("Schedule rejects true resource overlap…"). **Ini bukan regresi perubahan ini.**
  - Laporan lulus terakhir di repo tertanggal 23-10-2026.
  - Seed `dummyRepository.ts` dipindah ke Desember pada commit `642757d` (07-12-2026), sedangkan tes masih memakai `2026-10-19T11:00`.
  - Perubahan `model.ts` di sini hanya 2 baris label.
- **Skrip e2e yang masih mencari label lama** (perlu diperbarui):
  - `dual_product_2026_10_18/e2e.mjs`: baris 27 `Pembayaran: Partial` → `Sebagian`; baris 35 `Pembayaran: Paid` → `Lunas`.
  - `cineva_maturity_2026_10_18/e2e.mjs`: baris 47 `Pembayaran: Unpaid` → `Belum dibayar`.
  - `live_reference_2026_10_18/e2e.mjs:36`: tetap lulus, tapi tidak lagi menguji apa pun.
- **`test:campaigns`:** 57/57 lulus. Tidak ada file yang melewati batas 1000 baris, tapi `ContentPlannerSheetPanel.tsx` sudah 989 baris.
- **Typecheck seluruh app** berhenti di error sintaks lama `src/store/slices/srf_po_slice.ts:19` (di luar Cineva). File yang diubah dicek dengan tsconfig terbatas dan tidak ada error baru.
- **Label yang sengaja tidak diubah karena dipakai e2e:** "Talent & QC", "Workspace dummy", "Bulan kalender", "Mulai alokasi", "Project untuk alokasi", aria-label `ExecutionPanel`, dan link "Cineva HQ" / "Creator Space".
- **Browser e2e belum dijalankan.**
