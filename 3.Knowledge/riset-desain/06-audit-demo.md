# 06 — Audit Desain Demo Klien Cineva

> **Status (13 Des 2026, malam):** berkas ini adalah **bukti riset/audit per 13 Des pagi** dan tidak diubah isinya. Nilai yang sudah diputuskan dan terpasang ada di `PANDUAN-DESAIN.md` (lihat bagian 10 "Yang sudah tidak berlaku"). Bila berbeda, panduan yang berlaku. Yang berubah: font klien diganti font sistem (D2); kartu gelap sudah espresso (B1); garis emas kartu dihapus.


Tanggal: 13 Desember 2026. Cakupan: demo HTML saja (aplikasi React diaudit di `05-audit-app.md`). Tidak ada file demo yang diubah.

Standar acuan: `KNOWLEDGE-UI-UX-PSIKOLOGI.md` §7 (anti-pattern) dan §8 (checklist), `STANDAR-MOBILE-RESPONSIVE.md` §4, `00-pola-revisi-pengguna.md` (R1–R8), dan `3.Knowledge/architecture/cineva_visual_direction_density_shape_color_2026_12_13.md`.

## 0. Metode

- Semua demo disajikan lewat server statis lokal, lalu dipotret di **1440×900** dan **375×812** (emulasi perangkat mobile) memakai Chrome DevTools Protocol. Satu shot tambahan diambil di **1024×768** (lebar iPad landscape).
  - Catatan: screenshot `--headless --window-size=375` di Windows menghasilkan potongan kanan palsu, karena jendela headless punya lebar minimum. Shot itu sudah dibuang. Semua klaim overflow di bawah diukur ulang lewat `scrollWidth`.
- Metrik diambil per halaman dari computed style: font, skala ukuran, radius, shadow, kontras teks, jumlah kontrol di bawah 44px, kedalaman kartu bersarang, jumlah tombol "primary" (latar gelap), dan teks di bawah 12px.
- CSS buatan klien diekstrak dari `cineva_demo_redesign.html` (blok `<style id="cineva-redesign">`, 60 baris setelah font base64 dibuang).
- Mode gelap dicek di demo terbaru lewat built-in browser.

## 1. Inventaris dan silsilah

| Berkas | Asal | Isi | Screenshot |
|---|---|---|---|
| `3.Knowledge/handover/client_redesign_kit_2026_11_03/cineva_demo.html` | Claude, 3 Nov | Build HQ + Creator yang dikirim ke klien sebagai bahan redesign | `demo-kit-original-dashboard-*` |
| `4. Refrence/cineva_demo_redesign.html` | **Klien (Faica Tora)** memakai Claude, sebelum 6 Des | Build di atas + lapisan CSS `cineva-redesign` buatan klien | `demo-redesign-{dashboard,campaigns,creator}-*` |
| `5.Client-Demo/Cineva-Full-Demo/Cineva_Full_Demo_2026_12_07.html` (+ `_2`) | Claude, 7 Des | Respons atas feedback klien. Versi `_2` adalah build lain yang tampil identik | `demo-full-1207-*`, `demo-full-1207b-*` |
| `5.Client-Demo/Cineva-Full-Demo/Cineva-Full-Demo.html` | Claude | Varian "Ops Today" dengan bar navigasi demo di atas (struktur KOL pilot) | `demo-full-v1-*` |
| `5.Client-Demo/Content-Studio/…Demo.html` | Claude, 1 Nov. Identik byte-per-byte dengan salinan di `4. Refrence` | Editor carousel, jadwal, analitik, brand kit | `demo-studio-*` |
| `5.Client-Demo/Melin-Cineva/Cineva-Melin-Demo.html` | Claude, 1 Nov | Creator Space satu talent dari Excel | `demo-melin-*` |
| `4. Refrence/arcova_mission_sheets_…html` | Referensi eksternal (Tailwind CDN, Inter + Plus Jakarta Sans, Font Awesome, Chart.js). Ditetapkan sebagai **referensi tampilan HQ** di `hots_cineva_kol_rancangan_pe_2026_12_01.md` | Dashboard operasional + Mission Sheets | `demo-arcova-*` |
| `4. Refrence/visual/creator_dashboard_2026_10_18/dashboard_reference.png` | **Pengguna**, 18 Okt | Screenshot dashboard creator "Indira Management" | (aset asli) |

## 2. Selera pengguna yang tersirat

Ada empat sumber selera, dan keempatnya searah.

### 2.1 Referensi visual pengguna (Indira, 18 Okt)
- **Latar** gradasi pastel lembut. **Kartu** semi-glass, radius besar (±24px), shadow lembut.
- **Personalitas:** foto avatar, sapaan nama ("Hai, Indira."), maskot, wordmark serif-script.
- **Hierarki uang yang jelas:** "Rp" kecil, angka besar tebal, warna aksen pada angka.
- **Ringkasan 1 baris** ikon + angka (5 Job aktif · 3 Done · 1 Running…) di bawah KPI.
- **Kartu kolaborasi:** avatar inisial, status dan payment sebagai dropdown inline, tombol WA. Seluruh kartu adalah objek, tanpa tombol "Buka detail".
- **Satu CTA** utama berbentuk kapsul ("+ Tambah job"). Notifikasi dan AI ada di kanan atas.

Catatan: knowledge 18 Okt melarang menyalin gradien pastel, glass, dan radius besar ke tema Cineva. Larangan itu benar untuk **warnanya** (pink bukan brand Cineva). Tapi tim membacanya terlalu luas: yang ikut dibuang adalah **kedalaman, kehangatan, dan personalitas**. Itulah yang kemudian dikeluhkan pengguna pada 13 Des (R5: "terlalu polos, tanpa gradasi atau glass").

### 2.2 CSS redesign buatan klien (sinyal paling jujur: ini yang klien ubah sendiri)
| Perubahan klien | Artinya |
|---|---|
| Font diganti **Bricolage Grotesque** (judul) + **Instrument Sans** (teks), di-embed woff2 | Klien ingin tipografi **berkarakter**, bukan font sistem |
| Primary jadi espresso lebih gelap `28 46% 22%`, latar abu hangat `40 9% 95%`, sidebar hampir hitam | Kontras lebih berani, lebih "premium", kurang krem |
| `main p.uppercase{text-transform:none;letter-spacing:0}` | Klien **mematikan eyebrow UPPERCASE berspasi** |
| `max-width:1760px`, sidebar 14.5rem | Layar lebar dipakai penuh, ruang tidak dibuang |
| Kartu radius 6px, tanpa shadow, border tegas | Rapi dan tegas (catatan: belakangan pemilik produk minta kedalaman, R5–R6) |
| Urutan Campaign: **pantau (progres) → kalender → pendaftar → talent**; dua form berdampingan ≥1180px | "Monitor-first": status dulu, form belakangan |
| `@media(max-width:1100px){html{font-size:17.5px}}`, `pointer:coarse` min 44px | **Tablet di lokasi syuting** adalah perangkat nyata |
| Border input `--input:30 10% 58%`, focus ring emas 2px | Peduli keterbacaan kontrol |

### 2.3 Arcova sebagai referensi HQ
Yang membuatnya dipilih:
- Dashboard **padat data** dengan chart (bar per kota, donut alokasi).
- Hero campaign dengan ikon, grade, dan daftar kota.
- Progress bar KPI, badge hitungan di menu, kartu radius 12–16, dan font display (Plus Jakarta Sans 700–800).

Artinya pengguna suka tampilan yang **terasa seperti produk jadi**, punya visualisasi, dan angka yang "hidup". Bukan sekadar daftar kartu teks.

### 2.4 Keluhan pemilik produk (R1–R8, 13 Des)
- Ruang kosong dan kolom mati.
- Kanan atas header kosong.
- Menu terlalu banyak untuk Creator.
- Terlalu polos.
- Radius/border/shadow tanpa aturan.
- "Ikuti yang sudah ada".

### Ringkasan selera (dipakai sebagai kriteria audit)
> **Hangat-premium dan padat-informasi.** Espresso gelap + emas sebagai aksen. Tipografi display berkarakter. Angka uang besar dan tegas. Ada kedalaman (elevation, satu hero bergradasi) tapi tidak norak. Layar lebar dipakai. Status dulu baru form. Ada personalitas (sapaan, avatar). Nyaman dipakai di tablet. Tanpa label caps berspasi, tanpa disclaimer bertumpuk, tanpa tombol dobel.

## 3. Temuan per demo

Label: **Blocker** (merusak tampilan atau tugas inti, atau mengkhianati permintaan eksplisit klien), **Major** (melanggar standar atau selera secara jelas), **Minor**.

### 3.1 Cineva Full Demo 2026-12-07 (versi terbaru, respons atas feedback klien)

**Blocker**
- **B1. Angka uang patah di tengah digit pada 1024px** (iPad landscape, perangkat lokasi syuting yang klien sebut eksplisit). "Rp 20.000.0 / 00", "Rp 6.000.00 / 0", dan label "Sisa pembayar…" terpotong. Penyebabnya grid KPI 4 kolom tetap tanpa `white-space:nowrap`/`min-width` atau turun ke 2 kolom. Bukti: `demo-full-1207-dashboard-1024.png`.
- **B2. Tipografi pilihan klien hilang.** Bricolage Grotesque + Instrument Sans ada di redesign klien, tapi 0 kemunculan di build 12-07 dan di seluruh `1.Frontend/HOTS/src`. `cineva-vendor.css` malah menulis "no font/spacing/radius … overrides". Ini perubahan paling kelihatan yang klien buat sendiri, dan ini yang tidak dibawa.
- **B3. Mode gelap memakai kartu biru-slate `rgb(31,41,55)`** (Tailwind gray-800) di atas latar coklat `rgb(24,20,17)`. Hue dingin bocor ke brand hangat, jadi tema gelap terlihat seperti template lain.

**Major**
- **M1. Eyebrow UPPERCASE berspasi kembali** ("CINEVA HQ · INTERNAL OPERATIONS", label grup sidebar). Klien mematikannya secara eksplisit (`text-transform:none`). Total 9 teks uppercase di dashboard.
- **M2. Nama tempat diulang 4×:** "Cineva HQ" di switcher sidebar, header, eyebrow, dan judul "Dashboard HQ". Ditambah dua header bertumpuk (bar atas 52px hanya berisi "Tema gelap", lalu bar kedua dengan judul workspace). Kanan atas kosong dari notifikasi (R3) dan duplikasi (L6).
- **M3. Slogan pemasaran di dalam aplikasi.** Kartu "Produksi terencana, tim selaras." menempati posisi hero tapi tidak membawa data selain "2 job aktif". Anti-pattern §7 "hero dan testimoni marketing di UI aplikasi". Pada 375px, hero ini + 8 KPI mendorong item kerja pertama jauh di bawah layar pertama (812px).
- **M4. 8 kartu KPI** (dari 4 di versi klien). Melanggar chunking 3–5 (`ui_ux_simplification_mobile_standard`). Semua kartu berbobot sama: garis emas atas, ikon kanan, angka 24px. Tidak ada satu angka yang menjadi pusat.
- **M5. Kartu bersarang 3 tingkat** di Campaign operations: halaman → article → section → kotak Objective/Milestone. Anti-pattern "kartu di sekeliling segalanya". Pengelompokan seharusnya lewat jarak.
- **M6. Kartu project punya tombol "Buka detail" selebar penuh** + dua pil status berbobot sama ("Running", "Unpaid"). Menurut arah visual 13 Des, kartu mobile 278px seharusnya ±130px dan bisa diketuk utuh.
- **M7. HQ dan Creator memakai template dashboard yang sama** (sapaan/hero, 4–8 KPI, "Daftar project"/"Kolaborasi kamu", tombol "Tambah job"). Kebutuhan HQ (pantau banyak campaign, QC, keuangan) diperlakukan sama dengan kebutuhan satu creator.
- **M8. Navigasi:** 13 item HQ dan 13 item Creator, terbagi 4 grup collapsible. Item terbawah ("Arsip") terpotong oleh blok "Beralih produk" di 1440×900. Creator sudah dikeluhkan terlalu banyak menu (R4).
- **M9. Radius tanpa sistem:** 4px (kontrol, mayoritas), 6px (kartu), 2px, 9999px. Shadow praktis nol. Persis keluhan R6.
- **M10. 35–45% teks berukuran 12px** (33/99 node di dashboard, 79/173 di Campaign). Skala yang dipakai ada 7 ukuran (12/14/16/18/20/24/30). Judul halaman hanya 30px, kontras skala lemah.

**Minor**
- Filter "Semua / Running / Wait Pay / Done" membungkus jadi grid 2×2 di kanan search pada 1440px (Creator). Ini kolom mati kecil (R1).
- "Reset data lokal" (aksi utilitas yang merusak state) menempati slot aksi halaman di baris judul, di semua halaman.
- Heading `h1` adalah "Cineva HQ" di header, bukan judul halaman. Struktur heading salah untuk pembaca layar.
- `prefers-reduced-motion` hilang di build `_2`.
- Positif: tidak ada overflow horizontal di 375px, kontras teks lolos 4,5:1, tidak ada gradien ungu atau emoji ikon.

### 3.2 Cineva_demo_redesign.html (buatan klien, dinilai sebagai referensi)
- **Major:** Halaman Campaign operations sepanjang **11.651px di desktop dan 31.576px di 375px**. Isinya 92 kotak ber-border, 164 kontrol, dan 8 tombol "primary" gelap dalam satu halaman. Klien mengatur urutan, tapi build dasarnya (buatan Claude) menaruh semua form sekaligus. Versi 12-07 sudah benar dengan memecahnya ke tab (3.938px di 375). **Pertahankan.**
- **Major:** Di 375px hanya 3 kontrol yang terlihat di layar pertama. KPI menumpuk 1 kolom, masing-masing ±140px.
- **Minor:** `html{font-size:17.5px}` di ≤1100px menghasilkan ukuran pecahan (15,31px, 13,13px, radius 4,56px). Tidak apa secara visual, tapi menandakan skala tidak berbasis token.
- Pelajaran: klien **tidak** menambah warna, gradien, atau ornamen. Ia memperbaiki **tipe, kontras, lebar, dan urutan**. Itu prioritas mereka.

### 3.3 Cineva-Full-Demo.html (varian "Ops Today")
- **Blocker:** Bar navigasi demo (fixed, 48px) **menutupi logo dan nama workspace di sidebar**. Yang tersisa hanya potongan "Operations Desk" di pojok kiri atas.
- **Blocker:** Tombol "Keluar" di dasar sidebar: teks putih di atas latar putih, **kontras 1,08:1** (tidak terlihat).
- **Major:** Dua sistem navigasi sekaligus (tab demo di atas + sidebar). Di 375px, tab demo menggulung horizontal dan judul "Ringkasan: Yang perlu dikerjakan h…" terpotong.
- **Major:** 4 KPI memakai 4 warna latar/border berbeda (krem, putih, kuning, merah muda) tanpa legenda. Warna jadi satu-satunya sinyal urgensi.
- **Minor:** Label KPI UPPERCASE. Pil filter radius penuh dengan tinggi 44px terlihat berat dibanding baris list.
- Positif: struktur "yang perlu dikerjakan hari ini" + daftar tugas dengan satu aksi per baris adalah **hierarki terbaik dari semua demo**. Ini pola monitor-first yang diminta klien.

### 3.4 Content Studio Demo
- **Major:** **Empat lapis disclaimer** sebelum alat kerja: banner "Demo offline", pil "Preview lokal · tanpa posting nyata", penghitung kuota "AI 0/50 · Ekspor 0/100 · Publikasi 5/100", dan paragraf "Penyusunan teks… adalah simulasi". Di 375px, editor baru mulai sekitar y=700.
- **Major:** Hero pemasaran "Dari ide sampai siap dibagikan." dengan eyebrow "CINEVA / PRODUCT EXPERIENCE" di dalam alat kerja (anti-pattern §7).
- **Major:** 7 tombol primary emas dalam satu layar ("Unduh HTML terbaru", "Cineva HQ", tab "Studio", slide "1", "Teks", "Susun teks demo", "Ajukan QC"). Aksi utama tidak bisa dibedakan. Aksi developer ("Unduh HTML terbaru") tampil sebagai CTA paling menonjol.
- **Major:** Radius 6/7/10/12/14/9999 (6 nilai). Hanya preview canvas yang punya shadow (`0 12px 35px`). Bentuk tidak konsisten dengan Full Demo.
- **Minor:** Tab Studio/Jadwal/Analitik/Brand kit di 375px menggulung tanpa petunjuk visual. "Brand kit" terpotong.
- **Minor:** Riwayat konten di sidebar kiri adalah kartu dalam kartu, dan item aktif diberi kotak lagi.
- Positif: preview carousel dengan aksen emas vertikal dan lingkaran dekoratif adalah **satu-satunya tempat yang punya "rasa" brand** di demo Claude.

### 3.5 Melin Creator Demo
- **Major:** Dashboard adalah **daftar label–nilai** (Fee cash, Benefit barter, Pembayaran simulasi, ER views, Followers, Deliverable) dalam satu kartu putih. Tidak ada hierarki, tidak ada aksi, dan ±45% lebar 1440px kosong di kanan. Bandingkan dengan referensi Indira untuk data yang sama: 4 kartu uang + daftar kolaborasi + 1 CTA.
- **Major:** Tiga aksi file di header ("Tema gelap", "Export JSON", "Export HTML terbaru") dan "Export HTML" sebagai CTA primary. Aksi pemelihara demo mengalahkan aksi creator.
- **Major:** Menu "Data JSON" dan teks sumber ("Sumber: SIMPLY JUUN.xlsx · roster 36 · insight 61…") tampil di UI klien. Detail implementasi bocor ke pengguna akhir.
- **Minor:** Di 375px, sidebar berubah jadi tab horizontal di dalam header coklat. Navigasi menggulung tanpa indikator.
- **Minor:** Tidak ada avatar atau sapaan hangat, padahal ini demo satu talent nyata (peluang personalisasi terbuang).

### 3.6 Arcova (referensi eksternal, dinilai agar tidak ditiru mentah)
- **Major:** **55 dari 110 teks berukuran 10–11px**, dan 40 teks gagal kontras (label grup sidebar 2,56:1, tombol "Import / Paste TSV" putih di atas emas 2,58:1). Padat dengan mengorbankan keterbacaan.
- **Major (AI-generic):** chip ikon warna-warni Tailwind (biru mata, hijau hati, ungu daftar), Font Awesome, bobot 700–800 di mana-mana, tagline "Every Frame Has a Soul", dan angka "sempurna" (75% (9/12 KOL), 40.378 Views).
- **Minor:** Bergantung pada CDN (Tailwind, Chart.js, Google Fonts). Tidak bisa dibuka offline seperti demo klien.
- **Yang layak diambil:** komposisi (hero campaign + 4 KPI + chart regional + tracker feedback), badge hitungan di menu, dan "Connected sheet" di dasar sidebar sebagai status sinkronisasi.

## 4. Perubahan antarversi (apa yang diminta pengguna)

| Aspek | Kit asli (3 Nov) | Redesign klien | Claude 12-07 | Penilaian |
|---|---|---|---|---|
| Font | sistem | Bricolage + Instrument Sans | sistem | **Mundur** |
| Eyebrow caps | ada | dimatikan | ada lagi | **Mundur** |
| Primary | emas-coklat `128,90,30` | espresso `82,54,30` | espresso | Diikuti |
| Lebar konten | max-w-7xl | 1760px | 1760px | Diikuti |
| Sidebar | 16rem, 1 grup | 14.5rem | 14.5rem, 4 grup collapsible, 13 item | Diikuti, tapi menu membengkak |
| Urutan Campaign | form-first, satu halaman panjang | pantau → kalender → pendaftar → talent | tab Ringkasan & Jadwal / Pendaftar / Planner / Talent & QC | **Lebih baik dari permintaan** |
| KPI dashboard | 4 uang | 4 uang | 8 (4 operasi + 4 uang) | Membengkak |
| Hero slogan | di bawah KPI | di bawah KPI | dipindah ke atas KPI | Memperkuat anti-pattern |
| Touch 44px (`pointer:coarse`) | tidak ada | ada | hilang di build demo (ada di app) | Tidak konsisten |
| Radius / shadow | 6/8px, tanpa shadow | 6px datar | 4/6/2px, tanpa shadow | Belum ada sistem (R6) |

**Kesimpulan:** Claude mengikuti perubahan yang bisa diterjemahkan jadi token (warna, lebar, sidebar). Claude **tidak** membawa perubahan yang terasa "estetis" (font, gaya label), dan justru menambah volume (menu, KPI, hero). Pola ini muncul karena aturan "pertahankan CSS HOTS" ditafsirkan lebih kuat daripada permintaan eksplisit klien.

## 5. Pola kesalahan yang berulang

1. **Permintaan estetika eksplisit klien dikalahkan aturan internal.** Font klien dan referensi Indira sama-sama "diamankan" sampai hilang. Yang tersisa adalah tampilan netral yang lalu dikeluhkan "terlalu polos".
2. **Menambah, bukan memilih.** KPI 4→8, menu 13 item, 4 lapis disclaimer, 7 tombol primary. Setiap revisi menambah elemen dan tidak menghapus yang lama.
3. **Copy pemasaran dan disclaimer menempati posisi hero.** "Produksi terencana, tim selaras.", "Dari ide sampai siap dibagikan.", "Every Frame Has a Soul", "Preview interaktif · data dummy…". Ruang termahal di layar diisi kalimat yang tidak bisa ditindaklanjuti.
4. **Aksi pemelihara demo tampil sebagai aksi pengguna.** "Unduh/Export HTML terbaru", "Reset data lokal", "Export JSON", dan "Data JSON" muncul di header dan baris judul.
5. **Kotak sebagai alat pengelompokan default.** Sampai 3 tingkat kartu bersarang, kartu KPI identik, dan setiap baris diberi border. Tidak ada satu elemen pun yang "naik".
6. **Tidak ada sistem bentuk dan tipe.** Radius berbeda per demo (4/6 vs 6/10/14 vs 8). Font sistem. 7 ukuran teks dengan dominasi 12px. Shadow nol atau sembarang.
7. **Uji viewport berhenti di 1440/375.** Breakpoint 1024 (tablet, perangkat utama di lapangan) dan mode gelap tidak dicek. Di dua kondisi itulah ditemukan B1 dan B3.
8. **HQ dan Creator memakai satu template.** Satu komposisi dashboard dipakai untuk dua peran yang kebutuhannya berbeda.
9. **Personalitas dihapus.** Tidak ada avatar, nama, atau ilustrasi. Satu-satunya "rasa" brand ada di canvas Content Studio.

## 6. Jarak dari gaya Apple

| Prinsip Apple (lihat `01-apple-hig.md`, `02-apple-web.md`) | Kondisi demo | Jarak |
|---|---|---|
| Satu judul besar per layar (Large Title ±34pt), kontras ukuran kuat | Judul 24–30px bersaing dengan header 18px dan eyebrow | Jauh |
| Grouped/inset list: pengelompokan dengan jarak + latar section, bukan kotak bersarang | Kotak 3 tingkat, setiap baris berbingkai | Jauh |
| Satu warna aksen untuk aksi. Tombol primary jarang | 7–8 tombol berbobot primary per layar | Jauh |
| Material/glass hanya di lapisan navigasi | Tidak ada kedalaman sama sekali (terlalu jauh ke sisi lain) | Sedang |
| Radius konsentris, kapsul untuk kontrol besar | Radius 2/4/6 acak, tanpa hubungan dalam–luar | Jauh |
| Teks minimum ±11pt untuk footnote, body 17pt | 12px dominan untuk data penting. Arcova 10px | Sedang |
| Copy singkat dan konkret, tanpa slogan di alat kerja | Slogan hero dan disclaimer berlapis | Jauh |
| Tipografi sebagai identitas (SF dipakai sangat disiplin) | Font sistem tanpa skala; font klien dibuang | Jauh |

Yang sudah dekat dengan Apple: palet terbatas (tanpa ungu atau neon), kontras teks baik, tanpa emoji ikon, tanpa overflow horizontal di 375px, dan tab Campaign 12-07 (progressive disclosure).

## 7. Sepuluh aturan ke depan

1. **Permintaan eksplisit klien adalah token, bukan saran.** Setiap perubahan klien (font, label, urutan) dibawa ke semua demo dan app, atau ditolak secara tertulis dengan alasan. Jangan dihilangkan diam-diam. Cek dengan grep sebelum serah terima (mis. `Bricolage` > 0).
2. **Satu layar, satu hero yang bisa ditindaklanjuti.** Hero berisi status + angka + 1 CTA. Tidak boleh slogan. Disclaimer demo maksimal 1 baris kecil di footer atau pil di header.
3. **KPI maksimal 4 per baris dan satu angka utama.** Angka utama lebih besar atau diberi aksen. Sisanya diringkas jadi satu baris ikon + angka (pola Indira). Uang: "Rp" kecil, angka besar, `white-space:nowrap`, `tabular-nums`.
4. **Uji tiga lebar + gelap:** 1440, **1024**, 375, plus mode gelap, sebelum menyerahkan. Ambil screenshot dan lihat sendiri. Angka tidak boleh patah, label tidak boleh terpotong, hue mode gelap harus satu keluarga (coklat), tanpa gray-800 Tailwind.
5. **Kelompokkan dengan jarak, kartu maksimal satu tingkat.** Di dalam kartu pakai pemisah garis rambut atau latar section. Daftar adalah baris yang bisa diketuk utuh, bukan kartu bertombol "Buka detail".
6. **Sistem bentuk tetap:** kontrol 8px, kartu 12px, overlay 16px, chip pill, radius dalam = luar − padding. Elevation 0/1/2 bernuansa espresso. Satu hero gradien espresso (`in oklch`). Glass hanya di header/nav. Ini menjawab R5–R6 tanpa jadi template pink.
7. **Tipografi berkarakter dan berskala:** display (Bricolage) untuk judul dan angka besar, teks (Instrument Sans). Maksimal 5 ukuran (13/15/17/22/32). Data penting ≥ 14px. Tanpa eyebrow caps berspasi.
8. **Maksimal 1 tombol primary per area, aksi pemelihara disembunyikan.** Export, Reset, dan Unduh HTML masuk menu "⋯" di header atau halaman pengaturan demo. Notifikasi dan bantuan di kanan atas.
9. **Komposisi per peran.** HQ = monitor-first (tugas hari ini, progres campaign, chart regional ala Arcova). Creator = personal (avatar, sapaan nama, uang, kolaborasi, ≤ 5 menu, tab bawah di HP). Primitive sama, layout berbeda.
10. **Kurangi sebelum menambah.** Setiap revisi mencatat apa yang **dihapus**. Kalau jumlah menu, KPI, tombol primary, atau disclaimer naik, revisi itu ditolak kecuali diminta pengguna.

## 8. Lampiran: metrik terukur (1440px kecuali disebut lain)

| Halaman | Font | Ukuran teks dominan | Radius | Kontrol | Tombol primary | Kartu bersarang | Teks < 12px | Kontras gagal | Tinggi halaman 375px |
|---|---|---|---|---|---|---|---|---|---|
| Kit asli dashboard | sistem | 14/12 | 6, 8, 4, pill | 27 | 2 | 0 | 0 | 0 | 2.158 |
| Redesign klien dashboard | Instrument + Bricolage | 14/12 | 4, 6, 2, pill | 27 | 2 | 0 | 0 | 0 | 2.480 |
| Redesign klien Campaign | Instrument + Bricolage | 14/12/16 | 4, 6 | 164 | 8 | 3 | 0 | 0 | **31.576** |
| 12-07 dashboard | sistem | 14/12 | 4, 6, 2, pill | 33 | 2 | 0 | 0 | 0 | 2.042 |
| 12-07 Campaign | sistem | 12/14 | 4 (88×), 6 | 50 | 5 | 3 | 10 | 0 | 3.938 |
| 12-07 Creator | sistem | 14/12 | 4, 6, 2, pill | 31 | 2 | 0 | 0 | 0 | 1.686 |
| Full Demo "Ops Today" | sistem | 14/12 | 6, 8, pill | 36 | 4 | 0 | 1 | 1 (Keluar 1,08) | 2.399 |
| Content Studio | sistem | 14/12 | 6, 7, 10, 12, 14, pill | 45 | 7 | 0 | 3 | 0 | 3.114 |
| Melin | sistem | 14/16 | 8, 6 | 13 | 2 | 0 | 0 | 0 | 1.215 |
| Arcova | Inter + Plus Jakarta | 12/11/10 | 12, 8, 16, 4, pill | 16 | 0 | 1 | **55/110** | **40** | 3.146 |

Tidak ditemukan di demo mana pun: gradien ungu atau indigo, emoji sebagai ikon (hanya "✓" teks di estimator), dan overflow horizontal di 375px.

Screenshot (`3.Knowledge/riset-desain/screenshots/`): `demo-kit-original-dashboard-*`, `demo-redesign-{dashboard,campaigns,creator}-*`, `demo-full-1207-{dashboard,campaigns,creator}-*`, `demo-full-1207-dashboard-1024.png`, `demo-full-1207b-dashboard-*`, `demo-full-v1-*`, `demo-studio-*`, `demo-melin-*`, `demo-arcova-*`. Masing-masing ada versi `-1440` dan `-375`.
