# Pola Revisi dari Pengguna (sumber: transkrip sesi Cineva, 1 Nov – 13 Des 2026)

Disusun 13 Desember 2026 dari pesan pengguna sendiri di transkrip sesi proyek ini, serta dokumen keputusan yang lahir dari revisi tersebut. Ini bukan teori. Ini daftar hal yang **benar-benar** pernah dikoreksi pengguna.

## 1. Koreksi yang pernah diberikan

| # | Koreksi pengguna (diringkas) | Kategori | Aturan yang lahir |
|---|---|---|---|
| R1 | Kolom khusus "Export worksheet" aneh. Lebih baik dipasang di baris judul bersama badge, dan deskripsi diberi baris sendiri selebar penuh | Penempatan aksi, ruang kosong | L1 (tanpa kolom kosong ke bawah) |
| R2 | "Jadikan standar supaya tak ada lagi kolom kosong ke bawah" | Konsistensi | L1 + detektor `dead-column.js` |
| R3 | Pengingat ada di sidebar, padahal kanan atas header kosong | Konvensi penempatan | L3 (fungsi notifikasi di header kanan) |
| R4 | Terlalu banyak menu untuk Creator yang fungsinya masih sederhana. Apakah semuanya perlu? | Simplifikasi navigasi | L5, L6, audit K24 (13 menu) |
| R5 | Warna terlalu polos: tidak ada gradasi atau efek glass | Kedalaman visual | Arah visual 13 Des (elevation, gradien di 3 tempat, glass hanya di lapisan navigasi) |
| R6 | Aturan border radius, lebar border, dan shadow untuk kartu dan tombol perlu dikembangkan | Token bentuk | Token radius 8/12/16, elevation 0/1/2 (direvisi R10–R11: 6/10/12/16, shadow terlihat) |
| R7 | "Soal desain, ikuti yang sudah ada" | Konsistensi | Pakai pola yang ada sebelum membuat yang baru |
| R8 | Pakai sub-agent penilai, programmer, desainer, dan user untuk uji visual manual agar kejanggalan ketahuan | Proses | Verifikasi visual sebelum diserahkan |
| R9 | "The look still too plain and soulless" | Kedalaman, personalitas | Token 3C, skill `cineva-design` |
| R10 | Tombol pill di dalam kartu 12px: "maintain border ikut border luar saja ukurannya" | Token bentuk | Radius konsentris 10/6 dalam kartu 12; tanpa kapsul |
| R11 | "Aku tak melihat shadow sama sekali, bahkan untuk inverse shadow" | Kedalaman | Shadow 0/1/2 terlihat + inset, juga di mode gelap |
| R12 | Orang harus tertarik dan cepat membedakan job: "thumbnail job adalah desain pallete job card" | Identitas visual | Palet dari thumbnail/client; Today (utama) + Wallet (sekunder) |
| R13 | Kartu di menu lain polos: "berikan bentuk seperti opsi A" | Konsistensi identitas | Kartu entitas = Album; kartu alat tetap standar |

Sumber dokumen: `3.Knowledge/architecture/ui_ux_simplification_mobile_standard_2026_12_10.md` (L1–L6), `cineva_mobile_ux_audit_decisions_2026_12_13.md` (K1–K24), `cineva_visual_direction_density_shape_color_2026_12_13.md`.

## 2. Diagnosis: kenapa revisi terus terjadi

1. **Aturan lahir setelah dikoreksi, bukan sebelum.** L1–L6 dibuat setelah pengguna menunjuk masalahnya. Desain pertama tidak dicek dengan pertanyaan "apakah ada ruang kosong? apakah ada yang dobel? apakah posisi ini sesuai konvensi?".
2. **Pengetahuan tersebar di 5+ dokumen.** Ada dua di root proyek dan beberapa di `3.Knowledge/architecture`. Tidak satu pun dibaca secara otomatis sebelum mendesain.
3. **Yang dikoreksi pengguna jarang soal teori.** Hampir semuanya soal **komposisi dan penempatan**: ruang terbuang, letak yang tidak lazim, kontrol dobel, menu berlebihan, dan tampilan yang terlalu datar. Ini justru hal yang paling terlihat di screenshot dan paling sulit terlihat dari kode.
4. **Ketegangan selera vs aturan "anti-AI-slop".** Pengguna ingin tampilan yang lebih kaya (gradasi, glass). R9–R13 menegaskan arah ini: ketenangan Apple tidak berarti polos. Daftar anti-pattern lama melarang glassmorphism sebagai default. Penyelesaiannya: kedalaman lewat elevation dan hierarki, dengan efek di tempat terbatas. Ini juga cara Apple memakai Liquid Glass, yang hanya dipakai di lapisan navigasi.

## 3. Pertanyaan yang wajib dijawab sebelum menyerahkan desain

1. Di 1440px dan 390px, adakah area kosong besar di samping blok yang tinggi? (L1)
2. Adakah header atau pita yang hanya terisi satu sisi? Adakah kanan atas yang kosong? (L3)
3. Adakah fungsi atau informasi yang muncul dua kali? (L6)
4. Apakah setiap menu benar-benar dibutuhkan peran ini? Apakah item utama ≤ 5? (L5)
5. Apakah setiap elemen ada di tempat yang biasa orang cari (notifikasi di kanan atas, aksi halaman di baris judul, aksi utama di kanan bawah form)?
6. Apakah tampilannya punya kedalaman (elevation, radius berjenjang, satu area hero), bukan rata dan polos?
7. Apakah pola yang sudah ada di aplikasi dipakai ulang sebelum membuat pola baru?
8. Sudahkah screenshot diambil dan dilihat sendiri sebelum diserahkan?
