# D:/Standard: standar desain dan skill

> **Salinan di repo Cineva:** `3.Knowledge/standard/` (dimasukkan 13 Des 2026). Skill `cineva-design` dan `apple-design` tidak diduplikasi di sana; di repo keduanya ada di `.claude/skills/`. Bila `D:/Standard` berubah, salin ulang ke repo; bila skill repo berubah, salin ulang ke `D:/Standard`.

Diperbarui 13 Desember 2026. Folder ini berisi standar dan skill desain yang dipakai lintas proyek HOTS. Sumber kanonik HOTS tetap `D:/Kantor/3.Knowledge` (read-only dari proyek lain).

## Isi

| Folder | Jenis | Pakai untuk |
|---|---|---|
| `hots-design-standards/` | standar dasar HOTS | psikologi, alur, arsitektur paket, state, motion, gerbang penerimaan UI01–UI13. `references/visual-craft-lessons.md` berisi pelajaran craft visual yang terbukti; `references/vendor-cineva.md` adalah contoh profil vendor |
| `cineva-design/` (di repo: `.claude/skills/cineva-design`) | skill penerapan vendor Cineva | katalog masalah → perbaikan D1–D24, token `--cv-*`, detektor, checklist. Sumber kerja: `Y:/Project/cineva/Cineva-V2-/.claude/skills/cineva-design` |
| `apple-design/` (di repo: `.claude/skills/apple-design`) | skill reviewer pihak ketiga (MIT, lihat `LICENSE`/`NOTICE.md`) | review gaya Apple HIG. Aksen biru diganti warna brand proyek; copy mengikuti bahasa proyek |
| `_archive/` | versi lama | `hots-design-standards_SKILL_2026_12_11.md` sebelum penambahan 13 Des |

## Hierarki (dari dasar ke paling spesifik)

1. **Standar HOTS** (`hots-design-standards`) dan keputusan pemilik di dalamnya (C6–C13, S9–S19).
2. **Standar proyek/vendor** (misalnya Cineva §3C di repo proyek).
3. **Panduan nilai proyek** (misalnya `PANDUAN-DESAIN.md` Cineva): satu sumber nilai visual yang berlaku.
4. **Skill penerapan proyek** (`cineva-design`): cara menerapkan, detektor, checklist.
5. **Reviewer** (`apple-design`), dalam mode Review.

Aturan antar-lapisan:
- Lapisan bawah hanya boleh **mengganti tampilan** (warna, tipe, radius, shadow, bentuk kartu) lewat tema/adapter vendor. Aturan aksesibilitas, alur, state, data, dan arsitektur dari lapisan atas tetap berlaku.
- Setiap penggantian dicatat dalam tabel "HOTS → vendor" beserta alasannya.
- Bila reviewer bertentangan dengan proyek: identitas (warna, bahasa) mengikuti proyek; aksesibilitas mengikuti yang lebih ketat.
- Riset, audit, dan dokumen lama adalah **bukti**, bukan aturan. Beri banner status dan tabel "yang sudah tidak berlaku" daripada menimpanya.

## Standardisasi: alur pembaruan

1. Temuan atau revisi pengguna di sebuah proyek → catat di skill proyek (baris D baru) dan panduan nilai proyek.
2. Bila pelajarannya berlaku umum (bukan nilai khusus brand) → tambahkan ke `hots-design-standards/references/visual-craft-lessons.md` dengan contoh nilai dan buktinya.
3. Bila skill proyek berubah → salin ulang ke folder ini (sumber kerja tetap di repo proyek).
4. Perubahan aturan kanonik HOTS dilakukan oleh pemilik `D:/Kantor`, bukan dari proyek vendor. Proyek vendor cukup mencatat usulan.
