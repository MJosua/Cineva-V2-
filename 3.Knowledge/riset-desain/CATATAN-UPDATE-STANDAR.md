# Catatan Lanjutan: Update Standar Desain (13 Des 2026)

Status: riset, panduan, dan standar **selesai diperbarui**. Kode aplikasi **belum diubah**.

## Sudah selesai
- `PANDUAN-DESAIN.md`: panduan gabungan. Keputusan D1–D4 sudah dijawab (bagian 8).
  - **D1:** skala HIG "Mac+" (Body 14) di desktop, skala iPad (Body 17) di layar sentuh.
  - **D2:** font sistem ala Apple. Ini sengaja menggantikan Bricolage/Instrument pilihan klien.
  - **D3:** tombol gaya Apple penuh (kapsul, Filled/Tinted/Gray/Plain).
  - **D4:** skill `apple-design` v1.2.2 (MIT, ditinjau, tanpa skrip) dipasang di `.claude/skills/apple-design` (di root repo Cineva-V2-).
- Standar resmi `3.Knowledge/architecture/ui_ux_simplification_mobile_standard_2026_12_10.md` sekarang punya **bagian 3C (V1–V10)** dan 4 butir checklist baru.
- `AGENTS.md` menunjuk ke 3C, panduan ini, dan skill `apple-design`.
- Indeks Knowledge dibangun ulang (`npm.cmd run knowledge:index`). Bagian 3C sudah bisa ditemukan lewat `knowledge:search`.

## Langkah berikutnya (perubahan kode)
Urutannya mengikuti `05-audit-app.md` bagian 6:
1. **B1:** kartu mode gelap. Override di adapter, karena `packages/ui-kit/src/components/card.tsx:13` memakai `dark:bg-gray-800`. Paket bersama dicatat sebagai usulan upstream.
2. **V1–V2:** token (tipe, jarak, radius, elevation) dan font sistem di `cineva-vendor.css`. Setelah itu override selector dibuang satu per satu.
3. **V3–V4:** varian tombol kapsul (Filled/Tinted/Gray/Plain) dan varian "terpilih" untuk tab, chip, dan tanggal.
4. Teks isi ke skala D1. Rapikan menjadi maksimal 4 ukuran per layar.
5. Delete Test per layar: hero, deskripsi, identitas, catatan demo, bahasa.
6. Bar bawah HP, lalu alur daftar → detail campaign (K20).
7. Blocker demo dari `06-audit-demo.md`: angka uang patah di 1024px, kartu gelap abu kebiruan, logo tertutup dan tombol Keluar di varian Ops Today.

## Catatan
- Pakai skill `apple-design` dalam **mode Review**. Aksen biru Apple diganti espresso, dan copy tetap bahasa Indonesia.
- Berkas berbahasa Portugis dari skill (`pt-br-copy.md`, `exemplo.html.md`) sengaja tidak disalin. `SKILL.md` masih menyebutnya, dan ketiadaannya aman diabaikan.
