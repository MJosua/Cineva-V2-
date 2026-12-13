# Audit Desain Aplikasi Cineva (HOTS Frontend)

> **Status (13 Des 2026, malam):** berkas ini adalah **bukti riset/audit per 13 Des pagi** dan tidak diubah isinya. Nilai yang sudah diputuskan dan terpasang ada di `PANDUAN-DESAIN.md` (lihat bagian 10 "Yang sudah tidak berlaku"). Bila berbeda, panduan yang berlaku.

> | Temuan | Status 13 Des malam |
> |---|---|
> | B1 kartu gelap navy | **Selesai**: `rgb(35,30,26)`, selektor `.rounded-lg.border:is(.bg-card,.bg-white)` |
> | B2 teks 12–14px, 6–7 ukuran | **Selesai sebagian**: tidak ada lagi teks 12px, skala token terpasang; batas "≤ 4 ukuran per layar" belum diaudit ulang |
> | B3 terpilih = CTA | **Sebagian**: tab aktif terangkat (bukan isi espresso); varian terpilih untuk chip dan tanggal belum |
> | M1 jarak tanpa ritme | Belum (token spasi belum dibuat) |
> | M2 radius dan kedalaman | **Selesai**: radius 6/10/12/16, shadow 0/1/2/inset/cta |
> | M3 lapisan override | Masih ada; aturan baru memakai token dan atribut data, bukan selektor kelas acak |
> | M4 kartu di mana-mana | Sebagian: kartu entitas kini Album, kartu alat standar; kartu di dalam kartu campaign belum dikurangi |
> | M5–M12, Minor | Belum dicek ulang |


Disusun 13 Desember 2026. Hanya audit, tidak ada kode aplikasi yang diubah.

**Objek:** `Cineva-V2-/1.Frontend/HOTS` lewat `cineva-preview.html`. Ini preview data dummy tanpa login. Lingkupnya fitur `src/features/cineva-*` dan `creator-space`, ditambah komponen bersama yang ikut tampil.

**Acuan:**
- `KNOWLEDGE-UI-UX-PSIKOLOGI.md` §2, §7, §8 dan §13
- `STANDAR-MOBILE-RESPONSIVE.md`
- `ui_ux_simplification_mobile_standard_2026_12_10.md` (L1–L6)
- Riwayat revisi pengguna di `00-pola-revisi-pengguna.md` dan `cineva_mobile_ux_audit_decisions_2026_12_13.md` (K1–K24)

**Bukti:**
1. **Screenshot.** Disimpan di `screenshots/01–13-*.jpg`. Screenshot 1440px tersimpan dengan lebar 800px karena batas pane browser, jadi angka ukurannya diambil dari DOM, bukan dari gambar.
2. **Pengukuran DOM.** Ukuran font yang tampil, bobot, radius, target sentuh, tinggi halaman, posisi item pertama, dan warna latar terhitung.
3. **Hitungan kelas di kode.** Mencakup 71 file `.tsx` dengan total 10.777 baris.

---

## 0. Ringkasan dalam satu paragraf

Secara **teknis** aplikasi ini sudah cukup patuh:
- overflow horizontal 0 di semua layar yang diuji;
- 0 target sentuh di bawah 44px di 375px;
- warna hampir seluruhnya memakai token semantik (0 hex di TSX, hanya 14 kelas palet mentah);
- ring fokus sudah 7:1, ada `prefers-reduced-motion`, dan ada state `role="alert"`/skeleton.

Masalahnya ada di **komposisi dan sistem visual**, dan justru itu yang terus dikoreksi pengguna:
- tipografi kecil dengan terlalu banyak ukuran;
- jarak tanpa ritme;
- satu gaya "isi espresso" dipakai untuk semua jenis penekanan;
- kartu dan teks yang terus ditambahkan tanpa ada yang dibuang;
- lapisan CSS override yang menambal per kasus.

Audit selama ini mengukur hal yang mudah diukur (overflow, 44px). Hal yang terlihat mata, seperti hierarki, ritme, dan keheningan, tidak punya aturan dan tidak pernah dicek dari screenshot.

---

## 1. Data ukur

### 1.1 Token di kode (`src/features/cineva-*`, `creator-space`)

| Aspek | Temuan | Penilaian |
|---|---|---|
| Ukuran teks | `text-sm` 451 · `text-xs` 261 · `text-base` 35 · `text-lg` 11 · `text-xl` 17 · `text-2xl` 20 · `text-3xl` 1 | Isi didominasi 14px dan 12px. 16px hampir tidak dipakai |
| Bobot | `font-medium` 195 · `font-semibold` 169 · `font-normal` 7 · `font-bold` 1 | Medium dan semibold dipakai bergantian untuk peran yang sama |
| Padding | 14+ nilai: `p-1.5` 115, `px-3` 87, `p-3` 80, `p-4` 65, `py-2` 62, `px-4` 36, `px-2` 29, `py-0.5` 26, `px-2.5` 22, `p-5` 18, … | Banyak setengah langkah (0.5, 1.5, 2.5). Tidak ada skala |
| Gap/stack | `gap-2` 165, `space-y-2` 78, `gap-3` 71, `space-y-3` 67, `space-y-1` 51 … nilai terbesar `space-y-6`/`gap-6` (24px), masing-masing hanya 2–3 kali | Jarak antar-section hampir sama dengan jarak di dalam grup |
| Radius | `rounded-md` 256 · `rounded` 41 · `rounded-full` 14 · `rounded-lg` 13 · `rounded-sm` 3, dengan `--radius: 0.375rem` | Di browser terukur 2 / 4 / 6 / 9999px |
| Shadow | 5 pemakaian. Vendor CSS memaksa `box-shadow:none` | Praktis tanpa kedalaman |
| Warna | 0 hex di TSX, 14 kelas palet mentah (amber/stone) | **Baik** |
| Target sentuh | `min-h-[44px]` 82 · `min-h-11` 29 · `h-11` 55 · `min-h-[36px]` 9 · `size="sm"` 30 | Satu nilai ditulis dengan tiga ejaan, dan masih ada nilai 36px |
| Tombol | `<Button>` 135 (outline 86, secondary 24, ghost 1) + `<button>` mentah 76 | Ada dua sistem tombol |
| Keterbacaan kode | 71 baris > 300 karakter | Kelas panjang dalam satu baris sulit ditinjau |

### 1.2 Di layar (DOM terukur)

| Layar | Ukuran font tampil | Bobot | Elemen isi-espresso di atas lipatan | Tinggi dokumen 375px | Catatan |
|---|---|---|---|---|---|
| HQ dashboard 1440 | 7 ukuran (12/14/16/18/20/24/30). 12px paling banyak (36 node) | 4 (400/500/600/700) | 1 | 1.864px | Kartu project pertama di y=900, **di bawah lipatan 812** |
| HQ campaigns 1440 | 6 ukuran. **12px: 99 node**, 14px: 70 | 4 | **3** ("Buat campaign", chip campaign terpilih, tab aktif) | **3.971px (≈4,9 layar)** | |
| Creator dashboard 1440 | 7 ukuran | 4 | 2 | – | |
| Estimator 1440 | 6 ukuran | 4 | 2 (tab aktif + "Hitung estimasi") | – | |
| Semua layar 375 | – | – | – | – | Overflow 0, target < 44px: 0 |

---

## 2. Temuan

### Blocker

**B1. Mode gelap: kartu berwarna navy, bukan espresso** (`screenshots/10-creator-dashboard-375-dark.jpg`)
- `packages/ui-kit/src/components/card.tsx:13` memakai `bg-card … bg-white dark:bg-gray-800`.
- Kelas palet mentah itu menimpa token `--card`, sehingga di mode gelap kartu tampil `rgb(31,41,55)` (biru abu Tailwind). Sementara latar, header, dan sidebar berwarna espresso.
- Akibatnya seluruh mode gelap terlihat seperti dua tema yang bertabrakan.
- Perbaikan tidak boleh di paket HOTS (AGENTS.md). Jalurnya adapter vendor, atau usulan upstream untuk menghapus `bg-white dark:bg-gray-800` karena `bg-card` sudah ada.
- Ini sekaligus bukti bahwa mode gelap tidak pernah dilihat setelah dibuat.

**B2. Teks isi 12–14px dengan 6–7 ukuran per layar**
- Standar proyek: isi ≥ 16px, maksimal 4 ukuran dan 2 bobot (KNOWLEDGE §2, STANDAR §2).
- Yang terjadi di layar:
  - 12px adalah ukuran paling sering di semua layar yang diukur (HQ campaigns: 99 dari 176 node teks);
  - deskripsi brief campaign ditulis 12–14px;
  - ada 4 bobot.
- Ini satu-satunya penyebab terbesar kesan "padat dan murah", bukan "tenang dan premium". Teks isi Apple adalah 17pt, dan hierarkinya dibangun dari ukuran + bobot dengan sedikit langkah.

**B3. Status "terpilih" memakai gaya yang sama dengan CTA utama**
- Lokasi:
  - chip campaign terpilih: `CampaignDesk.tsx:350` dan `:491` (`border-primary bg-primary text-primary-foreground`);
  - tab aktif (Ringkasan & Jadwal, Budget estimator);
  - tanggal terpilih di kalender (`CalendarView`).
- Semuanya diisi espresso yang sama dengan "Buat campaign" atau "Tambah job".
- Di HQ campaigns ada 3 blok espresso di atas lipatan, jadi mata tidak tahu mana yang merupakan aksi. Ini melanggar "1 CTA primer" (standar §1.3) dan Law of Similarity (fungsi berbeda harus tampil berbeda).

### Major

**M1. Jarak tanpa ritme**
- Ada 14+ nilai padding, setengah langkah paling sering (`p-1.5` 115×). Jarak terbesar antar-section 20–24px, hampir sama dengan jarak di dalam kartu (12–16px).
- Akibatnya pengelompokan tidak terbaca lewat jarak (Gestalt proximity), jadi semuanya terpaksa dibungkus kartu.
- Acuan KNOWLEDGE §2: dalam grup 4–12px, antar grup 24–48px, antar section 64px+.

**M2. Radius dan kedalaman tanpa sistem**
- Ada empat radius tanpa hubungan: 2 (tab), 4 (tombol, input), 6 (kartu), dan pill.
- `cineva-vendor.css:131-134` memaksa kartu menjadi 6px dan `box-shadow:none`.
- Usulan 8/12/16 + elevation 0/1/2 di `cineva_visual_direction…_2026_12_13.md` belum diterapkan.
- Keluhan pengguna R5 ("terlalu polos") dan R6 ("aturan radius/shadow") berasal dari sini.

**M3. Lapisan CSS override melawan komponen**
`cineva-vendor.css` mengubah tampilan lewat selector turunan, bukan lewat token:

| Baris | Override |
|---|---|
| :100–105 | `.max-w-7xl` dipaksa 100% |
| :120 | `.text-primary-foreground` dipaksa `#fff` |
| :135–138 | `main article.rounded-lg` dipaksa padding 20/24 |
| :196–202 | `main button` di ≤768px menjadi `white-space:normal; overflow-wrap:anywhere`, sehingga label tombol bisa terpotong di tengah kata |

- Kode komponen jadi tidak lagi menggambarkan hasil di layar.
- K3 membuktikan risikonya: aturan `min-height` tombol pernah meregangkan checkbox menjadi batang.

**M4. Kartu di mana-mana, termasuk kartu di dalam kartu, dan "hero" bergaya marketing**
- Dashboard HQ dibuka dengan tagline "Produksi terencana, tim selaras." (`CinevaProgram.tsx:248`). Ini tagline marketing di UI aplikasi (anti-pattern §7) dan memakan 180px di HP.
- Header campaign berupa kartu yang hanya berisi deskripsi fitur dan tombol (`CampaignDesk.tsx:170`).
- "Milestone campaign" adalah kartu berisi 3 kartu. Objective/Audience/Key messaging juga 3 kartu (`CampaignDesk.tsx:506-520`).
- Kartu-kartu ini tidak lulus Delete Test.

**M5. Redundansi yang masih tersisa (L6)**
- Estimator: "Budget estimator" muncul **4×** (menu, judul halaman, tab, judul kartu), ditambah heading "Estimator & simulasi" (`EstimatorView.tsx:23, 287, 314`; `screenshots/05`).
- Identitas produk muncul 4×:
  - header "Cineva HQ / Internal Operations Workspace";
  - sidebar "Cineva. Production house workspace";
  - pill "Workspace aktif" yang tidak memberi informasi;
  - footer "Cineva · HOTS Foundation".
- Logo di header justru bertuliskan **"HOTS"** (`AppLayout.tsx:224`), bertabrakan dengan merek Cineva.

**M6. Item sejenis terbungkus tidak rata (L2)**
- Filter "Semua / Berjalan / Menunggu bayar / Selesai" pecah 2 baris **bahkan di 1440px** (`JobCards.tsx:77` `flex flex-wrap`; `screenshots/01, 03, 04`).
- Tab Estimator di 375px terbungkus 2 + 1 (`screenshots/12`).

**M7. Layar pertama mobile tidak memuat pekerjaan**
- Dashboard HQ: item kerja pertama di y=900 (lipatan 812).
- Campaign HQ setinggi 4,9 layar.
- Header Creator terbungkus 4 baris ("Cineva / Creator Space / Creator / Collaboration Workspace"), sekitar 100px.
- Bar bawah belum aktif (`navigation.ts:34` `TODO(human)`), jadi semua perpindahan masih lewat hamburger (NN/g: tersembunyi 57% vs kombinasi 86%).

**M8. Bahasa campur, format tidak konsisten, dan catatan teknis di permukaan**
- Menu HQ: "Campaign operations", "Projects", "Brand & clients", "Crew & schedule", "Budget estimator", "Inbox CS" (`navigation.ts:44-70`).
- Label "Objective / Audience / Key messaging" (`CampaignDesk.tsx:506-514`).
- Format tanggal: chip "Mulai: 2026-10-20" dan milestone ISO, padahal di tempat lain "12 Des 2026".
- Catatan untuk developer yang tampil ke pengguna:
  - "Jadwal WIB · 2026-12-13 · reminder lokal, belum terhubung kalender eksternal." (`CalendarView.tsx:60`)
  - "Campaign dan project produksi memakai data demo terpisah." (`CinevaProgram.tsx:347`)

**M9. Kontrol demo masih bersaing dengan tugas**
- "Lihat 3 akun dari Excel" berupa tombol di kartu sapaan kreator (`CinevaProgram.tsx:265`).
- "Demo: Workspace dummy" sebaris dengan CTA "Permintaan jasa baru".
- "▶ Konfigurasi tarif dummy" dan "Pengaturan demo" ada di hampir setiap halaman (`screenshots/06`).
- K11 hanya memindahkannya ke lipatan, tidak memisahkannya dari mode kerja.

**M10. Bocoran persona**
- Halaman Creator "Assignment campaign" menampilkan teks HQ "Kelola brief, jadwal tahap, rencana konten, pendaftaran, dan progres talent…" (`CampaignDesk.tsx:170`), menu ⋮ HQ, dan tab "Talent & QC (4)" (`screenshots/09`).
- K20 (daftar dan detail ditumpuk) masih terbuka.

**M11. Input tampak nonaktif**
- `packages/ui-kit/src/components/input.tsx:12` memakai isian `bg-secondary/50`, sehingga form estimator terlihat abu seperti disabled (`screenshots/05, 12`).
- Select dan input punya latar berbeda.

**M12. Empty state dan ruang mati**
- Layanan: hanya teks "Belum ada permintaan untuk workspace ini.", tanpa aksi di tempat.
- Kalender: "Daftar project 0" tetap menampilkan kolom pencarian dan 4 filter untuk 0 item (`screenshots/04, 11`).
- Estimator 1440: kolom kanan "Rincian penawaran" kosong setengah layar sampai form dihitung (pelanggaran L1).

### Minor

- **m1. Ikon sama untuk arti berbeda** (`navigation.ts`): `BriefcaseBusiness` untuk Projects dan Layanan, `Sparkles` untuk Content Studio dan Paket layanan, `Users` untuk Brand & clients dan Inbox CS.
- **m2. Tiga ejaan untuk target 44px**, dan 9× `min-h-[36px]`. `size="sm"` (36px) masih 30×, hanya dikompensasi CSS di HP.
- **m3. Medium dan semibold dipakai acak** untuk judul kartu, label, dan badge.
- **m4. Garis emas 2px di atas kartu KPI dan job** (`cineva-vendor.css:206-211`) hanya dekorasi tanpa makna. Emas sebagai teks hanya 2,76:1.
- **m5. Teks 10px di header `AppLayout`** (2 node, paket bersama).
- **m6. Label grup sidebar** memakai huruf kapital kecil dengan tracking lebar, gaya ketiga yang tidak dipakai di tempat lain.
- **m7. Dua sistem tombol**: `<Button>` 135 dan `<button>` mentah 76.

### Yang sudah baik (pertahankan)

- Overflow 0 di 375 dan 1440.
- 0 target < 44px di HP.
- Ring fokus 7:1.
- `prefers-reduced-motion`, `color-scheme`, dan `viewport-fit=cover`.
- Warna hampir sepenuhnya semantik.
- Kontras teks muted sekitar 6,6:1 di latar terang.
- Skeleton dan `role="alert"` dengan tombol "Coba lagi".
- Disiplin L1–L6 sudah tertulis.

---

## 3. Seberapa jauh dari "tenang, rapi, premium" ala Apple

| Dimensi | Skor 1–5 | Alasan singkat |
|---|---|---|
| Tipografi | **1** | 12–14px dominan, 7 ukuran, 4 bobot. Apple: isi 17pt, sedikit langkah, hierarki jelas |
| Ritme jarak | **2** | Tidak ada skala. Antar-section ≈ dalam grup |
| Hierarki / fokus | **2** | Isi espresso dipakai untuk CTA, terpilih, dan tanggal |
| Keheningan (sedikit elemen) | **2** | Hero, deskripsi, catatan demo, identitas 4×, kartu dalam kartu |
| Konsistensi bentuk | **2** | Radius 2/4/6/pill, tanpa elevation |
| Warna | **3** | Token rapi. Mode gelap rusak (navy) dan emas tanpa peran jelas |
| Responsif teknis | **4** | Overflow 0, target 44px. Lipatan dan header masih boros |
| Aksesibilitas | **4** | Fokus, alert, dan motion baik. Ukuran teks kecil |
| Bahasa & suara | **2** | Campur Inggris, catatan teknis, tagline |

Rata-rata ≈ **2,4/5**. Aplikasinya *benar secara teknis, tapi belum dirancang secara visual*.

---

## 4. Pola kesalahan berulang: kenapa desain terus perlu revisi

Ini bagian terpenting. Tiap pola diberi bukti dari kode dan dari riwayat revisi (R = `00-pola-revisi-pengguna.md`, K = keputusan audit).

### P1. Tidak ada sistem token visual sebelum layar digambar
- **Gejalanya:**
  - tidak ada skala tipe, skala jarak, skala radius, maupun elevation;
  - setiap layar memilih nilainya sendiri, sehingga muncul 7 ukuran font, 14 padding, dan 4 radius;
  - pengguna akhirnya harus meminta aturannya sendiri (R6: "aturan radius, border, shadow perlu dikembangkan").
- **Akar:** kerja dimulai dari default shadcn dan class Tailwind per elemen. Tidak ada keputusan desain tingkat sistem.

### P2. Menambal per kasus lewat CSS override, bukan memperbaiki sumbernya
- **Gejalanya:**
  - `cineva-vendor.css` membesar dengan selector seperti `main button`, `main article.rounded-lg`, dan `.max-w-7xl`;
  - di audit K, sebagian perbaikan langsung diterapkan lewat selector global (K4, K14 "diperbaiki sekali di CSS vendor"), bukan di komponen;
  - perbaikan seperti itu memunculkan bug baru (K3: checkbox jadi batang).
- **Akar:** aturan "jangan ubah paket HOTS" ditafsirkan sebagai "timpa dengan selector", bukan "buat komponen/varian adapter Cineva".

### P3. Satu gaya penekanan untuk segalanya, jadi hierarkinya datar
- **Gejalanya:** CTA, item terpilih, tab aktif, dan tanggal terpilih semuanya isi espresso. Badge, chip, garis emas, dan label kecil punya bobot visual yang setara.
- **Akibatnya:** pengguna merasa "polos" (R5) dan meminta gradien atau glass. Padahal masalahnya bukan kurang efek, melainkan **tidak ada yang sengaja menonjol** (Von Restorff).

### P4. Desain bertambah, tidak pernah dikurangi (aditif)
- **Gejalanya:**
  - setiap fitur menjadi kartu, section, atau menu baru;
  - setiap halaman mendapat deskripsi;
  - kontrol lama dipertahankan saat kontrol baru ditambahkan.
- **Buktinya:**
  - K10: 8 KPI.
  - K11: kontrol demo di header.
  - K21: dua pemilih bulan.
  - K24: 13 menu.
  - Estimator: label yang sama 4×.
  - Identitas produk 4×.
- Delete Test tertulis di standar, tetapi tidak dijalankan sebelum layar diserahkan. Hasilnya pengguna yang menjalankannya (R4).

### P5. Diverifikasi dengan metrik, bukan dengan mata
- **Gejalanya:**
  - audit otomatis (overflow, 44px, font input 16px) lulus semua, padahal hampir semua koreksi pengguna soal komposisi: kolom kosong, pita satu sisi, posisi lonceng (R1–R3);
  - mode gelap rusak (B1) dan filter terbungkus di 1440 (M6) lolos, karena tidak ada yang melihat screenshot sebelum serah.
- **Akar:** "lulus checklist" dianggap sama dengan "terlihat bagus". R8 (pengguna meminta uji visual) adalah reaksi terhadap pola ini.

### P6. Batasan teknis mengunci keputusan desain
- **Gejalanya:**
  - label dipertahankan demi skrip e2e: "Export Worksheet ▾", "Bulan kalender", "Talent & QC", "Workspace dummy";
  - `AppLayout` tidak boleh diubah, sehingga logo "HOTS", header 4 baris, dan teks 10px tetap ada, dan aksi header ditaruh lewat portal dengan selector DOM rapuh (K23).
- **Akar:** desain menyesuaikan diri dengan tes dan paket bersama, bukan sebaliknya. Usulan upstream (`headerActions`, perbaikan Card) dicatat tetapi tidak didorong.

### P7. Tidak ada aturan bahasa dan suara
- **Gejalanya:**
  - Inggris dan Indonesia bercampur (K8 hanya menangani label status);
  - catatan teknis dan demo tampil ke pengguna;
  - ada tagline marketing;
  - tanggal ISO berdampingan dengan tanggal lokal.
- **Akar:** teks UI ditulis sebagai efek samping kode, bukan sebagai bagian desain.

### P8. Komponen dipakai bersama tanpa memisahkan persona
- **Gejalanya:**
  - `CampaignDesk`, `JobCards`, dan dashboard dirender sama untuk HQ dan Creator, sehingga kreator membaca copy HQ, melihat ⋮ HQ, dan tab QC (M10);
  - kebutuhan kreator ("apa berikutnya", K16) baru ditambahkan setelah ditemukan.
- **Akar:** reuse komponen diprioritaskan (aturan AGENTS.md) tanpa parameter `audience` untuk copy, aksi, dan kepadatan.

**Inti diagnosis:** revisi bukan terjadi karena kurang pengetahuan. Standarnya sudah banyak, bahkan berlebih. Revisi terjadi karena **(a) tidak ada sistem visual yang memaksa konsistensi**, **(b) tidak ada langkah "kurangi" dan "lihat" sebelum serah**, dan **(c) perbaikan dilakukan per gejala**. Akibatnya setiap layar baru mengulang kesalahan yang sama.

---

## 5. Sepuluh aturan yang harus dipegang ke depan

1. **Token dulu, layar kemudian. Nilai di luar token ditolak.**
   - Tipe: 12 caption · 14 sekunder · 16 isi · 20 judul section · 24 judul halaman · 32 angka KPI.
   - Bobot: 400 dan 600 saja.
   - Jarak: 4 · 8 · 12 · 16 · 24 · 32 · 48.
   - Radius: 8 kontrol · 12 kartu · 16 overlay · pill.
   - Elevation: 0 / 1 / 2.
   - Ditulis sebagai variabel di adapter vendor. Tidak ada `p-1.5`, `text-[..]`, `min-h-[44px]`, atau `rounded` tanpa sufiks.
2. **Teks isi 16px.** 12px hanya untuk metadata. Maksimal 4 ukuran dan 2 bobot per layar. Hierarki dibangun dari ukuran dan jarak, bukan dari kotak.
3. **Satu isi espresso per layar, yaitu CTA utama.** Item terpilih, tab aktif, dan tanggal terpilih memakai gaya "terpilih" tersendiri (latar lembut + teks 600 + garis/indikator), tidak pernah gaya CTA.
4. **Kurangi sebelum menyerahkan.**
   - Setiap layar lulus Delete Test: tanpa tagline, tanpa deskripsi fitur, tanpa identitas berulang, tanpa catatan teknis/demo.
   - Satu fungsi satu kontrol, satu informasi satu tempat (L6).
5. **Kelompokkan dengan jarak, bukan dengan kotak.**
   - Kartu hanya untuk objek yang bisa diketuk atau dipisahkan. Tidak ada kartu dalam kartu.
   - Jarak antar-section ≥ 32px, di dalam grup 8–12px.
6. **Perbaiki di sumber.**
   - Masalah tampilan diperbaiki di token atau komponen/varian Cineva, bukan selector turunan `main …`.
   - Masalah paket bersama dicatat sebagai usulan upstream sekaligus diberi varian adapter.
   - Label e2e mengikuti desain, dan skrip diperbarui bersamaan.
7. **Satu bahasa, satu suara.**
   - Bahasa Indonesia, label "kata kerja + benda", tanggal "12 Des 2026", angka uang utuh.
   - Kontrol demo hanya di satu tempat (menu akun → Pengaturan demo) dan hilang di mode produksi.
8. **Rancang per persona.** Komponen bersama menerima `audience` (hq/creator) untuk copy, aksi, dan kepadatan. Kreator tidak melihat istilah, menu, atau tab HQ.
9. **Lihat sebelum serah.**
   - Setiap layar yang disentuh: screenshot 375 dan 1440, mode terang dan gelap, dilihat sendiri dan dilampirkan.
   - Lulus metrik otomatis adalah syarat minimum, bukan bukti selesai.
10. **Mobile: pekerjaan di layar pertama.**
    - Item kerja pertama terlihat tanpa scroll.
    - Halaman ≤ 3 layar, atau dipecah daftar → detail ber-URL (L4).
    - Bar bawah aktif dengan 4 tujuan.
    - Empty state berisi satu kalimat + satu aksi, dan pencarian/filter disembunyikan saat 0 item.

---

## 6. Urutan perbaikan yang disarankan

1. **B1:** override kartu mode gelap di adapter, plus usulan upstream untuk `card.tsx`.
2. **P1 / aturan 1:** definisikan token tipe, jarak, radius, dan elevation di `cineva-vendor.css` sebagai variabel. Setelah itu buang override selector satu per satu (M3).
3. **B3:** varian "terpilih" untuk chip, tab, dan tanggal.
4. **B2:** naikkan isi ke 16px di layar campaign dan dashboard. Rapikan ke 4 ukuran.
5. **M4, M5, M8, M9:** sapu Delete Test per layar (hero, deskripsi, identitas, catatan demo, bahasa).
6. **M7 / K20:** bar bawah (`TODO(human)`) dan daftar → detail campaign.

## Lampiran: screenshot

| File | Layar |
|---|---|
| `screenshots/01-hq-dashboard-1440.jpg` | Dashboard HQ, 1440 |
| `screenshots/02-hq-campaigns-1440.jpg` | Campaign operations, 1440 |
| `screenshots/03-creator-dashboard-1440.jpg` | Dashboard Creator, 1440 |
| `screenshots/04-hq-calendar-1440.jpg` | Crew & schedule, 1440 |
| `screenshots/05-hq-estimator-1440.jpg` | Budget estimator, 1440 |
| `screenshots/06-hq-services-1440.jpg` | Layanan & inquiry, 1440 |
| `screenshots/07-hq-dashboard-375.jpg` | Dashboard HQ, 375 |
| `screenshots/08-hq-campaigns-375.jpg` | Campaign operations, 375 |
| `screenshots/09-creator-campaigns-375.jpg` | Assignment campaign (Creator), 375 |
| `screenshots/10-creator-dashboard-375-dark.jpg` | Dashboard Creator, 375, mode gelap |
| `screenshots/11-creator-calendar-375.jpg` | Kalender visit, 375 |
| `screenshots/12-hq-estimator-375.jpg` | Budget estimator, 375 |
| `screenshots/13-hq-drawer-375.jpg` | Drawer navigasi, 375 |

Batasan audit:
- Tidak menguji layar login/produksi dengan API sungguhan.
- Tidak menguji zoom 200/400%.
- Tidak menguji pembaca layar.
- Screenshot 1440 diperkecil oleh pane browser.
