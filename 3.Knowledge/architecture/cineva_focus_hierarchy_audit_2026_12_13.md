# Audit psikologi fokus: titik fokus, warna fokus, dan langkah berikutnya (13 Des 2026)

> **Status (13 Des 2026, malam):** Angka kontras emas dan aturan F1–F4 tetap berlaku. Yang berubah: garis emas di semua kartu job dihapus (tinggal di satu KPI sorotan dan tier Populer); fokus visual kini dibantu shadow `--cv-shadow-cta` di tombol fokus dan shadow-2 di hero. Nilai yang berlaku ada di `3.Knowledge/riset-desain/PANDUAN-DESAIN.md` dan standar 3C.


Status:
- **F1–F3 diterapkan 13 Des 2026** (catatan keputusan K25).
- **F4–F5 diterapkan 13 Des 2026** (K26).
- **F6 masih usulan.**
Pemicu: pemilik produk menilai desain "kurang hidup dan tidak punya psikologi fokus". Yang dimaksud adalah kondisi di mana pengguna tahu langkah berikutnya, dan mata tertuju pada satu warna.
Terkait:
- [`ui_ux_simplification_mobile_standard_2026_12_10.md`](ui_ux_simplification_mobile_standard_2026_12_10.md) (aturan L1–L6, plus F1–F6 dari dokumen ini)
- [`cineva_visual_direction_density_shape_color_2026_12_13.md`](cineva_visual_direction_density_shape_color_2026_12_13.md) (radius, elevasi, gradien)
- [`cineva_mobile_ux_audit_decisions_2026_12_13.md`](cineva_mobile_ux_audit_decisions_2026_12_13.md) (K1–K24)

---

## 1. Riset: prinsip yang dipakai

| Prinsip | Inti | Sumber | Cara diukur di audit ini |
|---|---|---|---|
| Efek Von Restorff (isolasi) | Dari sekumpulan benda yang mirip, yang berbeda paling diingat dan dilihat. Efeknya hilang kalau terlalu banyak yang "beda". Jangan hanya mengandalkan warna. | [Laws of UX](https://lawsofux.com/von-restorff-effect/), [UX Planet](https://uxplanet.org/memorable-ui-elements-are-those-that-stand-out-from-the-rest-851841264c5) | Jumlah elemen berwarna primer di viewport; apakah warna primer dipakai untuk lebih dari satu makna |
| Satu aksi utama per layar | Tombol primer (isi/fill) = emphasis tinggi, maksimal satu per layar. Sekunder = garis tepi, tersier = teks. "Kalau ada dua, salah satunya keliru." | [Visa DS](https://design.visa.com/components/button/usage/), [Workday Canvas](https://canvas.workday.com/v8/components/buttons/button), [Cognite Aura](https://docs.cognite.com/aura-design-system/primitives/button), [Elastic EUI](https://eui.elastic.co/docs/components/navigation/buttons/guidelines) | `primaryCtas` = tombol/link berlatar `bg-primary` di viewport |
| Hierarki visual dan skala | Ukuran, kontras, warna, dan jarak menandai kepentingan. Pakai komponen kecil, sedang, dan besar. Satu titik fokus dominan, sisanya sekunder. | [NN/g visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/), [NN/g principles](https://www.nngroup.com/articles/principles-visual-design/), [Smashing: dominance & focal points](https://www.smashingmagazine.com/2015/02/design-principles-dominance-focal-points-hierarchy/) | Skor "menonjol" (luas × beda kecerahan + kroma) 5 teratas; rasio #1 terhadap #2 |
| Squint / blur test | Blur desain: yang masih terlihat itulah hierarki sebenarnya. Cepat, tetapi tidak ilmiah. | [NN/g squint test](https://www.nngroup.com/videos/squint-test/), [Polypane](https://polypane.app/blog/debug-your-visual-hierarchy-with-the-squint-test/) | `filter: blur(6px)` pada halaman, lalu screenshot |
| 60-30-10 dan atribut pra-atensi | ±60% netral, ±30% sekunder, ±10% aksen untuk aksi kunci. Satu warna cerah di atas latar kalem lebih efektif daripada semuanya berwarna. Batas ini pedoman, bukan rumus. | [UX Planet 60-30-10](https://uxplanet.org/the-60-30-10-rule-a-simple-way-to-creating-catchy-user-interfaces-e9e2cf957213), [NN/g preattentive dashboards](https://www.nngroup.com/articles/dashboards-preattentive/), [Vision Australia](https://visionaustralia.org/business-consulting/digital-access/Creating-accessible-digital-colour-palettes-60-30-10-design-rule) | `accentPct` = % luas viewport berlatar kromatik; `accentColors` = jumlah warna kromatik |
| Information scent dan langkah berikutnya | Pengguna menilai di setiap langkah apakah klik berikutnya membawa ke tujuan. Empty state harus memberi jalur langsung ke tugas berikutnya, dengan satu CTA. | [Atlassian empty state](https://atlassian.design/content/designing-messages/empty-state), [LogRocket empty state](https://blog.logrocket.com/ux-design/empty-state-ux) | Ada tidaknya CTA di viewport pertama dan posisi Y-nya di HP |
| Goal gradient dan Zeigarnik | Kemajuan yang terlihat ("2 dari 3") mendorong orang menyelesaikan. Tugas yang belum selesai tetap diingat. Sumber sebagian besar blog vendor, jadi anggap sebagai praktik, bukan bukti. | [LogRocket goal gradient](https://blog.logrocket.com/ux-design/goal-gradient-effect), [Userpilot](https://userpilot.com/blog/progress-bar-psychology/) | Ada tidaknya indikator progres atau "berikutnya" |
| Gerak sebagai umpan balik | Umpan balik sederhana ±100 ms, perubahan besar 200–300 ms, di atas 500 ms terasa lambat. Mode reduced-motion = "tanpa gerak", bukan "tanpa umpan balik". | [NN/g animation duration](https://www.nngroup.com/articles/animation-duration/), [GitLab feedback animation](https://design.gitlab.com/product-foundations/animation-feedback) | Jumlah elemen ber-transition/animation, ada tidaknya aturan `prefers-reduced-motion` |

## 2. Metode

- **Skrip:** `3.Knowledge/scripts/ui_focus_audit_2026_12_13/focus-audit.js`, dijalankan di browser preview.
  - Hanya mengukur **viewport pertama**, yaitu yang dilihat mata tanpa scroll.
  - Layar Creator: dashboard, campaigns, jobs, calendar, payments, studio, services.
  - Layar HQ: dashboard, campaigns, projects, calendar, services.
- **Ukuran:** 1440×900 dan 390×844, tema terang. Tema gelap belum diukur.
- **Squint test visual:** blur 6px pada dashboard Creator dan Campaign operations HQ (1440).
- **Kontras:** dihitung dengan rumus WCAG dari token nyata:
  - `--primary` = `28 46% 22%` → `#52361e`
  - teks = `rgb(42,32,24)` → `#2a2018`
  - latar = `#f3f3f1`
  - emas = `#c8922a`
- **Batasan:** skor "menonjol" adalah heuristik, bukan eye-tracking. Hasilnya menunjukkan arah, bukan bukti perilaku pengguna.

## 3. Hasil ukur

### 3.1 Desktop 1440×900

| Layar | CTA primer di viewport | Luas aksen | 3 elemen paling menonjol (skor) |
|---|---|---|---|
| creator/dashboard | 2 (Buka detail, Tambah job) | 1,4% | Visit Navi Cafe 162 > Dashboard Creator 155 > Rp 1.000.000 134 (tiga angka uang sama-sama 134) |
| creator/campaigns | 2 (campaign terpilih, tab "Ringkasan & Jadwal") | 1,6% | Judul halaman 169 > Milestone 150 > Nama campaign 121 |
| creator/jobs | 1 (Tambah job) | 1,0% | **Pengaturan demo 129** > Kolaborasi 116 > Visit Navi Cafe 104 |
| creator/calendar | 2 (tanggal terpilih "13", Tambah job) | 1,9% | Tanggal 13 136 > Judul 130 > "Tidak ada job…" 122 |
| creator/payments | **0** | 0,6% | Subjudul 224 > Rp 1.000.000 135 = Rp 400.000 135 |
| creator/studio | 3 (Konten baru, tab Studio, Buat konten pertama) | 1,8% | Judul 139 > **Pengaturan demo 128** > tagline 126 |
| creator/services | 1 | 1,1% | Judul 157 > **Pengaturan demo 129** > empty state 119 |
| hq/dashboard | 1 (Tambah job) | 1,0% | "Ringkasan keuangan" 148 > Judul 137 > angka QC 134 |
| hq/campaigns | 3 (Buat campaign, campaign terpilih, tab terpilih) | 2,0% | Judul 166 > Milestone 150 > Nama campaign 121 |
| hq/projects | 1 | 1,0% | **Pengaturan demo 129** > nama project 104 ≈ 103 |
| hq/calendar | 2 (tanggal terpilih, Tambah job) | 1,9% | Judul 145 > tanggal 136 > empty 122 |
| hq/services | 2 | 1,0% | Panel tarif dummy 176 > Judul 152 > **Pengaturan demo 129** |

### 3.2 HP 390×844

| Layar | CTA primer | Y tombol primer pertama | Luas aksen | 3 teratas |
|---|---|---|---|---|
| creator/dashboard | 2 | 468 | 2,4% | **"Hai, Creator." 114** > Judul 111 > Visit Navi Cafe 87 |
| creator/campaigns | 1, yaitu **tab terpilih, bukan aksi** | — | 2,7% | Judul 120 > tab 104 > campaign 103 |
| creator/jobs | 1 | 209 | 2,4% | Kartu 102 ≈ kartu 101 > Tambah job 88 |
| creator/calendar | 2 | 318 | 2,7% | Judul 93 > Tambah job 88 |
| creator/payments | **0** | — | 0,4% | Subjudul 126 > Judul 90 |
| hq/dashboard | 1 | **716**, di tepi bawah layar | 2,3% | **Slogan "Produksi terencana, tim selaras." 125** > Judul 98 |
| hq/campaigns | 2 | 186 | 4,4% | Judul 118 > tab 104 > campaign 103 |

### 3.3 Kontras warna fokus

| Pasangan | Rasio | Arti |
|---|---|---|
| Tombol primer `#52361e` vs teks biasa `#2a2018` | **1,45:1** | Bagi mata, tombol utama hanyalah satu benda gelap di antara teks gelap lain. Von Restorff gagal. |
| Teks `#2a2018` di atas emas `#c8922a` | 5,77:1 | Lolos AA untuk teks. Emas bisa menjadi latar tombol fokus. |
| Putih di atas emas | 2,76:1 | Gagal. Jangan pakai teks putih di atas emas. |
| Emas vs latar `#f3f3f1` | 2,49:1 | Batas tombol emas perlu tepi lebih gelap. |
| Tepi emas tua `#8a5f12` vs latar | 5,07:1 | Lolos 3:1 (1.4.11). |

### 3.4 Squint test (blur 6px, 1440)

- **Dashboard Creator:** massa paling dominan adalah **sidebar espresso di kiri**. Isi halaman berupa kartu abu-abu dengan bobot setara. Tombol coklat kecil (Buka detail, Tambah job) nyaris hilang.
- **Campaign operations HQ:** ada 3–4 bercak coklat gelap dengan bobot sama, yaitu Buat campaign, campaign terpilih, tab terpilih, dan tombol lain. Mata tidak tahu harus mendarat di mana.

### 3.5 Gerak

- Elemen dengan transisi: 13–52 per layar. Hampir semuanya transisi warna hover bawaan komponen.
- Aturan `prefers-reduced-motion` sudah ada di stylesheet.
- Tidak ditemukan umpan balik untuk perubahan status, misalnya job dibuat, pembayaran dicatat, atau deliverable dikirim, selain teks status.

## 4. Diagnosis

| ID | Temuan | Bukti | Prinsip yang dilanggar |
|---|---|---|---|
| T1 | **Tidak ada titik fokus dominan.** Elemen #1 dan #2 hampir sama kuat (rasio 1,0–1,1). Yang menang sering sapaan, slogan, atau judul, bukan informasi atau aksi. | §3.1–3.2 ("Hai, Creator.", slogan HQ, tiga angka uang sama-sama 134) | Dominance & focal point (Smashing, NN/g) |
| T2 | **Warna primer punya tiga arti:** aksi (Tambah job), status terpilih (tab, chip campaign, tanggal), dan identitas (sidebar). Di layar campaign HP, satu-satunya "primer" adalah tab terpilih, bukan aksi. | §3.1 kolom CTA, §3.4 | Von Restorff (terlalu banyak yang "beda"), satu aksi utama |
| T3 | **Warna fokus tidak "menyala".** Luas aksen 0,4–2,7% (rujukan ±10%). Warna primer berbeda dari teks hanya 1,45:1, sehingga nyaris tidak terlihat sebagai warna. Emas hampir tidak dipakai (7 elemen di dashboard). | §3.1, §3.3 | 60-30-10, atribut pra-atensi |
| T4 | **Navigasi lebih menonjol dari isi.** Sidebar gelap adalah massa terbesar saat di-blur. | §3.4 | Hierarki (navigasi itu sekunder) |
| T5 | **Langkah berikutnya tidak jelas.** Pembayaran: 0 CTA. Dashboard HQ di HP: tombol pertama di y=716. Di dashboard Creator, "Buka detail" (jadwal berikutnya) dan "Tambah job" sama-sama primer. | §3.1–3.2 | Information scent, empty state dengan satu CTA |
| T6 | **KPI sama rata.** Fee, diterima, sisa, dan barter punya bobot sama, padahal "sisa belum dibayar" adalah satu-satunya yang menuntut tindakan. | §3.1 creator/dashboard | Atribut pra-atensi (satu sorotan) |
| T7 | **Elemen demo mencuri fokus.** "Pengaturan demo" (kotak bergaris putus) masuk 3 besar di 5 layar. | §3.1 | Hierarki (yang tidak penting harus diam) |
| T8 | **"Kurang hidup" = tanpa umpan balik.** Gerak hanya hover. Perubahan status tidak "terasa". | §3.5 | Umpan balik 100–300 ms (NN/g) |

Catatan: **"Hidup" bukan berarti menambah warna di mana-mana.** Riset justru menyatakan bahwa layar terasa hidup dan fokus ketika ada **satu** warna cerah di atas dasar yang kalem, ditambah gerak kecil saat sesuatu berubah. Masalah Cineva bukan kurang warna secara umum. Masalahnya, warna merek yang gelap (espresso) dipakai sebagai warna aksi, sehingga tidak ada yang berbeda.

## 5. Usulan aturan fokus (F1–F6)

- **F1. Satu aksi utama per layar.**
  - Hanya aksi "langkah berikutnya" yang memakai fill warna fokus, maksimal 1 di viewport pertama.
  - Aksi lain: outline (sekunder) atau teks (tersier).
  - Detektor: `primaryCtas.length ≤ 1`.
- **F2. Status terpilih ≠ warna aksi.**
  - Tab, chip, atau tanggal terpilih memakai latar netral terang + teks tebal + garis bawah/tepi espresso, bukan fill warna fokus.
  - Alasannya, satu warna hanya boleh punya satu arti, yaitu "lakukan ini" (Von Restorff).
- **F3. Satu warna fokus yang memang menyala.**
  - Token baru `--focus` = emas `#c8922a`, dipakai untuk latar tombol fokus, dengan teks `#2a2018` (5,77:1) dan tepi `#8a5f12` (5,07:1).
  - Espresso tetap warna merek dan teks penting, tapi tidak lagi menjadi warna aksi.
  - Luas warna kromatik di viewport pertama: target 5–15%, maksimal 2 warna kromatik.
  - Emas tetap **bukan warna teks** di tema terang (2,76:1), sesuai dokumen arah visual.
- **F4. Titik fokus dominan.**
  - Squint test harus lulus: elemen #1 adalah informasi atau aksi utama layar, dan skornya ≥ 1,3× elemen #2.
  - Sapaan, slogan, judul halaman, dan elemen demo tidak boleh menang.
  - Satu KPI yang butuh tindakan diberi sorotan (warna fokus atau ukuran); sisanya netral.
- **F5. Langkah berikutnya selalu terlihat.**
  - Setiap layar punya satu "langkah berikutnya" di viewport pertama HP (y ≤ 600).
  - Dashboard memakai kartu "Berikutnya" dengan progres ("2 dari 3 deliverable", "sisa Rp 600.000"), memanfaatkan goal gradient dan Zeigarnik.
  - Empty state wajib punya satu CTA.
- **F6. Hidup = umpan balik, bukan dekorasi.**
  - Gerak hanya untuk perubahan status: tombol ditekan (±100 ms), item baru masuk atau sukses (200–300 ms), angka progres berubah.
  - Tidak boleh lebih dari 500 ms, dan tidak ada animasi loop dekoratif.
  - `prefers-reduced-motion`: perubahan tetap terlihat (warna/ikon), tanpa gerak.
- **Pendukung untuk T4 dan T7:**
  - Sidebar diturunkan bobotnya: latar sidebar lebih terang/netral, atau isi halaman diberi satu permukaan fokus yang lebih kuat. Ini diputuskan saat token diterapkan.
  - "Pengaturan demo" dipindah ke menu Akun di header (pola K24), atau dibuat teks kecil tanpa kotak.

## 6. Penerapan per layar (usulan)

| Layar | Langkah berikutnya (fill `--focus`) | Turunkan |
|---|---|---|
| Dashboard Creator | Kartu "Berikutnya": job terdekat + progres + tombol fokus "Buka detail" | "Tambah job" → outline; sapaan "Hai, Creator." → teks kecil; KPI: sorot "Sisa" saja |
| Assignment (Creator) | Aksi assignment aktif (Kirim deliverable / Ambil assignment) | Tab dan chip campaign terpilih → pola F2 |
| Kolaborasi | "Tambah job" | Tab Aktif/Arsip → pola F2 |
| Kalender | "Tambah job" (atau "Buka job" bila tanggal punya job) | Tanggal terpilih → cincin espresso, bukan fill |
| Pembayaran | "Catat pembayaran" pada job dengan sisa terbesar | Kartu lunas → diam |
| Dashboard HQ | "Buka antrean QC" bila ada antrean, jika tidak "Buat campaign" | Slogan → hapus atau kecilkan; "Tambah job" → outline |
| Campaign operations HQ | "Buat campaign" atau aksi QC yang menunggu | Tab dan campaign terpilih → pola F2 |

## 7. Urutan implementasi yang disarankan

1. Token `--focus`/`--focus-foreground`/`--focus-border` di adapter tema Cineva (`CinevaVendorTheme`), bukan di paket HOTS.
2. Varian tombol `focus` di sisi Cineva (wrapper), lalu pola F2 untuk tab, chip, dan tanggal terpilih.
3. Dashboard Creator dan HQ: kartu "Berikutnya" + sorotan satu KPI (F4, F5).
4. Pembayaran dan empty state: CTA tunggal (F5).
5. Umpan balik gerak (F6) setelah hierarki benar. Gerak di atas hierarki yang salah hanya menambah kebisingan.
6. Jalankan ulang `focus-audit.js` + blur test di 1440 dan 390, tema terang dan gelap. Kriteria lulus: F1 ≤ 1, F3 luas 5–15%, F4 rasio ≥ 1,3, F5 y ≤ 600.

### 7.1 Hasil setelah F1–F3 (13 Des 2026)

| Metrik | Sebelum | Sesudah |
|---|---|---|
| Tombol berfill di viewport (1440, 12 layar) | 0–3 per layar, termasuk status terpilih | Fokus emas ≤ 1 per layar. Fill primer lain 0, kecuali submit form tarif HQ. |
| Status terpilih (tab, chip, tanggal) | Fill espresso, sama dengan aksi | Krem + cincin espresso, teks tebal; diumumkan lewat ARIA |
| Blur test dashboard Creator | Tidak ada titik berwarna yang menonjol, sidebar dominan | Satu titik emas ("Buka detail") di area konten; sidebar masih dominan |
| Luas aksen | 0,4–2,7% | 0,3–4,4% (praktis tidak berubah) |

- **Kalibrasi ulang F3-luas.** Satu tombol mengisi ±1% layar. Target 5–15% dari 60-30-10 mencakup semua aksen (ikon, garis, sorotan KPI, kartu "Berikutnya"), bukan hanya tombol. Ukur ulang setelah F4/F5 diterapkan, dan jangan memaksa luas dengan memperbanyak tombol (itu melanggar F1).
- **Keterbatasan alat ukur.** Di tema gelap, metrik luas aksen tidak valid. Permukaan coklat gelap terhitung sebagai warna kromatik sehingga angkanya 38–64%. Metrik F1 (jumlah tombol fokus) tetap valid.

### 7.2 Hasil setelah F4–F5 (13 Des 2026)

| Layar (1440) | Tombol fokus | Elemen #1 (skor) | Rasio #1/#2 | F4 |
|---|---|---|---|---|
| Dashboard Creator | Buka detail | Judul jadwal berikutnya (253) | 1,62 | lolos |
| Assignment Creator | Kerjakan sekarang | Langkah berikutnya (269) | 1,59 | lolos |
| Pembayaran | Catat pembayaran | "Catat pembayaran …" (271) | 1,51 | lolos |
| Dashboard HQ | Buka antrean QC | "n kiriman menunggu QC" (270) | 1,69 | lolos |
| Kolaborasi, Kalender, Studio, Layanan, Projects, Campaign ops HQ | 1 per layar | Judul halaman / kartu daftar | 1,0–1,2 | belum |

- **F5:** di 390×844, semua 10 layar yang diukur menampilkan tombol fokus tanpa scroll (y 133–425).
- **Koreksi (K27):** rasio di tabel ini diukur dengan alat versi lama, yang memakai lebar kotak elemen. Dengan lebar teks nyata, dashboard Creator hanya 1,03. Angka yang berlaku ada di §7.3.
- **Kalibrasi F4 (DITOLAK pengguna 13 Des 2026 — F4 wajib di semua layar, lihat §7.3):** rasio ≥ 1,3 diwajibkan untuk **layar pusat**, yaitu dashboard, pembayaran, dan assignment, tempat pengguna bertanya "apa selanjutnya?".
  - Di **layar daftar/alat**, isi utamanya adalah daftar yang setara. Di sana cukup F1 (satu aksi fokus emas) dan judul halaman tidak boleh lebih menonjol dari aksi itu saat blur test.
  - Alasan: memaksa satu kartu daftar lebih menonjol dari kartu lain justru menyesatkan.

### 7.3 F4 di semua layar, alat ukur dikoreksi (13 Des 2026, K27)

| Ukuran / tema | Layar lolos (≥ 1,3) | Rasio terendah | Tombol fokus | Tombol isi lain | Overflow |
|---|---|---|---|---|---|
| 1440 terang | 26/26 | 1,59 (dashboard Creator) | ≤ 1 | 0 | 0 |
| 390 terang | 26/26 | 1,43 (Estimator) | ≤ 1, y ≤ 592 | 0 | 0 |
| 390 gelap | 26/26 | 1,31 (dashboard Creator) | ≤ 1 | 0 | 0 |

- **Alat ukur, revisi 13 Des 2026:**
  - Lebar teks diukur dengan `Range`.
  - Elemen dengan simpul teks langsung ikut dihitung.
  - Gradien dibaca dari warna stop pertamanya.
  - `details` yang tertutup dikecualikan.
  - Tombol kirim HOTS di dalam `[data-cineva-focus-submit]` dihitung sebagai aksi fokus.
  - Keluaran `dominance` (rasio #1/#2).
- **Pola yang dipakai:**
  - Setiap layar punya satu `NextStepCard` (atau hero setara) yang judulnya berasal dari data layar itu.
  - Judul halaman 18/20px berfungsi sebagai orientasi.
  - Judul seksi yang mengulang judul halaman dihapus atau dikecilkan (L6).

## 8. Belum dicakup

- Tema gelap, karena kontras emas di latar gelap berbeda dan harus diukur ulang.
- Uji dengan pengguna nyata (5 kreator, 5 staf HQ): "ke mana mata Anda pertama kali?" dan "apa yang akan Anda lakukan selanjutnya?".
- Laporan Excel audit (AGENTS.md) belum dibuat.
