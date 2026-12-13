# 01 — Apple Human Interface Guidelines (HIG) resmi

> **Status (13 Des 2026, malam):** berkas ini adalah **bukti riset/audit per 13 Des pagi** dan tidak diubah isinya. Nilai yang sudah diputuskan dan terpasang ada di `PANDUAN-DESAIN.md` (lihat bagian 10 "Yang sudah tidak berlaku"). Bila berbeda, panduan yang berlaku. Skala teks yang terpasang di Cineva sedikit berbeda dari tabel HIG di sini: `text-xs` 13, Body 14, `text-xl` 22, `text-3xl` 32 (panduan 3.1).


Riset 2026-12-13. Tema: HIG resmi, fokus untuk **aplikasi web/desktop dan iPad/Mac**.
Pelengkap, tidak mengulang: `KNOWLEDGE-UI-UX-PSIKOLOGI.md` (hukum UX, Nielsen, psikologi warna) dan `STANDAR-MOBILE-RESPONSIVE.md` (WCAG, tab bar, dark mode umum).

**Cara baca label sumber**
- `[Web: URL]` = dibaca langsung dari data halaman HIG resmi hari ini (endpoint JSON `developer.apple.com/tutorials/data/design/human-interface-guidelines/<halaman>.json`, isi sama dengan halaman yang dirender).
- `[Ingatan, belum diverifikasi]` = dari pengetahuan umum/API Apple, tidak tertulis di halaman HIG yang dibaca. Perlakukan sebagai perkiraan.
- `[Sintesis]` = rekomendasi saya untuk Cineva, diturunkan dari sumber di atas.

Basis URL: `https://developer.apple.com/design/human-interface-guidelines/` (disingkat `HIG/`).

---

## 1. Prinsip inti

### 1.1 Delapan prinsip desain (versi terbaru) — [Web: HIG/design-principles]
Halaman ini **diperkenalkan ulang 8 Juni 2026** dengan delapan prinsip. Ringkasan dengan kata sendiri:

| Prinsip | Inti | Artinya untuk aplikasi internal |
|---|---|---|
| **Purpose** | Buat sesuatu yang bermakna | Tiap layar harus jelas gunanya; fokus pada fitur terpenting dan buat itu sangat bagus. |
| **Agency** | Biarkan orang bekerja dengan caranya | Jangan menghalangi; jangan kunci di alur/mode; alur terpandu harus bisa dilewati; mudah membatalkan & memulihkan kesalahan. |
| **Responsibility** | Bertindak demi kepentingan pengguna | Transparan soal data, ambil data seperlunya. |
| **Familiarity** | Bangun dari yang sudah dikenal | Pakai pola yang sudah dikenal; konsisten tampilan & perilaku; umpan balik jelas (kontrol aktif/tidak, konten berubah). |
| **Flexibility** | Sesuaikan dengan konteks & kebutuhan | Aksesibilitas sejak awal; pertahankan posisi kontrol yang dapat ditebak; dukung keyboard, sentuh, suara. |
| **Simplicity** | Jelas dan langsung | *"Simplicity isn't minimalism"*: tampilkan yang perlu, sisanya mundur; kata seminimal mungkin; hierarki jelas. |
| **Craft** | Peduli pada tiap detail | Visual, animasi, kata, suara dibuat dengan sengaja; prototipe, iterasi, uji di dunia nyata. |
| **Delight** | Buat terasa manusiawi | Tentukan emosi yang dituju; delight ≠ dekorasi; jangan menghalangi tugas. |

### 1.2 Prinsip lama yang masih sering dikutip — [Ingatan, belum diverifikasi]
- **Clarity, Deference, Depth** (iOS 7 s.d. ~2024): teks terbaca & ikon tepat (clarity); UI mengalah pada konten (deference); lapisan & gerak memberi rasa ruang (depth).
- **Hierarchy, Harmony, Consistency** (WWDC 2025, era Liquid Glass): kontrol melayang di atas konten (hierarchy); bentuk selaras dengan perangkat keras, sudut konsentris (harmony); desain universal lintas platform (consistency).
- Keduanya **tidak lagi tertulis** di halaman design-principles saat ini, tapi semangatnya masih tersebar di halaman Layout, Materials, Color, Toolbars (lihat §3).

### 1.3 Ciri khas Mac & iPad (bukan iPhone) — [Web: HIG/designing-for-macos], [Web: HIG/designing-for-ipados]
- **Mac**: layar besar → tampilkan lebih banyak konten dengan **lebih sedikit level bersarang dan lebih sedikit modal**, tapi kepadatan tetap nyaman. Jendela bisa diubah ukuran/disembunyikan; semua perintah ada di menu bar; **pintasan keyboard** wajib untuk kerja cepat; input presisi tinggi (pointer). Mac layar sentuh: target sentuh lebih besar tapi ukuran/kepadatan kontrol tetap dioptimalkan untuk keyboard+pointer.
- **iPad**: jarak pandang ~1 m; minim modal & transisi layar penuh; kontrol mudah dijangkau tapi tidak menghalangi; dukung multitasking, drag-and-drop, keyboard/trackpad.
- Mac: **jangan taruh kontrol/informasi penting di tepi bawah jendela** (sering tertutup karena jendela digeser). [Web: HIG/layout]

---

## 2. Angka konkret

### 2.1 Ukuran teks default & minimum — [Web: HIG/typography]
| Platform | Default | Minimum |
|---|---|---|
| iOS, iPadOS | 17 pt | 11 pt |
| macOS | 13 pt | 10 pt |
| visionOS | 17 pt | 12 pt |
| watchOS | 16 pt | 12 pt |
| tvOS | 29 pt | 23 pt |

Hindari weight Ultralight/Thin/Light; pakai Regular, Medium, Semibold, Bold.

### 2.2 Skala teks iOS/iPadOS (ukuran default "Large") — [Web: HIG/typography]
| Gaya | Weight | Size | Leading | Weight tebal (emphasized) |
|---|---|---|---|---|
| Large Title | Regular | 34 | 41 | Bold |
| Title 1 | Regular | 28 | 34 | Bold |
| Title 2 | Regular | 22 | 28 | Bold |
| Title 3 | Regular | 20 | 25 | Semibold |
| Headline | **Semibold** | 17 | 22 | Semibold |
| Body | Regular | 17 | 22 | Semibold |
| Callout | Regular | 16 | 21 | Semibold |
| Subhead | Regular | 15 | 20 | Semibold |
| Footnote | Regular | 13 | 18 | Semibold |
| Caption 1 | Regular | 12 | 16 | Semibold |
| Caption 2 | Regular | 11 | 13 | Semibold |

Dynamic Type punya 7 ukuran standar (xSmall→xxxLarge: Body 14→23) dan 5 ukuran aksesibilitas (AX1→AX5: Body 28→53). Catatan: **Headline dan Body berukuran sama** — beda hanya weight. Hierarki dibangun dari weight dulu, ukuran belakangan.

### 2.3 Skala teks macOS — [Web: HIG/typography]
| Gaya | Weight | Size | Line height | Emphasized |
|---|---|---|---|---|
| Large Title | Regular | 26 | 32 | Bold |
| Title 1 | Regular | 22 | 26 | Bold |
| Title 2 | Regular | 17 | 22 | Bold |
| Title 3 | Regular | 15 | 20 | Semibold |
| Headline | **Bold** | 13 | 16 | Heavy |
| Body | Regular | 13 | 16 | Semibold |
| Callout | Regular | 12 | 15 | Semibold |
| Subheadline | Regular | 11 | 14 | Semibold |
| Footnote | Regular | 10 | 13 | Semibold |
| Caption 1 | Regular | 10 | 13 | Medium |
| Caption 2 | Medium | 10 | 13 | Semibold |

macOS **tidak** mendukung Dynamic Type.

### 2.4 Ukuran kontrol (target klik/sentuh) — [Web: HIG/accessibility]
| Platform | Default | Minimum |
|---|---|---|
| iOS, iPadOS | 44×44 pt | 28×28 pt |
| macOS | 28×28 pt | 20×20 pt |
| visionOS | 60×60 pt | 28×28 pt |

- Jarak antar kontrol: **±12 pt** padding di sekeliling elemen ber-bezel (berlatar/bertepi); **±24 pt** untuk elemen tanpa bezel (dihitung dari tepi yang terlihat).
- Image button macOS: ±10 px padding antara gambar dan tepi tombol. [Web: HIG/buttons]
- Ukuran tombol visionOS: Mini 28, Small 32, Regular 44, Large 52, Extra large 64 pt. [Web: HIG/buttons] — tangga ukuran ini berguna sebagai acuan, tetapi khusus visionOS.

### 2.5 Kontras — [Web: HIG/accessibility], [Web: HIG/dark-mode]
| Ukuran teks | Weight | Rasio minimum |
|---|---|---|
| s.d. 17 pt | semua | **4.5:1** |
| ≥ 18 pt | semua | 3:1 |
| semua | Bold | 3:1 |
- Untuk warna latar/teks kustom, **usahakan 7:1**, terutama teks kecil. [Web: HIG/dark-mode]
- Bila default tidak memenuhi, minimal sediakan skema kontras tinggi saat *Increase Contrast* aktif.

### 2.6 Warna sistem (palet 2025+, "unified") — [Web: HIG/color]
Nilai diambil dari alt-text tabel spesifikasi. Apple menegaskan **nilai bisa berubah antar rilis; jangan di-hardcode di app native** — tapi untuk web kita memang harus menuliskannya.

| Nama | Light | Dark | Light kontras tinggi | Dark kontras tinggi |
|---|---|---|---|---|
| Red | #FF383C | #FF4245 | #E9152D | #FF6165 |
| Orange | #FF8D28 | #FF9230 | #C55300 | #FFA056 |
| Yellow | #FFCC00 | #FFD600 | #A16A00 | #FEDF43 |
| Green | #34C759 | #30D158 | #008932 | #4AD968 |
| Mint | #00C8B3 | #00DAC3 | #008575 | #54DFCB |
| Teal | #00C3D0 | #00D2E0 | #008198 | #3BDDEC |
| Cyan | #00C0E8 | #3CD3FE | #007EAE | #6DD9FF |
| **Blue** | **#0088FF** | **#0091FF** | **#1E6EF4** | **#5CB8FF** |
| Indigo | #6155F5 | #6D7CFF | #564ADE | #A7AAFF |
| Purple | #CB30E0 | #DB34F2 | #B02FC2 | #EA8DFF |
| Pink | #FF2D55 | #FF375F | #E7124D | #FF8AC4 |
| Brown | #AC7F5E | #B78A66 | #956D51 | #DBA679 |

Abu-abu sistem iOS/iPadOS — [Web: HIG/color]
| Nama | Light | Dark | Light KT | Dark KT |
|---|---|---|---|---|
| systemGray | #8E8E93 | #8E8E93 | #6C6C70 | #AEAEB2 |
| systemGray2 | #AEAEB2 | #636366 | #8E8E93 | #7C7C80 |
| systemGray3 | #C7C7CC | #48484A | #AEAEB2 | #545456 |
| systemGray4 | #D1D1D6 | #3A3A3C | #BCBCC0 | #444446 |
| systemGray5 | #E5E5EA | #2C2C2E | #D8D8DC | #363638 |
| systemGray6 | #F2F2F7 | #1C1C1E | #EBEBF0 | #242426 |

> **Temuan penting (dihitung sendiri):** Blue default #0088FF di atas putih kontrasnya ±**3.5:1** → **gagal 4.5:1** untuk teks kecil/link, dan teks putih di atas tombol #0088FF juga ±3.5:1. Varian kontras tinggi **#1E6EF4 ≈ 4.6:1** → lolos. Untuk web Cineva, pakai #1E6EF4 (atau yang setara) untuk link dan latar tombol primer; #0088FF hanya untuk ikon/aksen besar. [Sintesis]

### 2.7 Warna semantik (peran, bukan nilai) — [Web: HIG/color]; nilai [Ingatan, belum diverifikasi]
iOS punya dua set latar (system & grouped), masing-masing primary/secondary/tertiary: primary = latar keseluruhan, secondary = kelompok di dalamnya, tertiary = kelompok di dalam secondary. Foreground: label, secondaryLabel, tertiaryLabel, quaternaryLabel, placeholderText, separator, opaqueSeparator, link.

Nilai yang umum dipakai (dari SDK, belum diverifikasi di halaman HIG):
| Token | Light | Dark |
|---|---|---|
| systemBackground | #FFFFFF | #000000 |
| secondarySystemBackground | #F2F2F7 | #1C1C1E |
| tertiarySystemBackground | #FFFFFF | #2C2C2E |
| systemGroupedBackground | #F2F2F7 | #000000 |
| secondarySystemGroupedBackground | #FFFFFF | #1C1C1E |
| label | #000000 | #FFFFFF |
| secondaryLabel | rgba(60,60,67,.60) | rgba(235,235,245,.60) |
| tertiaryLabel | rgba(60,60,67,.30) | rgba(235,235,245,.30) |
| quaternaryLabel | rgba(60,60,67,.18) | rgba(235,235,245,.16) |
| separator | rgba(60,60,67,.29) | rgba(84,84,88,.60) |
| opaqueSeparator | #C6C6C8 | #38383A |
| systemFill | rgba(120,120,128,.20) | rgba(120,120,128,.36) |
| secondarySystemFill | rgba(120,120,128,.16) | rgba(120,120,128,.32) |
| tertiarySystemFill | rgba(118,118,128,.12) | rgba(118,118,128,.24) |

Catatan: tertiaryLabel ±30% opasitas **tidak** memenuhi 4.5:1 — hanya untuk teks yang tidak esensial (placeholder, watermark). [Sintesis]

macOS menambah warna semantik khas desktop: `controlAccentColor`, `selectedContentBackgroundColor` vs `unemphasizedSelectedContentBackgroundColor` (seleksi di jendela tidak aktif tampil abu-abu), `alternatingContentBackgroundColors` (baris zebra), `gridColor`, `headerTextColor`, `keyboardFocusIndicatorColor`, `underPageBackgroundColor`. [Web: HIG/color]

### 2.8 Spasi, margin, radius — sebagian besar [Ingatan, belum diverifikasi]
HIG saat ini **tidak menulis angka margin/radius iOS/macOS**; ia menyuruh memakai layout guide & safe area sistem. Angka di bawah dari SDK/Apple Design Resources:
| Hal | Nilai umum |
|---|---|
| Grid dasar | kelipatan 4/8 pt |
| Margin layout iOS | 16 pt (compact), 20 pt (regular/iPad) |
| Tinggi baris list iOS | min 44 pt |
| Tinggi baris tabel macOS | ±24 pt (bervariasi per ukuran sidebar/tabel) |
| Lebar teks nyaman (readable width) | ±672 pt maksimum di iPad |
| Radius kartu/grup list iOS 26 | ±26 pt pada inset grouped (sebelumnya 10 pt) |
| Radius jendela macOS 26 | lebih besar dari era lama (±10 pt → ±16–26 pt tergantung toolbar) |
| Dimming di bawah Liquid Glass clear | **35%** hitam bila konten di belakang terang — [Web: HIG/materials] |
| Margin ikon dokumen macOS | ±10% kanvas, gambar mengisi ±80% — [Web: HIG/icons] |

Aturan radius yang **terverifikasi**: tombol, text field, header/footer standar punya radius **konsentris** dengan sudut bar/wadahnya; komponen kustom juga harus konsentris. [Web: HIG/toolbars]. Rumus praktis: `radius_dalam = radius_luar − padding`. [Sintesis]

---

## 3. Aturan per komponen

### Layout — [Web: HIG/layout]
- Urutkan menurut kepentingan: penting di atas & sisi awal (kiri untuk LTR).
- Rata (alignment) untuk kemudahan pindai; **indentasi = subordinat**.
- Kelompokkan dengan ruang kosong, bentuk wadah, atau garis pemisah.
- *Progressive disclosure*: disclosure triangle, menu, view bersarang.
- **Bedakan kontrol dari konten**: kontrol di lapisan material (Liquid Glass), bukan latar solid di bawah kontrol; pakai *scroll edge effect* untuk memisahkan toolbar dari konten yang di-scroll.
- Tata letak berdasarkan **size class (ruang yang tersedia)**, bukan jenis perangkat/orientasi. Fungsi tetap sama saat ukuran berubah; yang berubah hanya *berapa banyak* yang tampak (mis. tab bar → sidebar, isi overflow menu dibuka).
- Uji ukuran terbesar dan terkecil dulu.

### Typography — [Web: HIG/typography]
- Minimalkan jumlah typeface; hierarki dari weight, ukuran, warna.
- Leading longgar untuk kolom lebar/teks panjang; ketat boleh di baris list, **kecuali 3+ baris**.
- Saat teks diperbesar: perbesar konten penting, bukan semua (judul tab tak perlu ikut besar); kurangi pemotongan teks; ubah layout ke tumpuk (teks di atas, item sekunder di bawah); kurangi jumlah kolom.
- Ikon bermakna ikut membesar bersama teks.
- Pertahankan hierarki: elemen utama tetap di atas meski font sangat besar.

### Color — [Web: HIG/color]
- Satu warna = satu makna. Jangan pakai warna brand untuk tombol borderless sekaligus teks non-interaktif.
- Semua warna harus punya varian light, dark, dan kontras tinggi.
- **Jangan hanya mengandalkan warna** untuk status/interaktivitas; tambah label/bentuk.
- Jangan pakai warna semantik di luar perannya (separator jadi teks, secondaryLabel jadi latar).
- Liquid Glass: warna **hemat**; untuk aksi utama warnai **latar** tombol, bukan simbol/teksnya; **jangan warnai latar banyak kontrol sekaligus** (contoh resmi: hanya tombol Done yang biru di toolbar).
- Konten berwarna-warni → toolbar/tab bar monokrom. Konten monokrom → warna brand cocok sebagai accent.
- macOS: accent app hanya berlaku jika pengguna memilih "multicolor"; ikon sidebar mengikuti accent pengguna kecuali warna tetap yang bermakna (mis. ikon VIP kuning di Mail).

### Materials / Liquid Glass — [Web: HIG/materials]
- Liquid Glass = **lapisan fungsional** (kontrol & navigasi) yang melayang di atas konten. **Jangan pakai di lapisan konten.**
- Regular (blur + atur luminans, untuk komponen bertek banyak: alert, sidebar, popover) vs clear (sangat transparan, hanya di atas media kaya; tambah dimming 35% jika latar terang).
- Lapisan konten pakai *standard materials* (iOS: ultraThin, thin, regular, thick). Tebal = kontras lebih baik; tipis = konteks lebih terasa.
- Di atas material pakai warna *vibrant* (label/secondary/tertiary; hindari quaternary di thin/ultraThin).
- Pilih material berdasarkan makna, bukan warna yang dihasilkan.

### Motion — [Web: HIG/motion]
- Gerak harus punya tujuan; jangan sekadar hiasan. Gerak **opsional** (jangan satu-satunya pembawa informasi).
- Umpan balik singkat & presisi; ikuti arah gestur (dibuka dari atas → ditutup ke atas).
- **Hindari animasi pada interaksi yang sering terjadi.**
- Pengguna bisa membatalkan/tidak perlu menunggu animasi selesai.
- HIG tidak memberi angka durasi. [Web]

### Icons & SF Symbols — [Web: HIG/icons], [Web: HIG/sf-symbols]
- Ikon sangat disederhanakan, konsisten satu set; **weight ikon = weight teks di sebelahnya**.
- Koreksi pusat optik dengan geseran kecil bila perlu.
- Versi "selected" hanya bila perlu; teks dalam ikon hanya bila esensial; format vektor; selalu ada label alternatif.
- SF Symbols: 9 weight (setara font), 3 skala (small/medium/large); rendering monochrome, hierarchical, palette, multicolor; varian outline (paling umum), fill, slash, enclosed.
- Pakai ikon familiar untuk aksi familiar (share = kotak + panah ke atas).

### Buttons — [Web: HIG/buttons]
- Tiga atribut: **style** (ukuran, warna, bentuk), **content** (simbol/teks), **role** (normal, primary, cancel, destructive).
- **Maksimal 1–2 tombol prominent per view.**
- Bedakan pilihan utama dengan **style, bukan ukuran** — tombol bersebelahan harus sama ukuran.
- Selalu ada **press state** untuk tombol kustom.
- Label: beberapa kata, diawali **kata kerja**, title case (contoh "Add to Cart").
- Primary = accent color dan bereaksi pada Return; **jangan beri role primary pada aksi destruktif**.
- iOS/iPadOS: tampilkan activity indicator di dalam tombol untuk aksi yang lama, boleh ganti label ("Checkout" → "Checking out…").
- macOS: push button standar; tambah **elipsis (…)** bila tombol membuka jendela/view lain; square button (ikon saja, di bawah tabel untuk +/−); satu help button (?) per jendela, di pojok bawah.
- Prominence filled/tinted/gray/plain: istilah API `borderedProminent`/`bordered`/`borderless`/`plain`. [Ingatan, belum diverifikasi] Halaman HIG saat ini hanya menyebut "prominent style" vs kurang prominent.
- Hindari tombol kustom putih-bertuliskan-hitam: sistem memakainya untuk keadaan **toggled**. [Web, bagian visionOS tapi prinsipnya umum]

### Lists & tables — [Web: HIG/lists-and-tables]
- Teks paling cocok di list/tabel; item berukuran sangat beragam/gambar banyak → collection.
- Teks item ringkas; teks panjang → tampilkan judul saja, detail di view lain.
- Judul kolom deskriptif.
- macOS: **klik judul kolom untuk sort**, kolom bisa di-resize, warna baris bergantian untuk tabel multikolom, *outline view* untuk data hierarkis.
- Umpan balik saat item dipilih.

### Sidebars — [Web: HIG/sidebars]
- Maksimal **dua level hierarki**; grup level dua diberi judul singkat; banyak konten → disclosure.
- Ikon familiar; boleh disembunyikan; bisa dikustomisasi pengguna.
- Konten visual kaya diteruskan di bawah sidebar.
- Warna ikon sidebar ikut accent; warna tetap hanya bila bermakna.
- macOS: tinggi baris/teks/ikon ikut ukuran sidebar (small/medium/large); auto-collapse saat jendela menyempit; **jangan taruh aksi penting di bagian bawah sidebar**.
- iPad: pertimbangkan tab bar dulu; *sidebarAdaptable* bisa berubah antara tab bar dan sidebar.

### Split views — [Web: HIG/split-views]
- Sorot pilihan aktif **secara persisten** di setiap pane yang mengarah ke detail.
- iPad: 2 atau 3 pane; tangani lebar sempit/menengah. macOS: batas min/maks pane yang masuk akal, pane bisa disembunyikan dengan beberapa cara, **divider tipis**.

### Toolbars — [Web: HIG/toolbars]
- Isi: judul view, navigasi (back/forward, search), aksi. Tab bar khusus navigasi antar area.
- Jangan terlalu ramai; tentukan item yang pindah ke overflow ("More") saat menyempit.
- **Kurangi latar toolbar dan kontrol berwarna**; biarkan konten mewarnai toolbar.
- Tiga grup: leading, center, trailing. Kelompokkan menurut fungsi & frekuensi; Done/Close/Save di bagian khusus; **minimalkan jumlah grup**; aksi berlabel teks dipisah.
- Simbol sistem **tanpa border**.
- Judul jendela berguna & ringkas, **bukan nama aplikasi**.
- macOS: setiap item toolbar juga tersedia sebagai perintah di menu bar; toolbar bisa dikustomisasi.

### Sheets — [Web: HIG/sheets]
- Untuk tugas sederhana singkat; alur kompleks/panjang → alternatif lain.
- **Satu sheet pada satu waktu.**
- Tombol: Cancel/Close (buang), Done (simpan), Back (langkah sebelumnya). **Jangan tampilkan ketiganya bersamaan.**
- iOS/iPadOS: Cancel di sisi leading toolbar atas; dukung swipe-to-dismiss; grabber untuk sheet yang bisa diubah ukuran; iPad pakai gaya page/form sheet.
- macOS: kartu bersudut bulat di atas jendela induk; ukuran default wajar; bila pengguna perlu input berulang sambil melihat hasil → **panel**, bukan sheet.

### Alerts — [Web: HIG/alerts]
- **Jarang dipakai.** Jangan untuk sekadar informasi, jangan untuk aksi umum yang bisa di-undo (walau destruktif), jangan saat app mulai.
- Isi: judul, teks info opsional, **maks 3 tombol**.
- Judul menjelaskan situasi secara singkat; teks info hanya jika menambah nilai; **jangan menjelaskan tombol**.
- Judul tombol logis & singkat; hindari "OK" kecuali alert murni informasi.
- Default di **trailing (kanan)** pada baris atau paling atas pada tumpukan; Cancel di leading/bawah.
- Gaya destruktif hanya untuk aksi destruktif yang **tidak disengaja pengguna** (konfirmasi "Empty Trash" yang dipilih sendiri tidak perlu merah).
- Ada aksi destruktif → wajib tombol **"Cancel"**, dan Cancel bukan default. Esc/keyboard juga membatalkan.
- iOS: pilihan terkait aksi yang disengaja → action sheet, bukan alert.

### Menus — [Web: HIG/menus]
- Label jelas & ringkas, **title case**, tanpa artikel (a/an/the).
- Item tidak tersedia ditampilkan nonaktif (bukan disembunyikan).
- **Elipsis (…)** bila aksi butuh input lanjutan.
- Ikon menu hemat & seragam dalam satu grup.
- Paling penting/sering di atas; kelompokkan yang terkait; menu panjang → pecah atau submenu; submenu jarang & dangkal.
- Toggle: label berubah sesuai keadaan atau pakai **centang**.

### Popovers — [Web: HIG/popovers]
- Untuk sedikit informasi/fungsi; jangan terlalu besar; **satu popover pada satu waktu**; jangan ada view lain di atasnya; jangan untuk peringatan.
- Tutup otomatis harus **menyimpan pekerjaan**. Hindari popover di layar compact.

### Segmented controls — [Web: HIG/segmented-controls]
- Untuk pilihan yang sangat terkait; segmen sama lebar; **≤ 5–7 segmen** di layar lebar (≤ 5 di iPhone).
- Teks **atau** gambar, jangan campur; label berupa kata benda.
- macOS: untuk berpindah view di area utama pakai **tab view**, bukan segmented control.

### Text fields — [Web: HIG/text-fields]
- Untuk input singkat; placeholder sebagai petunjuk **plus label terpisah** (placeholder hilang saat mengetik).
- Lebar field sesuai panjang isian yang diharapkan; spasi antar field seragam; urutan Tab logis.
- Validasi di saat yang masuk akal; formatter untuk angka; secure field untuk data rahasia.
- iOS: tombol Clear di ujung trailing; macOS: combo box untuk teks + daftar pilihan; tooltip ekspansi untuk teks terpotong.

### Writing (UX copy) — [Web: HIG/writing]
- Tentukan **voice** dan daftar istilah baku; sesuaikan tone dengan konteks.
- Jelas & ringkas: bila bisa dengan kata lebih sedikit, lakukan.
- **Berorientasi aksi**: tombol/link pakai kata kerja; "Kirim" lebih baik daripada "Ayo!"; hindari "Klik di sini".
- Pilih aturan kapitalisasi per jenis elemen, lalu konsisten (title case = formal, sentence case = santai).
- Kurangi kata ganti milik ("Favorit" > "Favorit Anda"); **hindari "kami"** ("Gagal memuat konten" > "Kami kesulitan memuat…").
- **Empty state**: beri langkah berikut + tombol/link; jangan simpan info penting di sana.
- **Pesan error**: dekat dengan sumber masalah, tidak menyalahkan, sebutkan cara memperbaiki ("Pilih kata sandi minimal 8 karakter" > "Kata sandi terlalu pendek"); hindari "Ups!".
- Arahkan ke pengaturan dengan link/tombol langsung, bukan deskripsi lokasi.

### Dark Mode (pelengkap, yang belum ada di STANDAR-MOBILE) — [Web: HIG/dark-mode]
- **Jangan buat pengaturan tampilan khusus aplikasi**; ikuti preferensi sistem.
- iOS punya latar **base vs elevated**: popover/sheet di depan otomatis memakai latar lebih terang → jangan pakai latar kustom yang merusak ini.
- Gambar berlatar putih: gelapkan sedikit agar tidak "menyala".
- macOS: sedikit transparansi pada latar komponen kustom bila sesuai.

---

## 4. Terjemahan ke CSS/Tailwind untuk web — [Sintesis]
Asumsi: 1 pt ≈ 1 CSS px. Proyek: React/Vite + Tailwind + shadcn (variabel CSS `--background`, `--primary`, dst.).

### 4.1 Font
SF Pro **tidak boleh di-embed/di-host untuk web non-Apple** (lisensi hanya untuk mockup & app di platform Apple) [Ingatan, belum diverifikasi]. Pengguna Cineva kebanyakan di Windows → tidak punya SF.
```css
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI Variable", system-ui, sans-serif;
font-feature-settings: "cv11", "ss01"; /* opsional untuk Inter: angka & huruf lebih mirip SF */
```
Inter dengan `letter-spacing` sedikit negatif di ukuran besar paling mendekati SF. Tracking SF (dari tabel Apple, perkiraan) [Ingatan, belum diverifikasi]: 13px ≈ −0.08px, 17px ≈ −0.43px, 22px ≈ −0.26px, 28px ≈ +0.38px… *jangan* disalin mentah ke Inter; cukup `tracking-tight` untuk ≥20px.

### 4.2 Skala tipe (Tailwind `theme.extend.fontSize`)
Dua opsi. Untuk aplikasi internal **desktop yang padat data**, rekomendasi saya **"Mac+"**: dasar macOS (13) dinaikkan sedikit karena layar Windows & browser umumnya lebih rendah densitasnya dibanding Retina.
```js
fontSize: {
  // nama = gaya Apple; [size, { lineHeight, fontWeight }]
  'caption':    ['11px', { lineHeight: '14px' }],                     // macOS Subheadline / iOS Caption2
  'footnote':   ['12px', { lineHeight: '16px' }],                     // iOS Caption1
  'body-sm':    ['13px', { lineHeight: '18px' }],                     // macOS Body, iOS Footnote
  'body':       ['14px', { lineHeight: '20px' }],                     // default web desktop Cineva
  'callout':    ['15px', { lineHeight: '20px' }],                     // iOS Subhead
  'headline':   ['14px', { lineHeight: '20px', fontWeight: '600' }],  // = body, beda weight
  'title3':     ['17px', { lineHeight: '22px', fontWeight: '600' }],
  'title2':     ['20px', { lineHeight: '25px', fontWeight: '600' }],
  'title1':     ['22px', { lineHeight: '28px', fontWeight: '700' }],
  'large-title':['28px', { lineHeight: '34px', fontWeight: '700' }],
}
```
Opsi "iPad" (untuk layar sentuh/tablet): pakai tabel §2.2 apa adanya (Body 17/22).
Aturan: maksimal ±4 ukuran per layar; weight hanya 400/500/600/700; minimal 11px.

### 4.3 Token warna (variabel CSS, gaya shadcn)
```css
:root {
  --bg: #FFFFFF;            /* systemBackground */
  --bg-grouped: #F2F2F7;    /* systemGroupedBackground — latar halaman di belakang kartu */
  --bg-elevated: #FFFFFF;   /* secondarySystemGroupedBackground — kartu */
  --fill: rgb(120 120 128 / .20);        /* systemFill — latar tombol gray, track toggle */
  --fill-2: rgb(120 120 128 / .16);
  --fill-3: rgb(118 118 128 / .12);      /* latar search field, chip */
  --label: #000000;                      /* atau #1D1D1F agar tidak terlalu keras */
  --label-2: rgb(60 60 67 / .60);        /* teks sekunder */
  --label-3: rgb(60 60 67 / .30);        /* placeholder saja, bukan info penting */
  --separator: rgb(60 60 67 / .29);      /* garis hairline */
  --accent: #1E6EF4;        /* blue versi kontras tinggi, lolos 4.5:1 */
  --accent-soft: rgb(0 136 255 / .12);   /* latar tombol "tinted" */
  --red: #E9152D; --green: #008932; --orange: #C55300; --yellow: #A16A00; /* untuk TEKS status */
  --red-fill: #FF383C; --green-fill: #34C759; --orange-fill: #FF8D28;     /* untuk titik/badge besar */
}
.dark {
  --bg: #000000;  --bg-grouped: #000000;  --bg-elevated: #1C1C1E; /* naik: #2C2C2E untuk popover/sheet */
  --fill: rgb(120 120 128 / .36); --fill-2: rgb(120 120 128 / .32); --fill-3: rgb(118 118 128 / .24);
  --label: #FFFFFF; --label-2: rgb(235 235 245 / .60); --label-3: rgb(235 235 245 / .30);
  --separator: rgb(84 84 88 / .60);
  --accent: #0091FF; /* di latar gelap lolos; untuk teks kecil pertimbangkan #5CB8FF */
  --accent-soft: rgb(0 145 255 / .20);
  --red: #FF6165; --green: #4AD968; --orange: #FFA056; --yellow: #FEDF43;
}
```
Catatan: warna status sistem (#34C759 hijau, #FFCC00 kuning) **gagal kontras sebagai teks di latar putih**; pakai versi kontras tinggi untuk teks, versi default untuk titik/ikon/badge.

### 4.4 Prominence tombol → varian shadcn
| Gaya Apple | Tampilan | Kelas Tailwind kira-kira |
|---|---|---|
| Filled / borderedProminent | latar accent, teks putih | `bg-[--accent] text-white hover:brightness-110 active:brightness-95` |
| Tinted | latar accent 12–20%, teks accent | `bg-[--accent-soft] text-[--accent]` |
| Gray / bordered | latar fill abu, teks label/accent | `bg-[--fill-3] text-[--label]` |
| Plain / borderless | tanpa latar, teks accent | `text-[--accent] hover:bg-[--fill-3]` |
| Destructive | teks/latar merah | `text-[--red]` (plain) atau `bg-[--red-fill] text-white` |

Ukuran (desktop): tinggi 28px default (macOS), 32px untuk aksi utama halaman, 44px di layar sentuh. Padding horizontal 12–16px. Bentuk: **capsule (`rounded-full`) untuk tombol tunggal/baris horizontal**, rounded-rect untuk tumpukan vertikal. [Web: HIG/buttons (visionOS) + Sintesis]

### 4.5 Radius & spasi
```js
borderRadius: {
  sm: '6px',    // checkbox, chip kecil
  md: '8px',    // input, tombol rounded-rect di macOS-like UI
  lg: '12px',   // kartu, popover, menu
  xl: '16px',   // sheet/dialog
  '2xl': '22px',// panel besar/jendela
  full: '9999px'// capsule
}
spacing: grid 4px; padding kartu 16px; jarak antar grup 24–32px; jarak antar kontrol ber-bezel ≥ 8–12px.
```
Wajib **konsentris**: kartu `rounded-xl` (16) dengan padding 8 → elemen di dalam `rounded-md` (8).

### 4.6 Material (pengganti Liquid Glass di web)
```css
.material-bar { background: rgb(255 255 255 / .72); backdrop-filter: saturate(180%) blur(20px); }
.dark .material-bar { background: rgb(30 30 30 / .72); }
@media (prefers-reduced-transparency: reduce) { .material-bar { background: var(--bg); backdrop-filter: none; } }
```
Hanya untuk header/toolbar/sidebar yang melayang di atas konten yang di-scroll — **jangan pada kartu konten**. Garis bawah toolbar diganti efek fade/blur saat konten di-scroll ("scroll edge").

### 4.7 Motion
`transition-[...] duration-200 ease-out` untuk hover/press; 250–350ms untuk sheet/popover masuk; selalu `motion-reduce:transition-none`. Durasi ini [Ingatan, belum diverifikasi] — HIG tidak memberi angka.

---

## 5. Yang membuat desain terasa "Apple" vs yang bukan — [Sintesis dari halaman di atas]

### Terasa Apple
- Latar abu sangat muda (#F2F2F7) dengan **kartu putih tanpa border tebal**; dark mode memakai hitam murni + kartu #1C1C1E yang makin terang saat naik lapisan.
- Hierarki teks dari **weight dan warna (label/secondary)**, bukan banyak ukuran atau banyak warna.
- **Satu warna accent**, dipakai hemat; hanya 1–2 tombol berlatar accent per layar.
- Garis pemisah tipis (hairline, semi-transparan), di-inset dari kiri sejajar teks.
- Ikon garis (outline) dengan weight sama dengan teks; ikon terisi untuk keadaan terpilih.
- Kontrol melayang di atas konten dengan blur (toolbar, sidebar), konten "mengintip" di bawahnya.
- Sudut membulat yang **konsentris**; tombol kapsul.
- Copy pendek, kata kerja di tombol, title case di menu, elipsis "…" bila butuh input lanjut, tanpa "Ups!" dan tanpa "kami".
- Sedikit modal; sheet satu per satu; alert jarang; undo ketimbang konfirmasi.
- Pintasan keyboard dan menu konteks untuk semua aksi penting (desktop).
- Animasi singkat, mengikuti arah gestur, tidak menghalangi.

### Bukan Apple (sering muncul di desain Claude/shadcn default)
- Banyak tombol berwarna sejajar, atau beberapa warna accent.
- Border abu tebal di setiap kartu + bayangan besar + gradien.
- Ukuran tombol berbeda-beda untuk menandai prioritas.
- Teks status hijau/kuning cerah di atas putih (kontras gagal).
- Label/teks pakai weight 300 (light/thin) atau di bawah 11px.
- Ikon campuran (outline + filled + gaya berbeda), ikon lebih tebal/tipis dari teks.
- Alert/konfirmasi untuk tiap aksi, termasuk yang bisa di-undo; tombol "OK"/"Ya" tanpa kata kerja.
- Glassmorphism di kartu konten (bukan hanya di kontrol).
- Toolbar padat ikon berbingkai; judul jendela = nama aplikasi.
- Aksi penting di pojok bawah sidebar/jendela.
- Animasi bounce/berlebihan pada interaksi yang sering (hover tiap baris, dsb.).
- Toggle pengaturan tema khusus aplikasi alih-alih ikut sistem.

---

## 6. Celah dan halaman yang gagal dibaca

| Hal | Status |
|---|---|
| `HIG/designing-for-the-web` | **404** — HIG tidak punya halaman desain untuk web. |
| `HIG/foundations` | Halaman indeks; tidak ada isi. |
| Angka margin, spasi, radius iOS/macOS | **Tidak ada** di HIG saat ini (hanya "pakai layout guide sistem"). Nilai di §2.8 dari ingatan. Sumber pasti: Apple Design Resources (Figma/Sketch kit) — belum dibuka. |
| Nilai warna semantik (label, separator, fill, background) | Peran tertulis di HIG, **nilai RGBA tidak**; nilai di §2.7 dari ingatan SDK. |
| Ukuran tombol iOS/macOS (tinggi, padding, radius) | Tabel ukuran resmi di halaman Buttons hanya untuk **visionOS** (28/32/44/52/64). iOS/macOS tidak diberi angka. |
| Gaya filled/tinted/gray/plain | Tidak disebut dengan nama di HIG saat ini; berasal dari API `UIButton.Configuration`. |
| Tabel tracking SF Pro | Ada di halaman Typography tetapi tidak terekstrak oleh konverter saya (tabel di dalam tab); tidak dicek ulang. |
| Ukuran baris sidebar macOS (small/medium/large) | Disebut ada, tapi angkanya berupa gambar; tidak terbaca. |
| Prinsip "Hierarchy, Harmony, Consistency" & "Clarity, Deference, Depth" | Tidak ada di halaman saat ini (diganti 8 prinsip, Juni 2026). Dicatat dari ingatan. |
| Halaman yang tidak sempat dibaca | Tab bars, Search fields, Toggles, Pickers, Progress indicators, Charts, Keyboards (pintasan), Pointing devices, Right to left, Scroll views, Windows. Prioritas berikutnya: **Charts** dan **Keyboards** (relevan untuk dashboard internal). |

---

## Laporan singkat: apa yang paling berguna

1. **Kontras warna biru Apple**: biru default baru (#0088FF) hanya ±3.5:1 di atas putih. Untuk teks/link/tombol primer di web pakai **#1E6EF4** (varian kontras tinggi resmi). Ini mudah terlewat dan langsung berdampak ke Cineva.
2. **Skala tipe resmi iOS dan macOS** (§2.2–2.3): Headline = Body + bold. Ini resep hierarki ala Apple: weight dulu, ukuran kemudian.
3. **Disiplin prominence**: 1–2 tombol prominent per view, bedakan pilihan dengan style bukan ukuran, warna accent hanya pada latar aksi utama. Ini koreksi terbesar untuk desain shadcn default.
4. **Aturan alert/sheet/writing** (§3): jarang alert, undo ketimbang konfirmasi, Cancel bukan default, error dekat sumber + cara memperbaiki, tanpa "kami"/"Ups".
5. **Liquid Glass = hanya lapisan kontrol**, tidak di kartu konten; di web cukup `backdrop-blur` pada header/sidebar saja.
6. Kelemahan: HIG **tidak memberi angka spasi/radius/ukuran tombol** untuk iOS/macOS, dan tidak ada halaman untuk web. Angka-angka itu perlu diverifikasi dari Apple Design Resources (Figma kit) bila ingin presisi.
