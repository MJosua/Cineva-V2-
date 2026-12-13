# Panduan Desain Cineva: Ketenangan Apple, Kehangatan Cineva

Disusun 13 Desember 2026, **diperbarui 13 Des malam** dengan semua revisi pengguna dan nilai yang benar-benar terpasang di kode. Ini **satu dokumen yang wajib dibaca sebelum menyentuh UI Cineva**. Isinya gabungan dari tujuh berkas riset di folder ini. Detail dan sumber tiap angka ada di berkas aslinya (lihat bagian 9).

> **Bila berkas riset 00–06 atau dokumen arsitektur lama berbeda dengan panduan ini, panduan ini yang berlaku.** Berkas riset adalah bukti per 13 Des pagi; nilai yang berubah sesudahnya ditandai di bagian 10. Versi pagi panduan ini disimpan di `3.Knowledge/_old/riset-desain/PANDUAN-DESAIN_2026_12_13_versi-pagi.md`. Cara menerapkan (selektor, detektor, katalog masalah → perbaikan D1–D24) ada di skill `.claude/skills/cineva-design`.

> **Arah dalam satu kalimat:** sikap menahan diri ala Apple (sedikit warna, sedikit ukuran, satu aksi utama, kedalaman yang hemat) diterapkan pada identitas Cineva yang hangat-premium (espresso + emas, font sistem yang rapi, angka uang yang tegas, dan **warna identitas per client/job**), untuk aplikasi kerja yang padat data dan dipakai di desktop, tablet lokasi syuting, dan HP.

**Pinjam prinsip Apple, bukan identitasnya.** Biru Apple, SF Pro, dan tile marketing raksasa tidak dibawa ke Cineva.

---

## 1. Kenapa desain sering direvisi (diagnosis)

Dari koreksi pengguna (`00`), audit aplikasi (`05`), dan audit demo (`06`):

1. **Tidak ada token sebelum layar digambar.** Akibatnya ada 14 nilai padding, 4 radius, dan 6–7 ukuran font per layar.
2. **Desain hanya bertambah.** KPI naik dari 4 ke 8, menu sampai 13, ada 7 tombol utama per layar, dan disclaimer bertumpuk.
3. **Satu gaya penekanan untuk semuanya.** Tab aktif, item terpilih, dan CTA sama-sama terisi espresso, sehingga hierarki menjadi datar.
4. **Penempatan tidak sesuai konvensi.** Ada kolom kosong ke bawah, notifikasi di sidebar, dan kanan atas yang kosong.
5. **Terlalu polos.** Larangan efek dibaca terlalu luas, sehingga kedalaman, kehangatan, dan personalitas ikut hilang.
6. **Permintaan klien hilang diam-diam.** Font Bricolage/Instrument dan penghapusan eyebrow caps tidak dibawa ke build. (Font klien kemudian sengaja diganti font sistem, keputusan D2; eyebrow caps sudah dimatikan.)
7. **Dicek lewat angka, bukan mata.** Mode gelap yang rusak dan angka uang yang patah di 1024px lolos karena screenshot tidak pernah dilihat.

**Kesimpulan:** pengetahuannya sudah cukup. Yang kurang adalah **proses** (bagian 2) dan **token yang mengikat** (bagian 3).

---

## 2. Proses wajib

```
BRIEF → (ARAH) → TOKEN → BANGUN → LIHAT → REVISI KE TOKEN
```

1. **Brief, 1 kalimat:** siapa penggunanya (HQ atau Creator), satu tugas layar ini, dan tindakan terpentingnya. Cek dulu pola yang sudah ada di aplikasi, lalu **pakai ulang** pola itu ("ikuti yang sudah ada").
2. **Arah, hanya untuk layar atau fitur baru:** buat 2–3 draf yang benar-benar berbeda (screenshot atau wireframe). **Berhenti dan minta pengguna memilih.** Catat pilihannya dengan kata asli pengguna.
3. **Token:** pakai token di bagian 3. Nilai di luar token ditolak. Bila butuh nilai baru, tambahkan ke token dan beri label sumber.
4. **Bangun:** mulai dari layar terpenting, lengkap dengan semua state (default, hover, fokus, terpilih, nonaktif, memuat, kosong, galat).
5. **Lihat:** ambil screenshot di **1440, 1024, dan 375**, masing-masing mode **terang dan gelap**. Buka gambarnya dan tulis **3 hal terburuk**, lalu perbaiki. Maksimal 2–3 putaran. Jalankan checklist bagian 7, detektor `dead-column.js`, dan review skill `apple-design` (lihat bagian 8).
6. **Revisi dari pengguna mengubah token atau aturan,** lalu diterapkan ke semua layar, bukan hanya satu. Catat juga apa yang **dihapus**.

---

## 3. Token

Ditulis sebagai variabel CSS di adapter tema Cineva (`cineva-vendor.css`), bukan sebagai kelas acak di komponen. Tidak boleh ada `text-[..]`, `p-1.5`, atau `rounded` tanpa sufiks.

### 3.1 Tipografi (diputuskan 13 Des: D1 mengikuti riset HIG "Mac+", D2 font sistem)
**Yang terpasang** (token `--cv-text-*`, dipetakan dari kelas Tailwind oleh `cineva-design/scripts/gen-type-scale.py`):

| Kelas | Desktop | Sentuh (`pointer: coarse` / < 1100px) | Catatan |
|---|---|---|---|
| `text-xs` | 13 | 14 | dinaikkan dari 12: terukur 57% teks isi memakai 12px. Tidak ada lagi teks 12px |
| `text-sm` | **14** (Body) | **16** | input HP tetap ≥ 16 |
| `text-base` | 16 | 17 (Body iPad) | |
| `text-lg` | 17 | 20 | |
| `text-xl` | 22 | 22 | |
| `text-2xl` | 28 | 28 | KPI |
| `text-3xl` | 32 | 32 | angka hero |

Line-height tanpa satuan (1,15–1,5). Tabel di bawah ini adalah **acuan riset** dari `01-apple-hig.md` §4.2. Desktop memakai **"Mac+"** (dasar macOS 13 dinaikkan ke 14, karena layar Windows berdensitas lebih rendah). Layar sentuh (`pointer: coarse` atau < 1100px) memakai **skala iPad** (Body 17), sesuai CSS klien yang menaikkan huruf di tablet.

| Gaya Apple | Desktop "Mac+" | Sentuh "iPad" | Pakai untuk |
|---|---|---|---|
| Caption | 11 / 14 | 12 / 16 | metadata, timestamp. Minimal 11px, **bukan** isi |
| Footnote | 12 / 16 | 13 / 18 | catatan kecil |
| Body | **14 / 20** | **17 / 22** | teks isi, tabel, sidebar, tombol. Input di HP minimal 16 (mencegah zoom iOS) |
| Headline | 14 / 20, **600** | 17 / 22, **600** | sama besar dengan Body, bedanya hanya bobot |
| Title 3 | 17 / 22, 600 | 20 / 25, 600 | judul section |
| Title 2 | 20 / 25, 600 | 22 / 28, 700 | judul halaman |
| Title 1 / KPI | 22 / 28, 700 | 28 / 34, 700 | judul besar, angka KPI |
| Large Title | 28 / 34, 700 | 34 / 41, 700 | angka uang utama atau hero. "Rp" kecil, `tabular-nums`, `white-space: nowrap` |

- **Maksimal 4 ukuran per layar.** Bobot 400/600, dan 700 hanya untuk judul besar. Hierarki dibangun dari bobot dan warna lebih dulu, ukuran belakangan.
- **Font: font sistem ala Apple** (keputusan pengguna 13 Des, menggantikan Bricolage/Instrument pilihan klien di CSS redesign):
  `font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable", "Segoe UI", system-ui, sans-serif;`
  Hasilnya tampil sebagai SF di Mac/iPad dan Segoe di Windows. SF Pro **tidak di-embed** karena lisensinya tidak mengizinkan.
- **Tracking:** `tracking-tight` (−0,01em) untuk teks ≥ 20px. Selain itu netral. Tidak ada eyebrow UPPERCASE berspasi (permintaan klien tetap berlaku).
- Angka selalu `tabular-nums` dan rata kanan di tabel.

### 3.2 Warna
| Token | Peran | Aturan |
|---|---|---|
| `--bg` | abu hangat sangat muda (≈ `40 9% 95%`) | kartu putih di atasnya, mirip pola Apple `#F2F2F7` + kartu putih |
| `--surface` | putih / kartu | |
| `--text` | hampir hitam hangat, bukan `#000` | Apple: `#1d1d1f` |
| `--text-2` | abu sekunder, **≥ 4,5:1** | teks sekunder dibedakan lewat warna, bukan ukuran yang sangat kecil |
| `--primary` | espresso gelap (≈ `28 46% 22%`) | **hanya CTA utama**, maksimal 1–2 per layar |
| `--selected` | tint espresso 10–12% + teks 600 + indikator kiri atau garis | tab aktif, item terpilih, tanggal terpilih. **Tidak pernah** sama dengan CTA |
| `--accent` emas | aksen non-teks di mode terang | emas di atas terang hanya 2,5–2,8:1, jadi bukan untuk teks |
| status | tint latar + teks tua | hijau/kuning cerah sebagai teks gagal kontras (Apple `#34C759` 2,2:1) |
| dark mode | keluarga coklat yang sama, kedalaman lewat surface yang lebih terang | **dilarang** `gray-800` atau biru-navy bawaan Tailwind |

### 3.3 Jarak, bentuk, kedalaman
| Token | Nilai |
|---|---|
| Spasi | 4 · 8 · 12 · 16 · 24 · 32 · 48 (di dalam grup 8–12, antar-section ≥ 32) |
| Radius | `--cv-radius-control` **10** (tombol, input, select, tablist) · `--cv-radius-inner` **6** (tab di dalam tablist = 10 − padding 4) · `--cv-radius-card` **12** · `--cv-radius-overlay` **16** (dialog, sheet, popover). **Tidak ada kapsul** untuk tombol (revisi pengguna 13 Des). Yang tetap bulat hanya tombol ikon bulat dan badge kecil |
| Border | kartu hairline 1px semi-transparan · input ≥ 3:1 (WCAG 1.4.11) |
| Shadow (**harus terlihat**, revisi pengguna 13 Des) | `--cv-shadow-0` kartu diam · `-1` hover kartu (naik 2px) · `-2` hero dan overlay · `-inset` input, tablist, progress (kesan "cekung") · `-cta` tombol fokus emas. Bayangan berwarna espresso, bukan hitam. Mode gelap: bayangan pekat + tepi atas terang 1px |
| Cincin fokus | aturan `:focus-visible` terakhir dengan `!important`, karena ring Tailwind juga `box-shadow` dan akan tertimpa shadow dekoratif |
| Gradien | (a) **satu hero ringkasan** per layar (`--cv-hero`, espresso, `in oklch`); (b) login; (c) **kartu job dan pita kartu Album** (dari palet, lihat 3.5). Garis emas 3px hanya pada **satu** KPI yang disorot (`data-highlight`) dan tier "Populer"; garis emas di semua kartu job sudah dihapus. Dilarang gradient text dan gradien di tabel atau form |
| Glass | header sticky, bar bawah HP, popover (`prefers-reduced-transparency` → solid); **dan panel/chip di atas thumbnail kartu Today** dengan lapisan palet pekat ≥ 62% supaya kontras tetap ≥ 4,5:1. Tidak di kartu biasa, tidak glass di atas glass |
| Motion | 150–320ms, `cubic-bezier(0.4,0,0.6,1)`, hanya `opacity` dan `transform`, hormati `prefers-reduced-motion` |

### 3.4 Ukuran dan densitas
- Target sentuh ≥ 44px di HP dan tablet (`pointer: coarse`). Di desktop boleh 32–36px.
- Baris tabel: 40px default, 48px bila ada avatar, 32px untuk opsi "Padat".
- Sidebar 14,5–16rem. Lebar konten dipakai penuh sampai sekitar 1760px, dengan teks baca maksimal sekitar 740px.
- Tabel: 5–7 kolom default, dan satu kolom berwarna (status) saja.

### 3.5 Warna identitas: palet job dan client (keputusan D5, D6)
- **Satu client = satu warna di semua menu.** Palet diambil dari thumbnail job (warna jenuh yang paling sering, `extractPalette`). Tanpa thumbnail, hue diturunkan dari nama client (`clientPalette`, deterministik).
- `paletteStyle()` memberi `--p-h/--p-s` dan `--p-deep/vivid/soft/on/shadow` dengan lightness terkunci, jadi kontras teks selalu ≥ 4,5:1 berapa pun warnanya.
- **Kartu job:** job aktif → kartu **Today** (thumbnail penuh, panel kaca, daftar utama). Selesai, arsip, dan kalender → kartu **Wallet** (strip bergradasi, daftar sekunder).
- **Kartu entitas lain → Album (opsi A):** brand/client, campaign, pembayaran per job, pengingat, paket. Pita palet di atas (inisial, thumbnail, atau kosong untuk paket) + badan bernuansa palet. Pasang dengan `<Card {...albumProps(nama)}>`.
- **Tetap kartu standar:** kartu alat dan form (estimator, Assistant, tarif), metrik/KPI, kalender, pengaturan. Warna identitas di sana hanya mengganggu.
- Paket memakai `tierPalettes` (keluarga espresso–emas), bukan warna client.

---

## 4. Komposisi dan penempatan

Aturan L1–L6 berasal dari standar proyek `ui_ux_simplification_mobile_standard_2026_12_10.md`. Aturan lainnya tambahan dari riset ini.

1. **L1 Tanpa kolom kosong ke bawah.** Aksi sekunder (Export, ⋯) ditaruh di **baris judul** bersama badge. Deskripsi diberi baris sendiri selebar penuh.
2. **L2 Item sejenis sama lebar,** dalam grid atau list, tidak ragged.
3. **L3 Tidak ada pita header yang hanya terisi satu sisi.** Notifikasi, pengingat, bantuan, AI, dan akun ada di **kanan atas header**. Identitas produk cukup tampil sekali.
4. **L4 Daftar → detail.** Daftar berisi baris atau kartu quick-view yang **bisa diketuk utuh**, dengan 3–5 data kunci. Tidak memakai tombol "Buka detail".
5. **L5 Menu utama ≤ 5,** dipin, dan sama dengan bar bawah di HP. Menu lainnya diciutkan.
6. **L6 Satu fungsi = satu kontrol, satu informasi = satu tempat.**
7. **Satu hero yang bisa ditindaklanjuti per layar:** status + angka + 1 CTA. Tanpa slogan. Disclaimer demo maksimal 1 baris kecil.
8. **KPI ≤ 4 per baris,** dengan satu angka utama. Sisanya diringkas jadi satu baris "ikon + angka".
9. **Kelompokkan dengan jarak, bukan kotak.** Kartu hanya untuk objek yang bisa diketuk atau dipisahkan. Kartu maksimal satu tingkat, tidak ada kartu di dalam kartu.
10. **Aksi pemelihara** (Export HTML, Reset, pengaturan demo) masuk menu ⋯ atau Pengaturan demo, bukan jadi tombol utama.
11. **Per persona.** HQ = *monitor-first*: tugas hari ini, progres, chart, lalu form. Creator = *personal*: sapaan nama, avatar, uang, kolaborasi, ≤ 5 menu, tab bawah. Komponen yang sama, layout dan copy berbeda (`audience`).
12. **Redam chrome, tajamkan data.** Sidebar, border, dan header dibuat kontras rendah. Angka dan aksi utama yang paling tajam. Uji dengan menyipitkan mata: hanya aksi utama dan data kunci yang boleh menonjol.

---

## 5. Komponen (ringkas)

- **Tombol, gaya Apple penuh (keputusan D3, 13 Des):**
  - **Bentuk** (revisi pengguna 13 Des): radius 10px yang mengikuti kartu 12px, bukan kapsul. Elemen di dalam wadah = radius wadah − padding (tab 6px). Ikon bulat tetap bulat.
  - **Empat tingkat menonjol** (Apple *prominence*), dipetakan ke varian shadcn:
    | Gaya Apple | Tampilan Cineva | Pakai untuk |
    |---|---|---|
    | Filled | latar espresso, teks putih | **satu** aksi utama per area |
    | Tinted | latar espresso 12–20%, teks espresso | aksi kedua yang penting |
    | Gray | latar `fill` abu transparan, teks biasa | aksi biasa (Batal, Filter) |
    | Plain | teks saja, hover tint | aksi tersier, tautan |
    | Destructive | teks merah (plain), atau latar merah hanya di konfirmasi final | hapus |
  - **Ukuran:** desktop 28px (biasa) / 32px (aksi utama halaman), sentuh 44px. Padding horizontal 12–16px. **Prioritas dibedakan lewat gaya, bukan ukuran.** Maksimal 1–2 Filled per layar.
  - **Label:** kata kerja + benda ("Simpan campaign"), bukan "OK/Ya". Tombol "Batal" tidak dijadikan default. Elipsis "…" bila tombol membuka input lanjutan.
- **Terpilih ≠ CTA:** gunakan token `--selected` (bagian 3.2).
- **Form:** satu kolom di HP. Label di atas field. Error ditaruh dekat field dan menyebutkan cara memperbaikinya. Input 16px di HP. Tipe keyboard harus sesuai isian.
- **Konfirmasi:** untuk aksi yang bisa dibatalkan, sediakan **undo** (toast), bukan dialog. Alert hanya untuk aksi yang destruktif dan final.
- **Sheet dan dialog:** satu per satu, tanpa tumpukan.
- **Empty state:** satu kalimat + satu aksi. Pencarian dan filter disembunyikan saat 0 item.
- **Memuat:** skeleton dengan bentuk yang sama dengan isi aslinya. Tidak ada animasi saat tabel dimuat.
- **Ikon:** satu gaya garis dengan ketebalan setara teks. Versi terisi hanya untuk keadaan terpilih. Tidak memakai emoji sebagai ikon.
- **Copy:** bahasa Indonesia saja, pendek, tanpa "Ups!" dan tanpa "kami". Tanggal ditulis "12 Des 2026". Angka uang ditulis utuh.
- **Personalitas yang diizinkan:** sapaan sesuai jam ("Selamat pagi/siang/sore/malam", `CreatorGreeting`), avatar/inisial, satu hero bergradasi, dan **warna identitas client/job** (3.5). Cukup itu; jangan tambah dekorasi lain.
- **Kartu yang bisa diketuk utuh:** satu tombol overlay `.cv-job-open` (nama aksesibel "Buka detail" lewat `sr-only`) menutupi kartu, jadi klik dan keyboard sama-sama jalan tanpa tombol terlihat.

---

## 6. Terasa Apple vs bukan

**Terasa Apple:** latar abu muda + kartu putih tanpa border tebal; satu aksen yang dipakai hemat; hierarki lewat bobot dan warna; pemisah hairline yang di-inset sejajar teks; radius konsentris; kontrol melayang dengan blur hanya di lapisan navigasi; sedikit modal dan memakai undo; copy pendek; animasi singkat yang tidak menghalangi.

**Bukan Apple, dan sering muncul di desain Claude:** banyak tombol berwarna sejajar; border abu tebal + shadow besar + gradien di setiap kartu; ukuran tombol dipakai untuk menandai prioritas; teks status hijau/kuning cerah; teks di bawah 12px atau berbobot 300; ikon campuran; konfirmasi untuk tiap aksi; glass di kartu biasa (kecuali di atas thumbnail dengan lapisan pekat); kapsul di dalam kartu bersudut; kartu yang sama sekali datar tanpa shadow; eyebrow caps; tagline marketing di dalam aplikasi.

---

## 7. Checklist sebelum menyerahkan (semua harus "ya")

- [ ] Screenshot 1440, 1024, dan 375, masing-masing terang dan gelap, sudah **dilihat sendiri**. Tidak ada angka patah, label terpotong, atau overflow.
- [ ] `dead-column.js` = 0 pelanggaran. Tidak ada kolom kosong ke bawah, dan kanan atas header tidak kosong.
- [ ] Hanya 1 CTA terisi per area. Gaya terpilih berbeda dari CTA.
- [ ] ≤ 4 ukuran font. Body 14 di desktop, 17 di layar sentuh, input HP ≥ 16. Font sistem. Radius konsentris 6/10/12/16, tanpa kapsul. Shadow terlihat (diam, hover, inset) di terang dan gelap. Cincin fokus keyboard terlihat.
- [ ] Semua nilai berasal dari token. Tidak ada override selector baru di `main …`.
- [ ] Tidak ada fungsi atau informasi yang dobel. Menu utama ≤ 5. KPI ≤ 4 per baris.
- [ ] Ada kedalaman (hero, shadow 0/1/2, radius berjenjang). Glass dan gradien hanya di tempat yang diizinkan 3.3.
- [ ] Kartu entitas memakai Album, kartu job memakai Today/Wallet; kartu alat/form tetap standar. Tidak ada kartu entitas yang polos.
- [ ] E2E kartu job (`3.Knowledge/scripts/cineva_job_cards_2026_12_13/e2e.mjs`) dan E2E lama (`dual_product_2026_10_18`) lulus.
- [ ] Mode gelap tetap satu keluarga coklat.
- [ ] Kontras teks ≥ 4,5:1 dan border input ≥ 3:1 sudah dihitung, bukan ditebak.
- [ ] Semua state ada: kosong, memuat, galat, terpilih, fokus.
- [ ] Permintaan eksplisit klien (urutan monitor-first, tanpa eyebrow caps) masih ada. Cek dengan grep. Font klien sengaja diganti (D2).
- [ ] Revisi ini mencatat apa yang **dihapus**, bukan hanya yang ditambah.

---

## 8. Keputusan (dijawab pengguna 13 Des 2026)

| # | Pertanyaan | Keputusan |
|---|---|---|
| D1 | Ukuran teks isi | "Ikuti md": skala HIG **"Mac+"** di desktop (Body 14) dan skala **iPad** di layar sentuh (Body 17). Lihat 3.1 |
| D2 | Font | **Font sistem ala Apple.** Ini sengaja menggantikan Bricolage/Instrument pilihan klien, atas keputusan pemilik produk |
| D3 | Bentuk tombol | **Gaya Apple penuh**, direvisi 13 Des: radius 10 mengikuti kartu (bukan kapsul) + empat tingkat Filled/Tinted/Gray/Plain. Lihat bagian 5 |
| D6 | Kartu menu lain yang polos | **Opsi A "Album"** (13 Des malam): "kalau memang tak punya style berikan bentuk seperti opsi A, agar tidak terlalu plain". Lihat 3.5 |
| D7 | Bentuk & kedalaman | Revisi 13 Des malam: "maintain border ikut border luar" → radius konsentris 10/6 dalam kartu 12; "aku tak melihat shadow sama sekali" → shadow terlihat + inset |
| D5 | Kartu job | **Thumbnail = palet** (13 Des). Gabungan **Today** (daftar utama, job aktif) dan **Wallet** (daftar sekunder, selesai/arsip/kalender). Menurut pengguna, keduanya berbeda makna psikologis tapi sama-sama bagus. Thumbnail diunggah (WebP ≤480px). Tanpa gambar, palet diambil dari nama client. Prototipe arah ada di `kartu-job-arah/index.html` |
| D4 | Skill reviewer | **Dipasang** versi plugin di `.claude/skills/apple-design` (v1.2.2, MIT, ditinjau dan tanpa skrip). Berkas berbahasa Portugis (`pt-br-copy.md`, `exemplo.html.md`) sengaja tidak disalin |

**Aturan memakai skill `apple-design` di Cineva:**
- Dipakai sebagai **reviewer** pada langkah 5 (Lihat), dalam mode Review.
- Aksen Apple (biru) **diganti espresso Cineva**. Hitung ulang kontras dengan rumus di `references/web-build.md`.
- Konvensi iOS/macOS (menu bar, dsb.) tidak dipaksakan ke web. Yang diambil prinsip dan fondasinya.
- Copy tetap bahasa Indonesia mengikuti bagian 5.
- Bila skill dan panduan ini bertentangan, **panduan ini menang** untuk hal identitas (warna, bahasa), dan **skill menang** untuk aksesibilitas.

---

## 9. Sumber (semua di folder ini)

| Berkas | Isi |
|---|---|
| `00-pola-revisi-pengguna.md` | koreksi asli pengguna R1–R8 |
| `01-apple-hig.md` | Apple HIG resmi: skala teks, warna sistem + kontrasnya, aturan komponen, 8 prinsip baru (Juni 2026) |
| `02-apple-web.md` | ukuran apple.com hasil computed style: nav 44px, tombol, tracking, motion, breakpoint |
| `03-github-skills.md` | skill GitHub (dickwu, huashu, design-dna, awesome-design-md) dan proses kerja anti-revisi |
| `04-app-design.md` | desain aplikasi: tinggi baris tabel, sidebar, pola layar, "tenang & premium" |
| `05-audit-app.md` | audit app React: 3 Blocker, 12 Major, pola P1–P8, urutan perbaikan |
| `06-audit-demo.md` | audit demo: selera klien dari CSS buatannya sendiri, 10 aturan |
| `screenshots/` | 38 screenshot audit |
| `kartu-job-arah/index.html` | prototipe tiga arah kartu job (A Album, B Today, C Wallet) dengan ekstraksi palet langsung |
| `CATATAN-UPDATE-STANDAR.md` | log perubahan kode per tahap dan yang belum dikerjakan |
| `.claude/skills/cineva-design/` | katalog masalah → perbaikan D1–D24, token, detektor, checklist |

Dokumen lama yang tetap berlaku (bagian visualnya kalah oleh panduan ini): `Y:/Project/cineva/KNOWLEDGE-UI-UX-PSIKOLOGI.md` (di luar repo) (teori dan psikologi), `Y:/Project/cineva/STANDAR-MOBILE-RESPONSIVE.md` (di luar repo) (WCAG dan mobile), dan `3.Knowledge/architecture/` (L1–L6, K1–K24, arah visual 13 Des).

---

## 10. Yang sudah tidak berlaku (diganti 13 Des)

| Lama | Ada di | Sekarang |
|---|---|---|
| Tombol kapsul (pill) | panduan versi pagi, `02-apple-web.md`, `04-app-design.md` | radius konsentris 10, tab 6 |
| Radius 2/4/6 + pill; usulan kontrol 8 | `05-audit-app.md`, `cineva_visual_direction_…_2026_12_13.md`, K28 | 6/10/12/16 terpasang |
| "Elevation 0: kartu tanpa shadow", "Flat crisp cards" | panduan versi pagi, arah visual, `cineva_client_feedback_2026_12_07.md` | shadow-0 terlihat di semua kartu |
| Gradien hanya hero + garis aksen 2–3px | arah visual, panduan versi pagi | hero + kartu job + pita Album; garis emas hanya di satu KPI sorotan dan tier Populer |
| Glass hanya di navigasi | arah visual, panduan versi pagi, 3C V6 | + panel di atas thumbnail Today |
| Font Bricolage/Instrument | `06-audit-demo.md`, CSS redesign klien | font sistem (D2) |
| Teks minimal 12px (`text-xs`) | K-audit mobile, `05-audit-app.md` | `text-xs` = 13px desktop / 14px sentuh |
| Kartu non-job "tanpa warna" | standar 3C versi awal | kartu entitas = Album |
| Default jadwal job `2026-10-19` | `JobEditor.tsx` lama | `defaultScheduledAt()` dari `referenceClock` |

---

## 11. Hierarki standar (berlaku 13 Des 2026)

Urutan dari yang paling dasar. Lapisan di bawah hanya boleh **menambah atau mengganti tampilan**, tidak menghapus aturan aksesibilitas, data, atau arsitektur lapisan di atasnya.

| # | Lapisan | Lokasi | Mengatur |
|---|---|---|---|
| 1 | Standar HOTS bersama | `3.Knowledge/standard/hots-design-standards/SKILL.md` (salinan dari `D:/Standard`; kanonik `D:/Kantor/3.Knowledge`, read-only) | psikologi, alur, arsitektur paket, state, motion, gerbang penerimaan UI01–UI13 |
| 2 | Standar Cineva | `3.Knowledge/architecture/ui_ux_simplification_mobile_standard_2026_12_10.md` (L1–L6, **3C**) | aturan mengikat proyek Cineva |
| 3 | Panduan ini | `3.Knowledge/riset-desain/PANDUAN-DESAIN.md` | **nilai** visual yang berlaku |
| 4 | Skill penerapan | `.claude/skills/cineva-design` | masalah → perbaikan D1–D24, detektor, checklist |
| 5 | Reviewer | `.claude/skills/apple-design` (mode Review) | kritik gaya Apple; aksesibilitas skill ini menang, identitas tidak |
| — | Bukti | `riset-desain/00–06`, `architecture/*` lama, laporan | alasan keputusan; tidak mengikat bila bertentangan |

**Diambil dari standar HOTS (tetap berlaku di Cineva):** satu aksi utama per area, aksi utama form/dialog di kanan bawah (C12); `aria-current` pada navigasi aktif, nama aksesibel kontrol ikon, undo untuk aksi rutin, konfirmasi bernama untuk aksi berisiko (C13); skeleton sesuai geometri dan state kosong/galat/terlarang terpisah (S12); `prefers-reduced-motion` dan tanpa loop dekoratif (S16); package-first, tanpa edit paket bersama (S9/S14); WCAG 2.2: 4,5:1 teks, 3:1 batas UI; uji 5 detik sebelum halaman baru dinyatakan selesai; audit lebar 320/375/390/768/1024/1280/1440 (subset UI06–UI09).

**Diganti oleh profil vendor Cineva (hanya lewat adapter `cineva-vendor.css`):**

| HOTS | Cineva | Alasan |
|---|---|---|
| Skala tipe 12/16/20/24/32/40 (C12) | 13/14/16/17/22/28/32 desktop, skala iPad di sentuh | keputusan D1 (HIG "Mac+"), padat data |
| Bahasa UI Inggris (11 Des) | bahasa Indonesia | pengguna Cineva; keputusan proyek |
| Blur hanya saat transisi ≤ 8px (C8–C11) | glass statis di header/bar bawah/popover dan di atas thumbnail kartu Today (lapisan pekat ≥ 62%) | keputusan D5, dengan fallback `prefers-reduced-transparency` |
| `--hots-shadow-1…4`, `--hots-*` | `--cv-shadow-0/1/2/inset/cta`, `--cv-*` | token vendor, tidak mengubah default HOTS |
| Kartu: keluarga `ServiceCard/InfoCard/DataCard` | kartu job Today/Wallet, kartu entitas Album | identitas per client (D5, D6) |
