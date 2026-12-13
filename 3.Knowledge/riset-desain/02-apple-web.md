# 02 — Cara Apple Mendesain Web-nya Sendiri

> **Status (13 Des 2026, malam):** berkas ini adalah **bukti riset/audit per 13 Des pagi** dan tidak diubah isinya. Nilai yang sudah diputuskan dan terpasang ada di `PANDUAN-DESAIN.md` (lihat bagian 10 "Yang sudah tidak berlaku"). Bila berbeda, panduan yang berlaku. Yang tidak dipakai: tombol kapsul apple.com (Cineva memakai radius konsentris 10/6 di dalam kartu 12) dan aksen biru. Glass diizinkan juga di atas thumbnail kartu job.


> Riset terukur, diambil lewat browser (computed style) pada 13 Des 2026. Viewport uji: 1440, 1009, dan 375 px.
> Sumber: `apple.com/` (beranda), `/macbook-pro/`, `/apple-vision-pro/`, `developer.apple.com/design/human-interface-guidelines/buttons`.
> Hanya angka & pola. Tidak ada teks/gambar/aset Apple yang disalin. Font SF Pro **berlisensi** — jangan dipakai di produk Cineva (lihat §5 untuk pengganti).
> Pengetahuan UX umum tidak diulang di sini → lihat `KNOWLEDGE-UI-UX-PSIKOLOGI.md` dan `STANDAR-MOBILE-RESPONSIVE.md`.

---

## 0. Ringkasan 10 baris (baca ini kalau waktu terbatas)

1. Satu keluarga font (SF Pro Display ≥ 20px, SF Pro Text < 20px), hanya **dua bobot dominan: 400 dan 600** (700 hanya untuk judul besar di halaman gelap/dokumentasi).
2. **Tracking tidak selalu negatif.** Teks kecil (12–17px) negatif (−0,01 s/d −0,022em); judul 21–32px justru **positif tipis** (+0,004 s/d +0,011em); judul 48–56px nyaris nol (−0,002 s/d −0,005em); baru judul 80px benar-benar rapat (−0,015em).
3. Warna sangat sedikit: teks `#1d1d1f` (bukan hitam murni), latar `#f5f5f7` / `#fff` / `#000`, satu aksen biru `#0071e3` (tombol) dan `#0066cc` (tautan teks).
4. Global nav **44px**, latar putih 80% + `saturate(1.8) blur(20px)`, tanpa border, teks nav 12px.
5. Tombol = **pil penuh** (`radius 980px`), tinggi 44px, padding `11px 21px`, font 17px reguler. Hanya dua varian: terisi biru & kontur biru. Tautan sekunder = teks biru tanpa garis bawah + chevron.
6. Ritme halaman: tile setinggi ±650–700px berselang warna (abu terang → warna produk → abu terang), lalu grid 2 kolom dengan **jarak antar tile 12px**.
7. Setiap tile: **judul + satu baris subjudul + 2 CTA**, lalu gambar. Tidak ada paragraf.
8. Lebar konten maksimum **1024px** (nav) — tile/hero memakai lebar penuh, teks di dalamnya sempit.
9. Animasi: hanya `opacity` + `transform`, durasi **0,32s**, easing `cubic-bezier(0.4,0,0.6,1)`, ada *stagger* 0,08s/0,16s/0,2s; semua dihormati `prefers-reduced-motion`.
10. **Situs dokumentasi/aplikasi (developer.apple.com) jauh lebih padat & tenang**: tema gelap otomatis, kolom isi 740px, sidebar 14px abu, tanpa foto besar. Inilah yang relevan untuk aplikasi internal.

---

## 1. Token terukur

### 1.1 Tipografi

Font stack (semua halaman): `"SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, Arial, sans-serif` untuk teks; `"SF Pro Display", …` untuk judul. Kode: `"SF Mono"`. Developer site: `"SF Pro Text", system-ui, -apple-system, BlinkMacSystemFont, …` (fallback `system-ui` eksplisit).

| Peran (nama kelas Apple) | Ukuran / line-height | Bobot | Letter-spacing | Sumber |
|---|---|---|---|---|
| Section headline besar (gelap/dramatis) `typography-section-headline` | 80 / 84 | 700 | −1.2px (−0,015em) | /apple-vision-pro (desktop 1440) |
| Judul tile & section `tile-headline` / `section-headline-design` | **56 / 60** | 600 | −0.28px (−0,005em) | beranda & vision (1440) |
| Judul tile @1009px | 48 / 52 | 600 | −0.096px (−0,002em) | beranda (1009) |
| Judul tile @375px | 32 / 36 | 600 | +0.064px (+0,002em) | beranda (375) |
| Judul tile grid 2 kolom | 32 / 36 | 600 | +0.064px | beranda (1440) |
| Foundation headline / H1 dokumentasi | 48 / 52 | 600–700 | −0.144px (−0,003em) | vision; HIG "Buttons" H1 (700) |
| Subhead tile `tile-subhead` | 28 / 32 | 400 | +0.196px (+0,007em) | beranda (1440) |
| Subhead tile @375 | 19 / 23 | 400 | +0.228px | beranda (375) |
| Eyebrow section `section-eyebrow` | 24 / 28 | 700 | +0.216px (+0,009em) | vision |
| Intro section (abu) | 24 / 32 | 600 | +0.216px | vision |
| Body besar `section-body` | 21 / 29 | 400–600 | +0.231px (+0,011em) | vision |
| Sub-judul dokumentasi H3 | 28 / 32 | 600 | +0.196px | HIG |
| H2 dokumentasi | 32 / 36 | 700 | +0.128px (+0,004em) | HIG |
| Judul tingkat 3 dokumentasi | 24 / 28 | 600 | +0.216px | HIG |
| **Body** | **17 / 25** | 400 | −0.374px (−0,022em) | semua halaman |
| Body tebal (tagline produk) | 17 / 21 | 600 | −0.374px | /macbook-pro |
| Teks kecil / sidebar / harga | 14 / 18 (atau 20 di tabel) | 400 / 600 | −0.224px (−0,016em) | HIG, /macbook-pro |
| Nav, footer, caption, tautan footer | 12 / 16 | 400 | −0.12px (−0,01em) | semua |
| Nama produk di local-nav | 21 / 24 | 600 | +0.231px | /apple-vision-pro |

Aturan yang bisa diambil:
- **Rasio skala ≈ 1,17–1,25 antar tingkat dekat, tapi lompatan besar di puncak** (17 → 21 → 24 → 28 → 32 → 48 → 56 → 80). Tidak ada tingkat "di antara" (mis. 40, 36 hanya muncul di bobot lain/tab).
- **line-height judul ≈ 1,07–1,10×ukuran** (56/60, 48/52, 80/84, 32/36). Body ≈ 1,47× (17/25). Teks 12px = 1,33×.
- **Dua bobot saja per konteks**: 400 untuk bacaan, 600 untuk penekanan/judul. 700 hanya untuk judul besar di latar gelap (kontras lebih kuat).
- Tracking **berbanding terbalik dengan ukuran**: kecil = rapat, besar = hampir netral, hanya di ≥80px dibuat rapat lagi. Folk-wisdom "headline selalu tracking negatif" **tidak tepat**; pada 21–32px Apple malah melonggarkan.

### 1.2 Warna (hex)

| Token | Nilai | Dipakai untuk | Sumber |
|---|---|---|---|
| teks utama | `#1d1d1f` (`rgb(29,29,31)`) | body & judul di latar terang | beranda `--sk-body-text-color` |
| teks sekunder (alpha) | `rgba(0,0,0,.56)` | footer, keterangan | footer |
| teks tautan footer | `rgba(0,0,0,.72)` | tautan footer (garis bawah) | footer |
| teks abu tersier | `#86868b` | intro/eyebrow di latar gelap, sidebar | `--sk-fill-gray-secondary`, HIG |
| teks abu sekunder | `#6e6e73` | label sekunder di latar terang | `--sk-glyph-gray-secondary` |
| latar utama | `#ffffff` | halaman | `--sk-fill` |
| latar abu tile | `#f5f5f7` | tile, footer, band selang-seling | `--sk-fill-tertiary` |
| latar sangat terang | `#fafafc` | varian lembut | `--sk-fill-secondary` |
| garis / fill kuarter | `#e8e8ed`, `#d2d2d7` | pemisah/elemen netral | `--sk-fill-gray-quaternary/-tertiary` |
| latar gelap | `#000000`; nav dev gelap `#161617`; panel/note gelap `#323232` | tile gelap, developer dark | beranda, HIG |
| teks di gelap | `#f5f5f7` (utama), `#e8e8ed`, `rgba(255,255,255,.8)` (nav) | | HIG, vision |
| **aksen tombol** | `#0071e3` (`--sk-fill-blue`) | tombol terisi, fokus | beranda |
| **aksen tautan (terang)** | `#0066cc` (`--sk-body-link-color`) | tautan teks | beranda |
| aksen tautan (gelap) | `#2997ff` | tautan di latar gelap | HIG, beranda tile gelap |
| fokus | `#0071e3`, offset 1px (dalam container 3px) | ring fokus | `--sk-focus-color` |
| semantik | merah `#e30000`, oranye `#f56300`, hijau `#03a10e`, kuning `#ffe045`; tint latar `#fff2f4`/`#fff9f4`/`#f5fff6`/`#fffef2` | | token `--sk-fill-*` |
| disabled link | opacity `0.42` | | `--sk-link-disabled-opacity` |

Catatan: **tidak ada abu-abu "biru kehijauan" ala Tailwind slate** — semua netral Apple sedikit kebiruan-hangat (`#1d1d1f`, `#f5f5f7`, `#86868b`). Tile produk memakai warna latar sesuai warna produk (contoh burgundy `#5a122c`), tetapi hanya sebagai *latar tile*, bukan UI.

### 1.3 Geometri & jarak

| Elemen | Nilai | Sumber |
|---|---|---|
| Tinggi global nav | **44px** desktop, **48px** mobile | beranda |
| Latar nav | `rgba(255,255,255,.8)` + `backdrop-filter: saturate(1.8) blur(20px)`, `position: fixed`, `z-index: 9999`, tanpa border | beranda |
| Lebar konten nav | `max-width: 1024px`, center | semua |
| Item nav | font 12px/400, tracking −0.12px, padding `0 8px`, warna `rgba(0,0,0,.8)` | semua |
| Local-nav (sub-nav produk) | tinggi 52px, `position: sticky`, nama produk 21px/600 + tautan 12px + tombol "Buy" biru kecil + tombol pil kontur | /apple-vision-pro |
| Tombol `.button` | tinggi **44px**, padding `11px 21px`, font 17px/400, lh 20px, **radius 980px** (pil) | beranda |
| Tombol mobile | tinggi 36px, padding `8px 15px`, font 14px | beranda @375 |
| Tombol kecil (HIG "Sign in") | font 12px, **radius 18px**, latar `#0071e3`, teks putih | HIG |
| Tombol di local-nav | padding `3px 10px`, radius 980px, font 12px | vision |
| Gap antar 2 CTA | ±16px (CTA dibungkus `margin-top: 16px` dari subhead) | beranda |
| Jarak judul → subhead | `margin-top: 4px` | beranda |
| Jarak teks → CTA | 16px | beranda |
| Tile hero (1 kolom) | tinggi 692px (`--hero-content-height`), padding `56px 0 63px`, lebar penuh (1425) | beranda 1440 |
| Tile 2 kolom | tiap 695×580, padding `53px 0 60px`, x=12 & 719 → **gap 12px (dan margin tepi 12px)** | beranda 1440 |
| Tile @375 | 375×500, padding `39px 0 43px`, tepi-ke-tepi (x=0) | beranda 375 |
| Radius tile | **0px** (tile beranda kotak tanpa radius, penuh-bleed) | beranda |
| Radius note/kartu info | 15px | HIG |
| Padding section konten | `144px 0` (MacBook Pro), `180px 0 0` (section teknologi/values di Vision), router `146–160px 0 164px` | /macbook-pro, /vision |
| Kolom teks dokumentasi | **740px**, di tengah; area total (sidebar+isi) 980px mulai x=223 | HIG |
| Sidebar dokumentasi | item 14px/18px abu `#86868b`, aktif 600 putih, tanpa border | HIG |
| Footer | latar `#f5f5f7`, teks 12px/16px, tautan 12px underline | beranda |
| Kontainer footer ("sosumi" / legal) | padding `17px 0 11px`; direktori `37px 0 11px` | vision |

### 1.4 Breakpoint (dari media query di CSS)

Inti: **`≤ 480` · `≤ 640/641` · `≤ 734/735` · `≤ 833/834` · `≤ 1023/1024` · `≤ 1068/1069` · `≥ 1441`**.
- 734/735 = "small→medium" (ponsel→tablet portrait) — pemisah utama layout.
- 1068/1069 = "medium→large" (tablet landscape→desktop) — di sini ukuran judul tile 48 → 56.
- 1441+ = kasus layar besar (konten tidak melebar terus; ukuran tertinggi 56/80).
- Hanya satu perubahan hierarki besar per breakpoint, jumlah kolom 1 → 2 pada ±735.

Ukuran judul tile bergantung viewport: **32 (≤734) → 48 (735–1068) → 56 (≥1069)**.

### 1.5 Motion

| Properti | Nilai | Sumber |
|---|---|---|
| Durasi standar | `0.32s` | semua |
| Easing | `cubic-bezier(0.4, 0, 0.6, 1)` | semua |
| Properti dianimasikan | `opacity`, `transform`, `color`, `fill`, `visibility` (dengan `steps(1)` untuk menyembunyikan setelah fade) | /apple-vision-pro |
| Stagger masuk | delay `0.08s`, `0.16s`, `0.2s` untuk tiga elemen berurutan (judul → subjudul → CTA) | /apple-vision-pro |
| Respons hover warna | `0.02s` (hampir instan) untuk tombol/tautan | vision |
| Elemen `position: sticky` | 9 pada /apple-vision-pro (hero & section "pin" saat scroll) | vision |
| `will-change` | 24 elemen — hanya yang dianimasikan scroll | vision |
| `prefers-reduced-motion` | ≥3 aturan media | vision |

---

## 2. Pola layout & ritme section

### 2.1 Beranda (apple.com) — ritme vertikal

```
[Nav 44px, fixed, blur]
[Tile hero  692px  #f5f5f7   judul 56  / subhead 28 / 2 CTA / gambar produk besar]
 ↕ 12px
[Tile hero  692px  warna produk (gelap)  teks #f5f5f7]
 ↕ 12px
[Tile hero  692px  #f5f5f7]
 ↕ 12px
[Grid 2 kolom  580px × n  (#f5f5f7 / #000 / …)  judul 32 / subhead 21–24]
 ↕ 12px  …
[Footer #f5f5f7, teks 12px]
```
Poin penting:
1. **Beranda sebenarnya adalah tumpukan "tile"** yang berdiri sendiri: tiap tile = 1 pesan + 1 gambar. Tidak ada kartu bergaris/bayangan; pembatas antar tile = **12px putih** (bukan border).
2. **Selang-seling warna latar** (terang–gelap–terang) menciptakan ritme tanpa dekorasi.
3. Teks diletakkan **di atas, rata tengah**, gambar mengisi sisa tile dan boleh *bleed* ke tepi.
4. Tinggi tile ≈ 650–700px = **hampir tepat satu layar** (900px − nav 44px). Satu scroll = satu pesan.
5. Setelah 3 tile hero (satu kolom), diperpadat jadi grid 2 kolom untuk produk sekunder — hierarki: **besar untuk utama, separuh untuk pendukung**.

### 2.2 Halaman produk (/apple-vision-pro, ±13.000px panjang section "experiences")

- **Local-nav sticky 52px** (nama produk di kiri, tautan Overview/Specs di tengah-kanan, tombol "Buy" biru di ujung) → navigasi sekunder tetap terlihat saat scroll panjang.
- **Hero**: judul produk (ukuran 34px sebagai teks nyata, gambar tipografi untuk judul tampilan) + tagline 28px/600 + 1 CTA tertier ("Book a demo", kontur netral).
- **Section "foundation"**: satu pernyataan **48px/600 muncul bertahap** (pernyataan 1 → 2 → 3 muncul bergantian) saat scroll — teks besar, rata tengah, latar kosong. Tinggi section 900px untuk ± 3 kalimat.
- Section dalam: eyebrow 24/700 putih → headline **80/700 rapat (−1.2px)** → body 21px abu `#86868b` (di latar gelap, kontras tersaring sengaja rendah untuk teks pendukung).
- Whitespace: **padding atas 144–180px**, antar blok teks→gambar ±40–80px; teks tidak pernah lebih lebar dari ±650px (di 1440).
- Penutup: "router" (Shop / Accessories / Developer) berbaris pada `#f5f5f7`, padding 146–164px, teks 24px/400.

### 2.3 Halaman produk standar (/macbook-pro)

- Hero 2-baris: nama produk 25,5px/600 + "PROLED XDR display" (12px) + tagline 17px/600 + harga 14px/400 + 2 CTA.
- **Spesifikasi komersial ditulis kecil** (harga 14px, lease 12px) — Apple menaruh angka sulit di tingkat tipografi rendah dan "klaim" di tingkat tinggi.
- Section konten `padding: 144px 0` (`section-contrast staggered-end`) = 2093px tinggi untuk beberapa fitur.

### 2.4 Dokumentasi (developer.apple.com HIG)

- Grid: **global nav 44px → local-nav "Design" 44px → [sidebar 220–260px | konten 740px | "On this page" ±150px]**; total lebar efektif ±980px di tengah (x=223).
- Judul H1 48/700 → lead 28/400? (dalam HIG: paragraf lead 28px) → gambar ilustrasi besar berlatar gradien radius ±15 → body 17/25.
- Sidebar: tree dengan chevron, 14px, item aktif tebal & putih, item lain `#86868b`; tidak ada latar/garis aktif — hanya bobot & warna.
- Note/aside: latar `#323232`, radius 15px, label "Note" 17px/600 abu `#9a9a9e`.
- Kode inline: `SF Mono` 17px, tautan kode berwarna `#2997ff`.
- **Tema gelap mengikuti OS** (`prefers-color-scheme`); body `#000`, teks `#f5f5f7`.

---

## 3. Pola komponen

### 3.1 Global nav
- Tinggi 44px, ikon logo kiri, 9–11 item teks 12px, ikon cari & tas di kanan. Tanpa border; batas visual hanya blur + 80% opasitas.
- Dropdown (flyout) lebar 1024px, header submenu 12px abu `#86868b`, tautan besar 24px/600 (tipografi "menu = judul").
- Mobile (<734): nav 48px, hanya logo + cari + tas + tombol Menu (hamburger) — **semua item hilang ke panel**.
- Local-nav produk: sticky, 52px, nama produk 21px/600 kiri, tautan 12px, **satu tombol primer kecil (Buy) + satu tombol sekunder** di kanan.

### 3.2 CTA
| Jenis | Gaya |
|---|---|
| Primer `.button` | latar `#0071e3`, teks putih 17px/400, radius 980px, padding `11px 21px`, tinggi 44px |
| Sekunder `.button-secondary` | transparan, teks `#0066cc`, kontur biru 1px, radius 980px, ukuran sama |
| Tertier netral `.button-tertiary-neutral` | transparan, teks `#1d1d1f`, kontur abu, radius 980px |
| Tautan teks ("Learn more ›") | teks `#0066cc` 17px, **tanpa underline di keadaan normal**, chevron kecil, underline saat hover |
| Tombol kecil (nav/komunitas) | 12px, padding `3px–6px 10px–14px`, radius 980px / 18px |

Prinsip: **hanya 1 primer per tile**, sekunder pasangan sampingnya, jarak antar tombol ≈ 16px, tombol selalu pil (bukan persegi radius 8).
Hover: warna ganti hampir instan (`0.02s`), bukan animasi tebal.

### 3.3 Kartu / tile
- **Tidak ada border, shadow, ataupun radius** pada tile beranda: bidang warna rata penuh-lebar + 12px jarak putih.
- Di halaman lain tile 2 kolom memakai `border-radius ±28px` pada gambar/kartu sempit — (angka ini dari pengamatan visual; radius tile beranda sendiri `0`). Untuk dokumentasi: aside/note `15px`.
- Isi tile selalu: **judul → subjudul (margin 4px) → CTA (margin 16px) → gambar**.

### 3.4 Gambar & media
- Satu produk per gambar, latar transparan/senada tile, **diberi ruang kosong ≥ 20% tinggi tile**; produk sering dipotong sengaja di tepi bawah tile (bleed) agar terasa lebih besar dari layar.
- Foto lingkungan (ruangan, orang) dipakai hanya di section pengalaman, bukan di hero.
- Teks judul tertentu berupa **gambar (picture)** untuk tipografi khusus — tidak boleh ditiru di aplikasi (merusak a11y/i18n).

### 3.5 Footer
- Latar `#f5f5f7`, semua teks 12px/16px, warna `rgba(0,0,0,.56)` (teks), `rgba(0,0,0,.72)` (tautan, underline), judul kolom `rgba(0,0,0,.88)` **tanpa bold** (12px/400).
- Direktori multi-kolom di atas, baris legal di bawah, lalu pilihan negara/bahasa. Seluruh footer adalah "hujan teks kecil" — memang tidak dimaksudkan dibaca.

### 3.6 Dokumentasi (komponen yang paling relevan untuk internal)
- Tree sidebar, breadcrumb di local-nav, "On this page" kanan, blok note/aside radius 15px, tabel 14px/20px dengan header 14/600 putih & sel 14/400 abu `#86868b`, kode `SF Mono`.

---

## 4. Pola copy

Diamati pada judul/subjudul/CTA (parafrase pola, bukan salinan kalimat):

1. **Judul = nama produk atau satu klaim 2–6 kata**, titik di akhir. Tidak pernah kalimat majemuk. ("[Produk]." / "[Kata kerja] + [manfaat].")
2. **Subjudul = satu kalimat ≤ 12 kata** yang menaikkan klaim (superlatif terukur), 28px.
3. **CTA hanya dua kata kunci**: "Learn more" (tautan informatif) dan "Buy / Shop / Book a demo" (komersial). Primer = aksi komersial; sekunder = informasi. Verba pertama, tanpa kata "klik di sini".
4. **Pernyataan besar bertahap** (section foundation Vision): 3 kalimat pendek, ±8–15 kata masing-masing, dipisah jeda baris, muncul satu per satu.
5. **Eyebrow** = satu kata kategori (24px/700) di atas judul.
6. **Angka dan spesifikasi ditempatkan kecil** (harga 14px, catatan kaki 12px dengan tanda `*`), klaim di tempat besar.
7. **Kapitalisasi**: judul memakai *Title Case* hanya untuk nama produk; kalimat biasa sentence case. Titik di akhir judul klaim; tidak ada tanda seru.
8. Tidak ada "kami/our" berlebihan; subjek kalimat adalah produknya.
9. Dokumentasi: **judul fitur = kata benda tunggal** ("Buttons"), lead satu kalimat definisi ("A button initiates an instantaneous action." — pola: kata benda + kata kerja fungsi), lalu daftar "Best practices" ditulis sebagai kalimat perintah pendek.

Template terjemahan ke bahasa Indonesia untuk Cineva:
- Judul: `[Fitur].` atau `[Manfaat singkat].` (≤ 5 kata)
- Subjudul: 1 kalimat ≤ 14 kata
- CTA: `Lihat detail` (sekunder) / `Mulai` atau `Buat [objek]` (primer)

---

## 5. Cuplikan CSS / Tailwind yang meniru *prinsipnya*

> Font SF Pro tidak boleh diembed. Pengganti paling dekat dan bebas lisensi: **Inter** (variable, aktifkan `font-feature-settings: "cv11","ss01"`) atau **Geist**. Untuk aplikasi internal tanpa unduhan webfont: `system-ui, -apple-system, "Segoe UI", Roboto, …` (di perangkat Apple otomatis jadi SF).

### 5.1 CSS variabel (token inti)

```css
:root {
  /* font */
  --font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-display: var(--font-text);       /* ganti "Inter" bila perlu */
  --font-mono: ui-monospace, "SF Mono", "Cascadia Code", Menlo, monospace;

  /* warna: netral hangat-kebiruan + 1 aksen */
  --fg: #1d1d1f;
  --fg-2: #6e6e73;       /* sekunder (terang) */
  --fg-3: #86868b;       /* tersier / placeholder */
  --bg: #ffffff;
  --bg-2: #f5f5f7;       /* band / tile / footer */
  --line: #d2d2d7;
  --fill-quiet: #e8e8ed;
  --accent: #0071e3;     /* tombol terisi, fokus */
  --link: #0066cc;       /* tautan teks */
  --danger: #e30000; --warn: #f56300; --ok: #03a10e;

  /* skala tipe (ukuran / line-height / tracking) */
  --t-caption:  12px/16px;  --ls-caption: -0.01em;
  --t-small:    14px/20px;  --ls-small:   -0.016em;
  --t-body:     17px/25px;  --ls-body:    -0.022em;
  --t-lead:     21px/29px;  --ls-lead:    0.011em;
  --t-h4:       24px/28px;  --ls-h4:      0.009em;
  --t-h3:       28px/32px;  --ls-h3:      0.007em;
  --t-h2:       32px/36px;  --ls-h2:      0.004em;
  --t-h1:       48px/52px;  --ls-h1:     -0.003em;
  --t-display:  56px/60px;  --ls-display:-0.005em;

  /* geometri */
  --nav-h: 44px;
  --radius-pill: 980px;
  --radius-card: 15px;
  --gap-tile: 12px;
  --content-w: 1024px;
  --read-w: 740px;
  --ease: cubic-bezier(0.4, 0, 0.6, 1);
  --dur: 0.32s;
}

@media (prefers-color-scheme: dark) {
  :root { --fg:#f5f5f7; --fg-2:#a1a1a6; --fg-3:#86868b; --bg:#000; --bg-2:#161617; --line:#424245; --fill-quiet:#323232; --link:#2997ff; }
}

html { font: 400 17px/25px var(--font-text); letter-spacing: -0.022em; color: var(--fg); background: var(--bg); -webkit-font-smoothing: antialiased; }
.nav { height: var(--nav-h); background: color-mix(in srgb, var(--bg) 80%, transparent);
       backdrop-filter: saturate(1.8) blur(20px); position: sticky; top: 0; z-index: 50; }
.btn { display:inline-flex; align-items:center; padding:11px 21px; border-radius:var(--radius-pill);
       font: 400 17px/20px var(--font-text); background:var(--accent); color:#fff; transition: background-color .02s var(--ease); }
.btn--secondary { background:transparent; color:var(--link); box-shadow: inset 0 0 0 1px var(--link); }
.link-more { color: var(--link); text-decoration:none } .link-more:hover { text-decoration: underline }
.link-more::after { content:" ›" }
@media (prefers-reduced-motion: reduce){ *{ transition:none!important; animation:none!important } }
```

### 5.2 Tailwind (`tailwind.config`, tema `extend`)

```js
// tailwind.config.ts — meniru PRINSIP skala Apple (angka sudah diukur)
export default {
  theme: {
    extend: {
      colors: {
        ink:   { DEFAULT: '#1d1d1f', 2: '#6e6e73', 3: '#86868b' },
        paper: { DEFAULT: '#ffffff', 2: '#f5f5f7', 3: '#e8e8ed' },
        line:  '#d2d2d7',
        brand: { DEFAULT: '#0071e3', link: '#0066cc', dark: '#2997ff' },
      },
      fontSize: {
        // [size, { lineHeight, letterSpacing, fontWeight }]
        caption: ['12px', { lineHeight: '16px', letterSpacing: '-0.01em' }],
        small:   ['14px', { lineHeight: '20px', letterSpacing: '-0.016em' }],
        body:    ['17px', { lineHeight: '25px', letterSpacing: '-0.022em' }],
        lead:    ['21px', { lineHeight: '29px', letterSpacing: '0.011em' }],
        h4:      ['24px', { lineHeight: '28px', letterSpacing: '0.009em', fontWeight: '600' }],
        h3:      ['28px', { lineHeight: '32px', letterSpacing: '0.007em', fontWeight: '600' }],
        h2:      ['32px', { lineHeight: '36px', letterSpacing: '0.004em', fontWeight: '600' }],
        h1:      ['48px', { lineHeight: '52px', letterSpacing: '-0.003em', fontWeight: '600' }],
        display: ['56px', { lineHeight: '60px', letterSpacing: '-0.005em', fontWeight: '600' }],
      },
      borderRadius: { pill: '980px', card: '15px' },
      spacing: { nav: '44px', tile: '12px' },
      maxWidth: { content: '1024px', read: '740px' },
      transitionTimingFunction: { apple: 'cubic-bezier(0.4,0,0.6,1)' },
      transitionDuration: { DEFAULT: '320ms' },
      backdropBlur: { nav: '20px' },
    },
  },
  // breakpoint gaya Apple (berdasarkan perubahan layout nyata)
  screens: { sm: '735px', md: '834px', lg: '1069px', xl: '1441px' },
};
```

Contoh pemakaian (cukup meniru gaya, bukan menyalin aset):
```tsx
<header className="sticky top-0 z-50 h-nav bg-paper/80 backdrop-blur-nav backdrop-saturate-[1.8]" />
<h1 className="text-h1 lg:text-display text-ink">Rekap hari ini.</h1>
<p className="text-h3 font-normal text-ink">Semua antrian dalam satu layar.</p>
<a className="inline-flex h-11 items-center rounded-pill bg-brand px-[21px] text-body text-white">Mulai</a>
<a className="text-body text-brand-link hover:underline">Lihat detail ›</a>
```

---

## 6. Cocok untuk internal vs hanya marketing

### 6.1 ✅ Cocok dipakai di aplikasi internal Cineva (HIGH VALUE)

| Prinsip Apple | Kenapa cocok | Catatan penerapan |
|---|---|---|
| **Netral hangat + satu aksen biru** (`#1d1d1f / #f5f5f7 / #86868b / #0071e3`) | Mengurangi beban visual, status/aksen jadi menonjol | Warna semantik (merah/oranye/hijau) hanya untuk status, jangan dekoratif |
| **Skala tipe terbatas & line-height 1,47 untuk body** | Tabel & form padat tetap terbaca | Pakai 12/14/17 saja untuk UI; 21+ hanya judul halaman |
| **Dua bobot (400/600)** | Hierarki jelas tanpa banyak variasi | Hindari 500 + 700 + 800 campuran |
| **Tracking −0,01 s/d −0,022em di teks kecil** | Teks 12–17px terlihat bersih | Aman diterapkan global |
| **Nav 44px + blur 80%** | Header ringkas, konten tetap kelihatan di bawahnya | Header sticky aplikasi: 44–48px, bukan 64+ |
| **Tombol pil, hanya 1 primer** | CTA jelas, form tidak ramai | Tinggi 44px (touch-friendly, sesuai standar mobile) / 32–36px di tabel padat |
| **Tautan teks biru tanpa underline + chevron** untuk navigasi sekunder | Tidak berebut perhatian dengan CTA | Underline saat hover/fokus (a11y: tetap sediakan indikator fokus) |
| **Selang-seling bidang `#f5f5f7` / putih tanpa border** | Pengelompokan tanpa garis | Cocok untuk panel pengaturan, detail |
| **Layout dokumentasi: sidebar 14px + isi 740px + "On this page"** | Persis pola halaman bantuan / SOP / changelog internal | Isi maks 740px agar enak dibaca |
| **Note/aside radius 15px, latar netral** | Callout informatif tanpa warna alarm | |
| **Dark mode via `prefers-color-scheme`**, latar `#000`/`#161617`, teks `#f5f5f7` | Pengguna kerja malam/ruang gelap | Uji kontras tautan `#2997ff` di `#000` |
| **Animasi 0,32s + opacity/transform saja + `prefers-reduced-motion`** | Halus tapi murah GPU | Jangan lebih dari 0,32s untuk transisi UI rutin; hover warna hampir instan |
| **Gap 12px antar tile/kartu** | Grid kartu dashboard rapi | Pakai 12px (≈ `gap-3`) sebagai gap kartu default |
| **Fokus ring `#0071e3` offset 1px** | A11y keyboard | Pertahankan tampil jelas |

### 6.2 ⚠️ Hanya cocok untuk halaman marketing / demo klien (jangan dibawa ke app)

| Pola Apple | Alasan tidak cocok untuk internal |
|---|---|
| Hero 650–700px tinggi dengan satu pesan | Menghabiskan satu layar; pengguna internal butuh data langsung |
| Judul 56–80px | Terlalu besar untuk tool; batasi ≤ 32–36px di app, 48 hanya untuk landing/login |
| **Section 144–180px padding atas** | Pemborosan ruang; pakai 24–48px |
| Scroll-driven reveal / sticky "pin" dengan teks muncul bertahap | Menyulitkan pemindaian & a11y; tidak untuk data |
| Tile **tanpa radius & tanpa border** edge-to-edge | Di dashboard multi-panel, hilangnya batas membingungkan; beri radius 12–15 + border `#e8e8ed` bila perlu |
| Foto produk besar dengan whitespace 20%+ | Tidak ada "produk" di app internal |
| Copy deklaratif/superlatif ("paling…") | Aplikasi butuh copy fungsional ("Simpan", "Ekspor ke CSV") |
| Tipografi judul berbentuk gambar | Merusak i18n/a11y/pencarian |
| Footer "hujan teks 12px" | Cukup footer minimal di app |
| Judul dengan tracking longgar pada 21–32px | Perbedaan halus; di tool, cukup pakai tracking 0 |
| Latar tile berwarna sesuai produk (contoh burgundy) | Konsisten satu warna latar di app; warna hanya untuk status |
| Tombol 44px selalu | Di tabel padat boleh 28–32px (desktop), tetap 44px di mobile |

### 6.3 Peta ke komponen shadcn/Tailwind Cineva (usulan, belum diterapkan)

| Token Cineva (shadcn) | Nilai terinspirasi Apple |
|---|---|
| `--background` | `#ffffff` / dark `#000000` |
| `--card` / `--muted` | `#f5f5f7` / dark `#161617` |
| `--foreground` | `#1d1d1f` / dark `#f5f5f7` |
| `--muted-foreground` | `#6e6e73` (terang), `#86868b` (gelap) |
| `--border` | `#d2d2d7` / dark `#424245` |
| `--primary` | `#0071e3`; `--primary-foreground` `#fff` |
| `--ring` | `#0071e3` |
| `--radius` | `12px` (kartu), tombol `rounded-full` untuk CTA marketing, `rounded-lg` (≈ 10px) untuk app padat |
| Font | Inter / system-ui, base 14–15px untuk app (17px hanya untuk bacaan panjang & halaman klien) |

---

## 7. Catatan metode & batasan

- Angka diambil dari computed style langsung (javascript_tool) pada viewport 1440 dan 1009 (desktop), 375 (mobile). Tidak ada uji di 768/834 (tablet) — breakpoint tablet diturunkan dari media query CSS, belum dilihat visual.
- Beberapa elemen (judul hero Vision) berupa gambar sehingga ukuran teksnya tidak dihitung.
- Radius pada tile 2 kolom di halaman produk lain tidak terukur langsung (tile beranda `0`). Angka "±28px" di §3.3 hanya pengamatan visual, perlu verifikasi bila akan dipakai.
- Nama kelas Apple (`typography-*`, `--sk-*`) hanya disebut sebagai referensi sumber; jangan dipakai di kode Cineva.
- Konten Apple berubah sering; angka di sini valid per 13 Des 2026.
- Keluarga font SF Pro **berlisensi untuk platform Apple**. Pakai pengganti (Inter/Geist/system-ui) di produk Cineva.
