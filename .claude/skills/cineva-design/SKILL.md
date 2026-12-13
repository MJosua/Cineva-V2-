---
name: cineva-design
description: Standar desain Cineva (Apple × Cineva, standar §3C). Pakai SEBELUM membuat, mengubah, atau me-review layar/komponen Cineva (HQ, Creator, Ops) — berisi masalah yang sudah ditemukan, cara memperbaikinya yang terbukti, token, proses, dan detektor. Juga dipakai saat pengguna bilang desain "polos", "tanpa jiwa", "terlalu ramai", atau minta review visual.
---

# Cineva Design — masalah yang ditemukan → cara memperbaiki

Skill ini lahir dari audit 2026-12-13 (skor 2,4/5 → "polos dan tanpa jiwa"). Tujuannya: desain Cineva
jadi **satu bahasa**, dan revisi berulang dari pengguna berhenti. Baca juga:

- Panduan induk: `3.Knowledge/riset-desain/PANDUAN-DESAIN.md` (alasan + angka Apple HIG)
- Standar wajib: `3.Knowledge/architecture/ui_ux_simplification_mobile_standard_2026_12_10.md` §3C (V1–V10), F1–F6, L1–L6
- Reviewer gaya Apple: skill `.claude/skills/apple-design`
- Pola revisi pengguna R1–R8: `3.Knowledge/riset-desain/00-pola-revisi-pengguna.md`

## Hierarki (dari dasar)

1. Standar HOTS bersama `3.Knowledge/standard/hots-design-standards` (salinan `D:/Standard`) (alur, aksesibilitas, state, motion, UI01–UI13).
2. Standar Cineva §3C → 3. `PANDUAN-DESAIN.md` (nilai yang berlaku, bagian 10 = yang usang, bagian 11 = tabel adopsi/penggantian HOTS) → 4. skill ini → 5. `apple-design` sebagai reviewer.
Lapisan bawah hanya mengganti **tampilan** lewat adapter; aturan aksesibilitas dan arsitektur dari lapisan atas tetap berlaku. Berkas riset dan dokumen lama = bukti, bukan aturan.

## Aturan batas (tidak bisa ditawar)

1. Semua tampilan Cineva lewat **adapter vendor** `1.Frontend/HOTS/src/features/cineva-shared/cineva-vendor.css`
   (scope `html[data-hots-vendor="cineva"]`) dan komponen `cineva-*` / `creator-space`.
   **Jangan** ubah `1.Frontend/packages/*`, `src/components/ui/*`, `AppLayout.tsx`. HOTS di `D:/Kantor` read-only.
2. **Token dulu** (V1). Nilai baru = token `--cv-*` di blok `:root` adapter. Jangan tulis hex/px lepas di komponen.
3. **Kurangi sebelum menambah** (V10). Setiap tambahan harus menggantikan sesuatu.

## Katalog masalah → perbaikan yang terbukti

| # | Gejala yang terlihat | Akar masalah | Perbaikan (sudah dipakai) |
|---|---|---|---|
| D1 | Teks kecil-kecil, terasa "admin" (57% teks 12px) | `text-xs` dipakai untuk isi | Kelas `text-*` dipetakan ke token `--cv-text-*` (Mac+ 13/14/16/17/22/28/32; sentuh/<1100px skala iPad 14/16/17/20). Aturannya dibangkitkan `scripts/gen-type-scale.py` |
| D2 | Font generik, tidak premium | `ui-sans-serif` bawaan | Font sistem `--cv-font` (SF di Apple, Segoe UI Variable di Windows); judul `--cv-font-display` + `letter-spacing:-0.01em` |
| D3 | Label EYEBROW KAPITAL berspasi di mana-mana | `uppercase tracking-wider` | Adapter mematikan `.uppercase` (klien menghapusnya di CSS redesign mereka). Jangan tambah eyebrow kapital baru |
| D4 | Tombol kotak 4px kaku, lalu kapsul di dalam kartu 12px terlihat tidak konsisten (revisi pengguna) | Radius tombol tidak mengikuti wadah | **Radius konsentris**: kontrol `--cv-radius-control` 10px (dekat dengan kartu 12px), tab di dalam tablist `--cv-radius-inner` = 10 − padding 4 = 6px. Ikon bulat (`rounded-full`) tetap bulat. Tab dikecualikan dari aturan tombol (`:not([role=tab])`) karena spesifisitas |
| D5 | Tombol "outline" bergaris = ramai | Varian outline | Jadi tombol **Gray** Apple: isian `--cv-fill`, tanpa border (selektor `.border-input`) |
| D6 | Terpilih terlihat sama dengan CTA | Keduanya isi warna | Terpilih = aksen krem + ring inset (`aria-pressed/selected/current`); CTA = emas `cineva-focus`, **satu per layar** (F1) |
| D7 | Shadow "tidak terlihat sama sekali" (revisi pengguna) | Kartu `box-shadow:none` saat diam, hover hanya 6% | Empat tingkat **yang terlihat**: `--cv-shadow-0` kartu diam, `-1` hover (+naik 2px), `-2` hero/overlay, `--cv-shadow-inset` untuk input, segmented, dan track progres (terasa masuk). Tab aktif naik dari wadah yang masuk. CTA emas punya `--cv-shadow-cta` dengan kilau tepi atas. Mode gelap: bayangan lebih pekat + tepi atas terang (inset 1px) |
| D8 | Dark mode kartu biru navy (B1) | ui-kit `bg-white dark:bg-gray-800`, `tailwind-merge` **membuang** `bg-card` | Adapter: `.rounded-lg.border:is(.bg-card,.bg-white){background:hsl(var(--card))}`. Pelajaran: periksa **class hasil render**, bukan class di sumber |
| D9 | Tidak ada pusat perhatian, "tanpa jiwa" | Semua kartu setara | **Satu hero** per layar: `[data-cineva-surface="next-step"]` bergradasi espresso `--cv-hero` (in oklch), teks terang, CTA emas |
| D10 | KPI "2 / 2 / 2 job" tidak bermakna | Menghitung item, bukan nilai | Uang ditampilkan Rupiah (`money(financials(...).unpaid)`), jumlah job pindah ke catatan; `tabular-nums` + `whitespace-nowrap` |
| D11 | Garis emas di semua kartu job | Aksen dipakai dekoratif | Garis aksen 3px hanya untuk **satu** KPI `data-highlight` (V6) |
| D12 | Kalimat disclaimer "data demo terpisah" | Catatan developer bocor ke UI | Hapus. Info teknis ke knowledge, bukan layar |
| D13 | Filter Semua/Berjalan/... terbungkus 2 baris di 1440 | `flex-wrap` tanpa `nowrap` di lg | `lg:flex-nowrap` + `lg:shrink-0` di Tabs |
| D14 | Dashboard Creator terasa seperti panel admin | Tidak ada sapaan | `CreatorGreeting` (sapaan sesuai jam WIB) di atas hero. Creator = ruang pribadi; HQ = ruang kerja (layout per persona, V9) |
| D15 | Header datar | Header solid | Glass hanya di `header.sticky`: `hsl(var(--background)/.8)` + `saturate(1.8) blur(20px)`, fallback `prefers-reduced-transparency` |
| D16 | Ekspor/aksi pemeliharaan makan kolom sendiri (R1) | Aksi ditaruh sebagai kolom | Aksi halaman di baris judul (`PageActions`); aksi jarang di menu ⋯ |
| D17 | Rp 14.000.000 keluar dari kartu di 390 | 3 KPI sebaris + `whitespace-nowrap` | Grid `grid-cols-2 sm:grid-cols-3`; KPI uang `col-span-2 sm:col-span-1` (baris penuh di HP) |
| D19 | Job sulit dibedakan dan tidak menarik | Semua kartu putih seragam | **Thumbnail = palet**: `jobPalette.ts` mengambil hue+saturasi paling jenuh dari thumbnail (canvas 32px, kuantisasi 4 bit) dan menyimpannya di `job.palette`. Tanpa gambar, `clientPalette(nama client)`. `paletteStyle()` mengisi `--p-deep/vivid/soft/on/shadow` dengan lightness terkunci |
| D20 | Arah kartu job belum jelas | — | `JobVisualCards.tsx`: **Today** = daftar utama (job aktif, thumbnail penuh 4:5, 5:4 di HP, panel `.cv-glass`). **Wallet** = daftar sekunder (selesai/arsip/kalender, gradasi deep→vivid, thumbnail 56px). Satu tombol overlay `.cv-job-open` bernama "Buka detail" membuat seluruh kartu bisa diklik dan menjaga tes E2E |
| D21 | Chip putih transparan hilang di foto terang (terlihat di prototipe) | Kaca tanpa lapisan warna | Kaca selalu `color-mix(var(--p-deep) ≥62%)` + blur, ditambah scrim atas di Today. Jangan pakai putih/18% di atas foto |
| D22 | Kartu di menu lain polos, tidak punya gaya | Hanya kartu job yang diberi identitas | **Opsi A Album** untuk kartu entitas: `<Card {...albumProps(nama, {palette, image, label, inset})}>`. CSS `[data-cineva-album]` di adapter menampilkan pita palet atau thumbnail plus badan bernuansa palet. Nadanya dihitung dari `--p-h/--p-s`, jadi mode gelap otomatis. `:not(#cv-album)` dipakai untuk spesifisitas. `inset` untuk `<article>` yang padding-nya ada di elemen itu sendiri. Paket memakai `tierPalettes` (espresso–emas) dan label kosong |
| D23 | Label pita mengulang judul (Basic di atas Basic) | Label default = nama | Pita tanpa label bila judul kartu sudah menyebut nama yang sama (L6) |
| D24 | Job baru tanpa tanggal masuk ke Oktober | Default form `2026-10-19` tertinggal saat seed pindah ke Desember | Satu sumber `referenceClock` + `defaultScheduledAt()` di `model.ts`. `creatorReferenceClock` menunjuk ke sana |
| D18 | Shadow dekoratif menghapus cincin fokus keyboard | Ring Tailwind = `box-shadow`; aturan inset lebih spesifik | Aturan `:focus-visible` di akhir dengan `!important` (satu-satunya yang diizinkan) |

## Token (sumber kebenaran: `:root` adapter)

```
Tipe   --cv-text-caption 13 · body 14 · callout 16 · title3 17 · title2 22 · title1 28 · large 32   (sentuh: 14/16/17/20/22/28/32)
Font   --cv-font, --cv-font-display
Bentuk --cv-radius-control 10 (tombol, input, segmented) · --cv-radius-inner 6 (tab) · card 12 · overlay 16   aturan: dalam = luar − padding
Shadow --cv-shadow-0 diam · -1 hover · -2 hero/overlay · -inset isian/segmented/track · -cta emas
Isi    --cv-fill / --cv-fill-hover (tombol Gray) · --cv-hairline
Hero   --cv-hero, --cv-hero-foreground, --cv-hero-muted
Fokus  --cineva-focus (emas CTA) · --cineva-focus-border
```

Peta kelas → peran: `text-xs` caption/catatan · `text-sm` isi · `text-lg` judul kartu · `text-xl/2xl` angka KPI · `text-2xl/3xl` judul hero.

## Proses (wajib untuk setiap layar)

1. **Brief**: persona (HQ kerja / Creator pribadi / Ops lapangan) + satu tugas utama layar.
2. **Kurangi**: daftar elemen yang ada, coret yang tidak melayani tugas utama.
3. **Hirarki**: tentukan 1 hero, 1 CTA emas, ≤4 KPI, 1 KPI disorot.
4. **Bangun** dengan token. Kalau butuh nilai baru → tambahkan token dulu.
5. **Lihat** (V10): screenshot 1440 / 1024 / 390, terang dan gelap. Jalankan detektor di bawah.
6. **Review** dengan skill `apple-design` (mode reviewer) lalu tutup temuan **ke token**, bukan tambalan lokal.
7. Catat temuan baru ke tabel katalog di skill ini (D17, D18, ...).

## Detektor (jalankan di konsol preview)

- Ukuran teks: `scripts/measure.js` → tidak boleh ada `12px` sebagai isi; ≥ 3 tingkat ukuran terlihat.
- Kolom mati / lebar tidak setara: `3.Knowledge/scripts/ui_layout_audit_2026_12_13/dead-column.js`.
- Overflow horizontal: `document.documentElement.scrollWidth > innerWidth` harus `false` di 390.
- Dark B1: background kartu harus `hsl(var(--card))` (≈ `rgb(35,30,26)`), bukan `rgb(31,41,55)`.
- E2E kartu job: `3.Knowledge/scripts/cineva_job_cards_2026_12_13/e2e.mjs` (cara jalan di header berkas). Wajib lulus setelah mengubah kartu job.
- Hitung CTA emas: `document.querySelectorAll('.cineva-focus').length` = 1 per layar.

Preview: `http://127.0.0.1:48174/hots/cineva-preview.html#/hq/dashboard` (launch config `cineva-preview`).

## Checklist serah (centang semua)

- [ ] Tidak ada nilai lepas; semua lewat token `--cv-*`
- [ ] Tidak ada teks isi 12px, tidak ada eyebrow kapital baru
- [ ] Satu hero, satu CTA emas, terpilih ≠ CTA
- [ ] Radius konsentris 10/6 di dalam kartu 12, overlay 16; outline → Gray
- [ ] Shadow terlihat: kartu diam, hover, inset untuk isian; fokus keyboard tetap tampak
- [ ] Uang dalam Rupiah, `tabular-nums`, tidak patah di 1024
- [ ] Dark mode hangat (tidak ada navy/gray-800)
- [ ] Screenshot 1440/1024/390 terang+gelap sudah dilihat
- [ ] Tidak menyentuh `packages/*`, `components/ui/*`, `AppLayout.tsx`
- [ ] Kartu entitas (brand, campaign, pembayaran, paket) memakai Album `albumProps()`; kartu alat/form tetap standar
- [ ] Kartu job: palet dari thumbnail/client, Today untuk aktif, Wallet untuk sekunder; kaca hanya di atas thumbnail dengan lapisan pekat
- [ ] Gerbang HOTS tetap lulus: satu aksi utama per area, `aria-current`, nama aksesibel ikon, state kosong/galat/memuat, reduced motion
- [ ] Uji 5 detik untuk layar baru: identitas layar, tujuan, langkah pertama
- [ ] Knowledge + katalog skill ini diperbarui; bila pelajaran berlaku umum, salin juga ke `3.Knowledge/standard/hots-design-standards/references/visual-craft-lessons.md` dan `D:/Standard`
