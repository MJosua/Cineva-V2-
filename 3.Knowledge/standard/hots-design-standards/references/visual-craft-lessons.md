# Pelajaran craft visual yang terbukti (13 Desember 2026)

Sumber: proyek Cineva (vendor di atas HOTS), 13 Des 2026. Riset Apple HIG/apple.com, audit app, dan revisi pengguna langsung. Setiap butir di bawah **sudah diterapkan dan diverifikasi** (screenshot terang/gelap 1440/1024/390 dan E2E). Bukti lengkap ada di `Y:/Project/cineva/Cineva-V2-/3.Knowledge/riset-desain/PANDUAN-DESAIN.md` dan skill `cineva-design`.

Status: **acuan untuk proyek HOTS mana pun**. Tidak mengubah token atau default HOTS. Proyek yang memakainya menerapkan lewat tema/adapter vendor sendiri. Bila bertentangan dengan keputusan pemilik di `SKILL.md` (C6–C13, S12, S16), keputusan pemilik menang. Di sini hanya ada nilai contoh.

## 1. Gejala "polos, tanpa jiwa" dan penyebabnya

Pengguna menilai desain yang lolos semua metrik tetap "too plain and soulless". Penyebab yang ditemukan:

1. Larangan efek dibaca terlalu luas, sehingga semua kartu datar tanpa shadow.
2. Semua kartu tampak sama. Tidak ada cara membedakan objek (client, job) sekilas.
3. Teks isi 12px dipakai di 57% layar, jadi semuanya terasa kecil dan setara.
4. Tidak ada satu titik fokus per layar (hero / satu CTA).

**Ketenangan ala Apple ≠ polos.** Yang ditahan adalah *jumlah* warna, ukuran, dan aksi, bukan kedalaman dan identitas.

## 2. Bentuk: radius konsentris

- **Masalah:** tombol kapsul (pill) di dalam kartu bersudut 12px dinilai pengguna "tidak konsisten".
- **Aturan:** radius dalam = radius wadah − jarak. Contoh nilai: kontrol 10, tab di dalam tablist berpadding 4 → 6, kartu 12, overlay 16.
- Tidak ada kapsul untuk tombol teks. Yang boleh bulat hanya tombol ikon bulat dan badge kecil.
- **Jebakan:** selektor tombol jangan menangkap `.rounded-full` (tombol ikon ikut berubah). Selektor tab harus lebih spesifik daripada selektor tombol (`:not([role="tab"])`).

## 3. Kedalaman: shadow yang terlihat

- **Masalah:** pengguna: "aku tak melihat shadow sama sekali, bahkan inverse shadow".
- **Aturan:** lima tingkat bernama, semua terlihat di layar biasa:
  - `0`: kartu diam.
  - `1`: hover, naik 2px.
  - `2`: hero dan overlay.
  - `inset`: input, tablist, track progres (kesan cekung).
  - `cta`: tombol fokus.
- Bayangan diberi warna hue latar, bukan hitam.
- **Mode gelap:** bayangan lebih pekat ditambah garis terang 1px di tepi atas (`inset 0 1px 0 hsl(… / .06)`). Tanpa itu, kartu tenggelam di latar gelap.
- **Jebakan:** ring fokus Tailwind adalah `box-shadow`, jadi shadow dekoratif menimpanya. Tambahkan aturan `:focus-visible` paling akhir dengan `!important` supaya fokus keyboard tetap terlihat (WCAG 2.4.7).

## 4. Identitas: warna dari thumbnail atau nama

Tujuannya agar orang tertarik dan bisa membedakan objek dengan cepat.

- **Ekstraksi:** canvas diperkecil ke 32px, kuantisasi 4-bit, lalu ambil warna **jenuh** yang paling sering (bukan rata-rata, karena rata-rata hasilnya abu).
- **Fallback:** hue deterministik dari nama (hash → hue). Satu nama selalu menghasilkan satu warna di semua menu.
- **Kontras terkunci:** simpan hanya hue + saturasi. Lightness setiap nada (deep/vivid/soft/on) ditetapkan tetap, jadi teks ≥ 4,5:1 berapa pun warnanya. Nada terang/gelap dihitung di CSS dari `--p-h`/`--p-s`, sehingga mode gelap tidak perlu JS.
- **Gambar unggahan:** hanya file gambar, maksimal 8MB, diperkecil ke 480px, WebP 0,8 dengan fallback JPEG.
- **Tiga bentuk kartu:**
  - *Today* (gaya App Store): thumbnail penuh dan panel kaca, untuk **daftar utama** (objek aktif).
  - *Wallet*: strip gradasi dua nada, untuk **daftar sekunder** (selesai/arsip/kalender).
  - *Album*: pita palet di atas dan badan bernuansa palet, untuk **kartu entitas** lain (client, campaign, pembayaran, paket).
- **Tetap kartu standar:** kartu alat, form, metrik, dan pengaturan. Warna identitas di sana hanya mengganggu.
- **Label pita** tidak boleh mengulang judul kartu.

## 5. Glass dengan syarat

- Boleh di lapisan navigasi (header sticky, bar bawah, popover), dengan fallback `prefers-reduced-transparency`.
- Di atas foto boleh **hanya dengan lapisan warna pekat ≥ 62%** (`color-mix(in oklch, deep 62–74%, transparent)` + `saturate(1.6) blur(18px)`). Tanpa lapisan itu, teks gagal kontras di foto terang.
- Tidak glass di atas glass, tidak di tabel/form.
- Catatan untuk HOTS: C8–C11 membatasi blur pada transisi. Glass statis adalah **pengecualian vendor** yang harus dicatat sebagai keputusan pemilik proyek itu.

## 6. Tipografi praktis

- **Ukur dulu.** Ambil semua node teks dan hitung distribusi ukurannya. Bila ukuran terkecil dipakai sebagai isi (contoh: 12px untuk 57% teks), naikkan kelas itu, jangan ubah komponen satu per satu.
- **Petakan kelas utilitas ke token** dari satu skrip generator, agar skala konsisten dan mudah diganti.
- **Layar sentuh** (`pointer: coarse` atau < 1100px) memakai skala lebih besar. Input di HP ≥ 16px (mencegah zoom iOS).
- **Angka uang:** `tabular-nums`, `white-space: nowrap`. Uji di lebar KPI tersempit: di 390, nominal 14 digit "Rp" bisa keluar kartu, jadi beri baris penuh.

## 7. Jebakan teknis yang berulang

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Kartu gelap navy/abu kebiruan | `tailwind-merge` membuang `bg-card`; kelas sebenarnya `bg-white dark:bg-gray-800` | selektor tema `:is(.bg-card, .bg-white)` |
| Aturan khusus kalah oleh aturan umum | spesifisitas (kartu umum > hero) | naikkan spesifisitas dengan `:not(#id-palsu)` daripada `!important` |
| Fokus keyboard hilang | shadow dekoratif menimpa ring | `:focus-visible` terakhir |
| Satu kartu bisa diklik utuh tapi tidak bisa lewat keyboard | `onClick` pada `div` | satu `<button>` overlay absolut dengan nama `sr-only`. E2E dan pembaca layar tetap bekerja |
| Data default "tertinggal" (tanggal lama) | konstanta tanggal tersebar | satu `referenceClock` dan fungsi turunan |

## 8. Proses yang mengurangi revisi

`BRIEF → (ARAH: 2–3 draf, pengguna memilih) → TOKEN → BANGUN → LIHAT → REVISI KE TOKEN`

1. Untuk fitur visual baru, buat **prototipe tiga arah** dalam satu halaman HTML dan biarkan pengguna memilih atau menggabungkan. Catat pilihannya dengan kata-kata pengguna sendiri.
2. **Lihat screenshot sendiri** (1440/1024/390, terang dan gelap) sebelum menyerahkan, dan tulis tiga hal terburuk. Lulus metrik hanya syarat minimum.
3. **Revisi dari pengguna mengubah token atau aturan**, lalu diterapkan ke semua layar, bukan hanya satu.
4. Satu dokumen menjadi **sumber nilai**. Riset lama diberi banner "bukti, bukan aturan" dan tabel "yang sudah tidak berlaku". Dokumen yang saling bertentangan adalah penyebab revisi berikutnya.
