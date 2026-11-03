# Panduan Redesign Cineva dengan Claude

## Hal penting tentang file demo

`cineva_demo.html` adalah aplikasi yang sudah **di-build (dikompres)**, ukurannya sekitar 1,4 MB dalam satu file. Kodenya tidak dimaksudkan untuk diedit baris per baris. Cara paling aman dan paling mudah adalah **menambahkan lapisan CSS kustom** tepat sebelum `</head>`. Lapisan ini menimpa warna, huruf, jarak, dan tata letak tanpa menyentuh logika aplikasi, sehingga semua fitur tetap jalan.

```html
<style id="cineva-redesign">
  /* semua perubahan desain ditulis di sini */
</style>
</head>
```

## Rekomendasi alat

- **Claude Code** (desktop app tab Code, atau CLI): paling cocok. Claude bisa membaca file, menambah blok `<style id="cineva-redesign">`, dan Anda tinggal refresh browser untuk melihat hasilnya.
- **Claude.ai chat**: file 1,4 MB terlalu besar untuk ditempel utuh. Kirim **screenshot** layar yang ingin diubah plus prompt dari `4_PROMPT_UNTUK_CLAUDE.txt`, minta Claude menulis isi blok CSS saja, lalu tempel sendiri ke file sebelum `</head>` (buka dengan Notepad / VS Code).

## Yang boleh diubah

| Area | Contoh |
| --- | --- |
| Warna tema | Ubah variabel `:root` (format HSL tanpa `hsl()`), misalnya `--primary: 30 45% 35%;` |
| Warna khas Cineva | `--cineva-gold`, `--cineva-gold-hover`, latar `.cineva-studio .studio-hero` |
| Huruf | `font-family`, ukuran, ketebalan |
| Jarak dan sudut | `padding`, `gap`, `--radius` |
| Tata letak | Urutan bagian (`order`, `display:grid`/`flex`), lebar sidebar, posisi kartu, kolom tabel yang lebih lebar |
| Tampilan mobile | `@media (max-width: 768px) { ... }` |

Variabel tema yang tersedia: `--background --foreground --card --primary --primary-foreground --secondary --muted --muted-foreground --accent --border --input --ring --radius --destructive --sidebar-background --sidebar-foreground --sidebar-primary --sidebar-accent --sidebar-border --button-primary --text-link --cineva-gold --cineva-gold-hover`.

## Yang tidak boleh

- Menyembunyikan tombol, menu, kolom, tab, atau form (`display:none`, `visibility:hidden`, `opacity:0`, dipindah keluar layar).
- Mengubah atau menghapus JavaScript di dalam file.
- Mengganti teks label sampai artinya berubah (kalau ingin istilah lain, catat sebagai usulan di catatan, jangan diubah di file).
- Menghapus data dummy.

## Cara kerja yang disarankan

1. Buat salinan: `cineva_demo_redesign.html`. File asli tetap disimpan sebagai pembanding.
2. Buka salinan di browser, buka Claude, tempel prompt dari `4_PROMPT_UNTUK_CLAUDE.txt`.
3. Jelaskan kebutuhan per layar, misalnya: "Di Campaign operations, kalender tahap pindahkan ke atas daftar talent, warna utama coklat tua, huruf lebih besar untuk dipakai di tablet."
4. Refresh browser, cek hasilnya. Ulangi per layar.
5. Setelah selesai, jalankan **checklist fitur** di bawah, di HQ dan Creator Space.
6. Kirim balik: `cineva_demo_redesign.html`, screenshot sebelum/sesudah, dan catatan usulan (misalnya perubahan istilah atau ide fitur baru).

## Checklist fitur (harus tetap ada dan bisa diklik)

**Umum**: menu kiri, BERALIH PRODUK (Cineva HQ / Creator Space), pilihan Workspace dummy.

**Cineva HQ**: daftar campaign · buat/edit campaign · kalender tahap (Gantt) · pendaftaran creator · talent assignment & batch · SOW/deliverable · alur kerja creator · pilihan produk & pemenuhan (alamat, pengiriman) · review storyline dan draft (QC) · posting & insight H+7 · keuangan talent / payout · budget estimator · penilaian kinerja.

**Creator Space**: daftar assignment campaign · pendaftaran · isi alamat · setor storyline · setor draft (link) · lapor posting · lapor insight · ajukan pembayaran · status/riwayat.

Detail tiap tombol ada di `2_PANDUAN_FITUR_DAN_ALUR.md` bagian 5.
