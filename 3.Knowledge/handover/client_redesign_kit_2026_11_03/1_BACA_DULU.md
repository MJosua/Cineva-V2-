# Cineva — Paket Demo untuk Redesign

Versi 3 Nov 2026. Paket ini berisi demo lengkap aplikasi Cineva dengan **data dummy**, penjelasannya, dan cara mengubah tampilannya memakai Claude.

## Isi paket

| File | Isi |
| --- | --- |
| `cineva_demo.html` | Aplikasi Cineva lengkap dalam satu file (HQ + Creator Space), berisi data dummy |
| `1_BACA_DULU.md` | File ini: deskripsi singkat dan cara pakai |
| `2_PANDUAN_FITUR_DAN_ALUR.md` | Penjelasan lengkap alur campaign, fungsi tiap tombol, dan contoh kasus |
| `3_PANDUAN_REDESIGN_DENGAN_CLAUDE.md` | Cara meminta Claude mengubah desain dan tata letak tanpa menghapus fitur |
| `4_PROMPT_UNTUK_CLAUDE.txt` | Prompt siap tempel ke Claude |

## Apa itu Cineva

Cineva mencatat satu campaign KOL/creator dari awal sampai creator dibayar:

- **Cineva HQ** (sisi kantor): membuat campaign, kalender tahap, memilih dan menugaskan creator, review storyline/draft (QC), pengiriman produk, insight H+7, keuangan talent, penilaian kinerja.
- **Creator Space** (sisi member): mendaftar, mengisi alamat, setor storyline dan draft, lapor posting dan insight, mengajukan pembayaran.

## Cara membuka

1. Ekstrak zip, lalu buka `cineva_demo.html` dengan Chrome atau Edge (klik dua kali). Tidak perlu internet atau login.
2. Di menu kiri, bagian **BERALIH PRODUK**, pilih **Cineva HQ** atau **Creator Space**.
3. Buka **Campaign operations** (HQ) atau **Assignment campaign** (Creator).
4. Ganti akun contoh lewat pilihan **Workspace dummy** (hq-1, hq-2, creator-1, creator-2).

Semua perubahan yang Anda lakukan di demo tersimpan hanya di browser Anda (localStorage). Tidak ada data yang dikirim ke mana pun. Untuk kembali ke data awal, hapus data situs untuk file tersebut di pengaturan browser, atau buka di jendela Incognito.

## Tujuan paket ini

Anda bebas **mengatur ulang lokasi dan desain** (warna, huruf, jarak, urutan bagian, posisi menu) agar sesuai cara kerja tim Anda. Yang **tidak boleh**: menghapus fitur, tombol, kolom, atau langkah alur. Hasil redesign Anda akan kami pakai sebagai acuan untuk aplikasi sebenarnya.

Lanjut ke `3_PANDUAN_REDESIGN_DENGAN_CLAUDE.md`.

Prompt untuk membuka demo di browser Claude dan memilih bagian yang ingin diedit: `5_PROMPT_BUKA_BROWSER_DAN_PILIH.txt`.
