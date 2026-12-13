# Profil vendor: Cineva (Apple × Cineva)

Per 13 Desember 2026. Cineva adalah kustomisasi vendor di atas HOTS (`Y:/Project/cineva/Cineva-V2-`). Semua tampilan Cineva berada di adapter `1.Frontend/HOTS/src/features/cineva-shared/cineva-vendor.css` dengan scope `html[data-hots-vendor="cineva"]`. Paket HOTS dan `D:/Kantor` tidak diubah.

## Hierarki di proyek Cineva
1. Standar HOTS bersama (`../SKILL.md`): alur, aksesibilitas, state, motion, dan gerbang UI01–UI13.
2. Standar Cineva §3C: `3.Knowledge/architecture/ui_ux_simplification_mobile_standard_2026_12_10.md`.
3. Nilai visual yang berlaku: `3.Knowledge/riset-desain/PANDUAN-DESAIN.md`. Bagian 10 mendaftar yang sudah usang, bagian 11 berisi tabel adopsi dan penggantian HOTS.
4. Skill penerapan: `.claude/skills/cineva-design` (salinan di `D:/Standard/cineva-design`).
5. Reviewer: `.claude/skills/apple-design` (salinan di `D:/Standard/apple-design`).

## Yang diganti dari default HOTS (hanya tampilan)
| HOTS | Cineva |
|---|---|
| Tipe 12/16/20/24/32/40 | `--cv-text-*` 13/14/16/17/22/28/32 di desktop, skala iPad di layar sentuh |
| Bahasa UI Inggris | bahasa Indonesia |
| Blur hanya saat transisi | glass statis di navigasi dan di atas thumbnail (lapisan pekat ≥ 62%) |
| `--hots-shadow-*`, `--hots-radius-*` | `--cv-shadow-0/1/2/inset/cta`, `--cv-radius-control 10 / inner 6 / card 12 / overlay 16` |
| Keluarga kartu standar | kartu job Today/Wallet, kartu entitas Album (palet per client) |
| Brand HOTS | espresso + emas, font sistem ala Apple |

## Keputusan pemilik Cineva (2026-12-13)
D1 skala HIG "Mac+"/iPad · D2 font sistem · D3 tombol Filled/Tinted/Gray/Plain · D4 skill `apple-design` sebagai reviewer · D5 thumbnail = palet (Today + Wallet) · D6 kartu entitas Album · D7 radius konsentris tanpa kapsul dan shadow terlihat.
