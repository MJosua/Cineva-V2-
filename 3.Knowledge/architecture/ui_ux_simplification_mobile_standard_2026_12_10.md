# Standar Simplifikasi UI/UX & Fundamental Mobile Web (Cineva)

Tanggal: 2026-12-10  
Status: **Active Standard** — Berlaku untuk seluruh pengembangan, refactor, dan audit UI/UX di `1.Frontend/HOTS` (HQ, Creator Space, Brand Portal) maupun demo HTML mandiri, tanpa mengubah upstream `D:/Kantor`.

---

## 1. Prinsip Inti Simplifikasi (Desktop & Enterprise SaaS)

1. **Cognitive Load & Miller’s Law (`7 ± 2`, target `3–5` item per blok)**
   - Pecah form panjang, dashboard padat, atau daftar aksi menjadi kelompok kecil berisi **3–5 item** (stepper, sub-tab, atau card terstruktur).
   - Terapkan *summarize before detail*: tampilkan ringkasan KPI/status di atas, detail di bawah atau di drawer/modal.
2. **Progressive Disclosure (Nielsen Norman Group)**
   - Tampilkan **hanya aksi dan data utama** secara default.
   - Pindahkan konfigurasi lanjutan, opsi jarang pakai, atau detail baris ke:
     - *Staged disclosure* (sub-tab / wizard),
     - *Conditional disclosure* (field muncul hanya saat kondisi relevan dipilih),
     - *Embedded disclosure* (accordion, drawer, modal, atau menu `Advanced`).
3. **Hick’s Law (Kurangi Choice Overload)**
   - Batasi **1–2 CTA primer** per layar/section.
   - Gunakan *smart defaults* (filter tanggal, akun aktif, atau nilai SOW/template bawaan) untuk meminimalkan klik berulang.
4. **Hierarki Visual & Disiplin Warna (60-30-10)**
   - **5-Second Rule:** Pengguna harus langsung paham apa yang berubah atau perlu ditindaklanjuti dalam 5 detik.
   - **KPI Cap:** Maksimal **3–5 KPI** di atas lipatan (*above the fold*).
   - **The "Delete Test":** Jika satu kartu, label, atau border dihapus tanpa menghilangkan informasi kritis, hapus.
   - **60-30-10:** `60%` netral (latar/container), `30%` teks/border struktural, `10%` aksen/status (CTA primer, badge status). Hindari *grid prison* (border tebal di semua sisi).
   - **Konsistensi Token & Posisi:** Gunakan skala jarak baku (`4px`/`8px`), maksimal ~3 ukuran font utama, dan letakkan aksi utama konsisten di kanan atas section/tabel.
5. **Edge States Wajib**
   - *Actionable empty state* (bukan layar kosong tanpa arahan), *skeleton loader* untuk menjaga stabilitas layout, dan *inline error* (`role="alert"`) dengan aksi pemulihan/retry.

---

## 2. Fundamental Mobile Web UX (`< 640px`, target uji `390×844`)

1. **Ergonomi Thumb Zone (Steven Hoober)**
   - Tempatkan CTA utama, navigasi primer, dan aksi yang sering ditekan di **zona mudah** (sepertiga bawah layar / bottom bar / bottom sheet).
   - Hindari menaruh aksi kritis hanya di pojok atas tanpa alternatif yang mudah dijangkau jempol.
2. **Touch Target & Jarak Aman**
   - Ukuran target sentuh minimal **`44 × 44 px`** (iOS HIG / WCAG 2.2) atau **`48 × 48 dp`** (Material Design 3).
   - Jarak antar elemen interaktif minimal **`8 px`** untuk mencegah salah pencet.
   - Jika ikon visual kecil (misal `24px`), perbesar *hit-area* menggunakan padding atau pseudo-element CSS.
3. **Arsitektur Mobile-First & Bebas Horizontal Overflow**
   - Pastikan `scrollWidth === viewportWidth` (`overflow-x: clip` pada container utama; gambar, teks panjang, dan tombol tidak meluber keluar layar).
   - Hindari menumpuk beberapa header/footer *sticky* sekaligus agar tidak memakan >30% tinggi layar mobile.
4. **Form & Tipografi Mobile**
   - Gunakan **single-column layout** untuk seluruh form di mobile.
   - Gunakan atribut HTML5 yang tepat (`type="email"`, `type="tel"`, `inputmode="numeric"`, `autocomplete`) agar keyboard virtual sesuai konteks.
   - Ukuran font input/body minimal **`16px` (`1rem`)** untuk mencegah *auto-zoom* paksa di iOS Safari.
   - Pastikan state `:active` dan `:focus` terlihat jelas sebagai konfirmasi sentuhan.
5. **Tabel & Data Padat di Layar Sempit**
   - **Stacked Card Pattern (Disarankan):** Ubah baris tabel menjadi kartu vertikal berisi pasangan *label–nilai*, tampilkan **2–3 data paling penting** lalu sisanya via tap/drawer.
   - Jika harus berbentuk grid kolom, bungkus dengan `overflow-x: auto` terisolasi dan buat kolom identitas utama *sticky*.

---

## 3A. Aturan Tata Letak Tanpa Ruang Mati (ditambahkan 2026-12-13)

Latar belakang: pemilik produk menemukan pelanggaran berulang berupa kolom dan baris yang menyisakan ruang kosong. Riwayat kasusnya ada di [cineva_mobile_ux_audit_decisions_2026_12_13.md](cineva_mobile_ux_audit_decisions_2026_12_13.md) (K17–K24).

1. **L1: Tidak ada kolom kosong ke bawah (dead column).**
   - Aksi sekunder (Export, menu ⋮, tombol status) tidak boleh menjadi kolom sejajar dengan blok konten yang panjang.
   - Letakkan aksi sebaris dengan **judul** (baris 1). Deskripsi, chip, dan link mengambil **lebar penuh** di baris-baris berikutnya.
   - Di layar `< 640px`, aksi turun ke baris sendiri (`flex-col sm:flex-row`) bila judulnya terbungkus.
   - Uji otomatis: [`3.Knowledge/scripts/ui_layout_audit_2026_12_13/dead-column.js`](../scripts/ui_layout_audit_2026_12_13/dead-column.js). Jalankan di `1440×900` dan `390×844`; **wajib 0 pelanggaran**. Ambangnya: baris ≥ 96px, kolom pendek ≥ 80px lebarnya, isinya ≤ 45% dari saudara tertinggi, dan ruang kosong ≥ 56px.
2. **L2: Item sejenis tampil sama lebar, tidak ragged.**
   - Daftar pilihan (campaign, assignment, filter berlabel panjang) memakai grid atau list selebar penuh, bukan tombol selebar teks yang terbungkus tak rata.
   - Tab berjumlah 4 di HP memakai `grid grid-cols-2`, lalu `sm:flex` di layar lebar.
3. **L3: Tidak ada pita header yang hanya terisi satu sisi.**
   - Identitas produk cukup tampil sekali, di header aplikasi. Jangan diulang sebagai label kecil di atas judul halaman maupun sebagai bar terpisah.
   - Sisi kanan header dipakai untuk aksi global (tema, notifikasi/pengingat, menu akun) atau aksi utama halaman.
   - Baris judul halaman memakai slot `<PageActions>` (`cineva-shared/PageActions.tsx`) untuk kontrol utama layar, seperti navigasi bulan atau tombol Tambah. Jangan membuat baris kontrol terpisah di bawah judul yang menyisakan kanan judul kosong.
   - Fungsi bergaya notifikasi (pengingat, antrean) ditaruh di header kanan, bukan sebagai halaman menu.
4. **L4: Daftar dan detail dipisah (list → detail page).**
   - Daftar berisi **quick-view card** selebar kolom, dengan 3–5 data kunci, status, dan satu aksi "Buka".
   - Detail dibuka di **halaman sendiri dengan URL ber-id** (misalnya `/creator/campaigns/:assignmentId`), sehingga bisa di-deep-link, kembali dengan tombol Back, dan dibagikan.
   - Jangan menumpuk pemilih item dan detail penuh di satu halaman bila detailnya lebih dari satu layar.
5. **L5: Sidebar punya menu utama yang dipin.**
   - Item paling sering dipakai (ditandai `primary` di `navigation.ts`, sama dengan bar bawah mobile, maksimal 4–5) selalu tampil di atas sidebar.
   - Grup sekunder tertutup secara default dan menampilkan jumlah item. Grup yang memuat halaman aktif otomatis terbuka.
   - Item yang sudah dipin tidak boleh muncul dua kali.
6. **L6: Tanpa redundansi. Satu fungsi = satu kontrol, satu informasi = satu tempat.**
   - **Kesalahan:** menampilkan dua kontrol untuk fungsi yang sama, atau mengulang informasi yang sudah terlihat.
   - **Contoh pelanggaran yang sudah terjadi:**
     - Kolom pilih bulan berikon kalender di bawah navigasi ‹ bulan › di halaman kalender.
     - Subjudul "Kalender & jadwal" tepat di bawah judul "Kalender visit".
     - Identitas produk muncul tiga kali: bar preview, header aplikasi, dan label kecil di atas judul.
     - Item menu yang muncul di grup dan juga di menu utama.
   - **Solusi baku:**
     - Gabungkan menjadi satu kontrol. Contohnya, judul bulan sekaligus menjadi pemilih bulan dengan `<input type="month">` transparan di atas label.
     - Kalau sebuah heading dibutuhkan hanya untuk struktur pembaca layar, pakai `sr-only`, jangan tampilkan dobel.
     - Label atau test-id yang dipakai e2e harus tetap ada di kontrol yang tersisa. Jangan pertahankan kontrol dobel hanya demi skrip.
   - **Cara cek:**
     - Untuk setiap kontrol, tanyakan: apakah ada kontrol lain di layar yang sama yang melakukan hal yang sama?
     - Untuk setiap teks, tanyakan: apakah informasi ini sudah terlihat di layar ini? (Kaitannya dengan "Delete Test" di §1.4.)

---

## 3B. Aturan Fokus (usulan, ditambahkan 2026-12-13)

Sumber, data ukur, dan alasan: [`cineva_focus_hierarchy_audit_2026_12_13.md`](cineva_focus_hierarchy_audit_2026_12_13.md).
Alat ukur: `3.Knowledge/scripts/ui_focus_audit_2026_12_13/focus-audit.js`, plus blur test (`filter: blur(6px)`).
Status:
- **F1–F3 berlaku sejak 13 Des 2026** (K25).
  - Satu aksi fokus memakai `focusAction` dari `cineva-shared/focus.ts`.
  - Status terpilih harus membawa `aria-pressed`, `aria-selected`, atau `aria-current`. Adapter vendor lalu menetralkan fill-nya secara otomatis.
- **F4–F5 berlaku sejak 13 Des 2026** (K26).
  - Layar pusat (dashboard, pembayaran, assignment) memakai `cineva-shared/NextStepCard.tsx` sebagai titik fokus.
  - KPI yang disorot ditandai `data-highlight="true"`.
  - **F4 wajib di semua layar** (keputusan 13 Des 2026, K27): rasio elemen #1/#2 ≥ 1,3 di 1440 dan 390, terang dan gelap, diukur dengan `focus-audit.js` (`dominance`).
  - Judul halaman h1 18/20px; judul `NextStepCard` 24/30px; judul seksi tidak boleh mengulang judul halaman.
  - Layar form: langkah berikutnya = kolom pertama harus terlihat di y ≤ 600 (tombol kirim tetap di bawah kolom).
- **F6 masih usulan.**

- **F1. Satu aksi utama per layar.** Hanya "langkah berikutnya" yang memakai fill warna fokus (≤ 1 di viewport pertama). Aksi lain memakai outline atau teks.
- **F2. Status terpilih ≠ warna aksi.** Tab, chip, atau tanggal terpilih memakai latar netral + teks tebal + garis/tepi, bukan fill warna fokus.
- **F3. Satu warna fokus yang menyala.**
  - Emas sebagai latar tombol fokus, dengan teks gelap (5,77:1) dan tepi emas tua (5,07:1).
  - Espresso tetap untuk merek dan teks penting.
  - Luas kromatik di viewport pertama 5–15%, maksimal 2 warna.
- **F4. Titik fokus dominan.** Saat blur test, elemen #1 adalah informasi atau aksi utama, dengan skor ≥ 1,3× elemen #2. Sapaan, slogan, judul, dan elemen demo tidak boleh menang. Hanya satu KPI yang disorot.
- **F5. Langkah berikutnya selalu terlihat.** Ada di viewport pertama HP (y ≤ 600). Dashboard punya kartu "Berikutnya" dengan progres. Empty state punya satu CTA.
- **F6. Hidup = umpan balik.** Gerak hanya untuk perubahan status (100–300 ms, maksimal 500 ms), tanpa loop dekoratif. Patuhi `prefers-reduced-motion`.

## 3C. Sistem Visual Apple × Cineva (ditambahkan 2026-12-13, **wajib**)

Bagian ini berdiri di atas standar HOTS bersama `3.Knowledge/standard/hots-design-standards` (salinan `D:/Standard`) (alur, aksesibilitas, state, motion tetap berlaku) dan hanya mengganti tampilan lewat adapter vendor; tabel adopsi dan penggantiannya ada di PANDUAN bagian 11. Panduan lengkap, sumber angka, dan alasannya ada di `3.Knowledge/riset-desain/PANDUAN-DESAIN.md` (riset Apple HIG, apple.com, skill GitHub, desain aplikasi, dan audit app/demo). Bagian ini adalah ringkasan yang mengikat.

**Arah:** prinsip Apple yang menahan diri, dengan identitas Cineva (espresso + emas). Warna biru Apple dan aset Apple **tidak** dipakai.

1. **V1 Token dulu.** Semua nilai berasal dari variabel di adapter tema Cineva (`cineva-vendor.css`). Kelas ad-hoc (`text-[..]`, `p-1.5`, `rounded` tanpa sufiks) dan override selector baru di `main …` ditolak. Perbaikan dilakukan di token atau komponen, bukan ditambal.
2. **V2 Tipografi:**
   - Font sistem: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable", "Segoe UI", system-ui, sans-serif`. SF tidak di-embed.
   - Skala terpasang (token `--cv-text-*`, kelas Tailwind dipetakan): desktop `text-xs…3xl` = 13/14/16/17/22/28/32, Body 14. Tidak ada teks 12px.
   - Layar sentuh (`pointer: coarse` atau < 1100px): 14/16/17/20/22/28/32, Body 16–17. Input HP minimal 16.
   - Maksimal 4 ukuran per layar. Bobot 400/600, dan 700 hanya untuk judul besar. Headline sama besar dengan Body, beda bobot saja.
   - Angka memakai `tabular-nums`. Tanpa eyebrow UPPERCASE berspasi.
3. **V3 Tombol gaya Apple:**
   - Bentuk: radius kontrol 10px yang mengikuti kartu 12px (konsentris; revisi pengguna 13 Des 2026 menggantikan kapsul). Tab di dalam segmented 6px. Ikon bulat tetap bulat. Empat tingkat: Filled (espresso, maksimal 1–2 per layar), Tinted, Gray, Plain, plus Destructive.
   - Tinggi 28/32 di desktop, 44 di sentuh. Prioritas dibedakan lewat gaya, bukan ukuran.
   - Label kata kerja + benda.
4. **V4 Terpilih ≠ CTA.** Tab aktif, item terpilih, dan tanggal terpilih memakai tint espresso 10–12% + teks 600 + indikator, tidak pernah isian penuh seperti CTA.
5. **V5 Bentuk dan kedalaman:**
   - Radius: kontrol dan input 10, tab di dalam tablist 6, kartu 12, overlay 16, konsentris (radius dalam = radius luar − padding). Tanpa kapsul.
   - Shadow **harus terlihat** (revisi pengguna 13 Des): `--cv-shadow-0` kartu diam, `-1` hover, `-2` hero/overlay, `-inset` input/tablist/progress, `-cta` tombol fokus. Bernuansa espresso; mode gelap pekat + tepi atas terang. Cincin `:focus-visible` tidak boleh tertimpa.
   - Spasi 4/8/12/16/24/32/48.
6. **V6 Efek terbatas:**
   - Gradien hanya di satu hero ringkasan per layar, login, dan kartu identitas (job Today/Wallet, pita Album), selalu `in oklch`. Garis aksen emas 3px hanya untuk satu KPI sorotan dan tier "Populer", tidak di kartu job.
   - Glass di header sticky, bar bawah HP, dan popover dengan fallback solid; plus panel di atas thumbnail kartu Today (pengecualian di bawah).
   - Tidak ada glass atau gradien di tabel, form, dan kartu alat.
   - **Pengecualian kartu job (keputusan pengguna 13 Des 2026): thumbnail = palet.** Kartu job memakai thumbnail sebagai identitas. Warnanya diambil otomatis dari thumbnail (`jobPalette.ts`), atau dari nama client bila belum ada gambar. Ada dua bentuk. **Today** (gaya App Store) adalah daftar utama untuk job aktif: thumbnail penuh dengan panel kaca di bawah. **Wallet** (gaya Apple Wallet) adalah daftar sekunder untuk job selesai, arsip, dan kalender: gradasi dua warna palet dengan thumbnail kecil. Kaca hanya boleh di atas thumbnail dan wajib memakai lapisan warna pekat palet (≥ 62%) agar teks ≥ 4.5:1 walau fotonya terang. Kartu non-job tetap tanpa glass.
   - **Kartu entitas = opsi A "Album" (keputusan pengguna 13 Des 2026).** Kartu yang mewakili sesuatu yang punya identitas (brand/client, campaign, pembayaran per job, pengingat job, paket layanan/Creator) memakai `albumProps()`. Di atas ada pita palet: inisial, thumbnail job, atau tanpa label untuk paket. Badan kartu bernuansa palet yang sama. Satu client punya satu warna di semua menu. Kartu alat, form, metrik, dan pengaturan tetap kartu standar. Label pita tidak boleh mengulang judul (L6).
7. **V7 Warna:**
   - Latar abu hangat dengan kartu putih. Teks hampir hitam. Teks sekunder ≥ 4,5:1. Border input ≥ 3:1.
   - Emas tidak dipakai sebagai teks di latar terang. Status memakai tint latar + teks tua.
   - Mode gelap tetap satu keluarga coklat. `gray-800` atau navy bawaan Tailwind dilarang.
8. **V8 Komposisi:**
   - Satu hero yang bisa ditindaklanjuti per layar, tanpa slogan. KPI ≤ 4 per baris.
   - Kelompokkan dengan jarak, bukan kotak. Kartu maksimal satu tingkat.
   - Aksi pemelihara (Export HTML, Reset, kontrol demo) masuk menu ⋯ atau Pengaturan demo.
   - Layout per persona: HQ *monitor-first*, Creator personal.
9. **V9 Kurangi sebelum menambah.** Setiap revisi mencatat apa yang dihapus. Kenaikan jumlah menu, KPI, tombol Filled, atau disclaimer ditolak kecuali diminta pengguna.
10. **V10 Lihat sebelum serah:**
    - Screenshot di **1440, 1024, dan 390/375**, masing-masing mode terang dan gelap, dilihat sendiri. Tulis 3 hal terburuk lalu perbaiki.
    - Review dengan skill proyek `apple-design` (`.claude/skills/apple-design`, mode Review). Aksen diganti espresso, copy tetap bahasa Indonesia.
    - Sebelum mengubah UI Cineva, pakai skill proyek `cineva-design` (`.claude/skills/cineva-design`): katalog masalah → perbaikan D1–D24, token `--cv-*`, detektor `scripts/measure.js`. Temuan baru dicatat sebagai baris D berikutnya.
    - Lulus metrik otomatis adalah syarat minimum, bukan bukti selesai.

## 3. Checklist Audit Pass/Fail (Sebelum Selesai Edit UI)

- [ ] **Layout & Overflow:** Tidak ada *horizontal overflow* di desktop (`1440×900`) maupun mobile (`390×844`).
- [ ] **Simplifikasi & Hierarki:** Maksimal 1–2 CTA primer per layar, 3–5 KPI di atas lipatan, fitur sekunder memakai *progressive disclosure*.
- [ ] **Touch Target:** Semua tombol/link/input interaktif di mobile minimal `44×44 px` dengan jarak `>= 8 px`.
- [ ] **Form Mobile:** Single-column, font input `>= 16px`, `inputmode`/`autocomplete` sesuai.
- [ ] **Tabel Mobile:** Memakai *stacked card* atau container `overflow-x-auto` terisolasi (tidak merusak lebar halaman).
- [ ] **Edge States:** Empty state, loading state, dan inline error (`role="alert"`) tersedia.
- [ ] **Ruang Mati (L1–L3):** `dead-column.js` melaporkan 0 pelanggaran di `1440×900` dan `390×844`. Tidak ada daftar tombol yang ragged, dan tidak ada pita header yang hanya terisi satu sisi.
- [ ] **Daftar → Detail (L4):** Detail yang lebih panjang dari satu layar dibuka di halaman ber-URL id, tidak ditumpuk di bawah daftar.
- [ ] **Sidebar (L5):** Menu utama dipin, grup sekunder collapse default, dan tidak ada item ganda.
- [ ] **Tanpa Redundansi (L6):** Tidak ada dua kontrol untuk satu fungsi, tidak ada judul atau identitas yang diulang di layar yang sama.
- [ ] **Token & Tipografi (V1–V2):** Semua nilai dari token. Font sistem. Maksimal 4 ukuran per layar (Body 14 di desktop, 17 di layar sentuh).
- [ ] **Tombol & Terpilih (V3–V4):** Tombol radius 10 konsentris, maksimal 1–2 Filled per layar. Gaya terpilih berbeda dari CTA.
- [ ] **Kedalaman terbatas (V5–V7):** Ada elevation dan satu hero. Tidak ada glass atau gradien di konten, kecuali kartu job thumbnail = palet (Today/Wallet). Mode gelap tetap keluarga coklat. Kontras dihitung.
- [ ] **Lihat sebelum serah (V10):** Screenshot 1440/1024/390 terang+gelap sudah dilihat. Review skill `apple-design` sudah dijalankan. Daftar yang dihapus sudah dicatat (V9).
