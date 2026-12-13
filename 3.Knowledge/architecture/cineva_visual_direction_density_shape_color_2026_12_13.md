# Arah Visual Cineva: Kepadatan, Bentuk, Kedalaman, dan Warna (13 Desember 2026)

> **Status (13 Des 2026, malam):** Usulan di dokumen ini sudah **diputuskan ulang** pada 13 Des malam: radius kontrol 10 (bukan 8), tab 6, tanpa chip/tombol pill; elevation 0 kini punya shadow terlihat; gradien juga di kartu job dan pita Album; glass juga di atas thumbnail kartu Today; garis aksen emas tinggal di satu KPI sorotan dan tier Populer (tidak di kartu job). Nilai yang berlaku ada di `3.Knowledge/riset-desain/PANDUAN-DESAIN.md` dan standar 3C.


Status: **usulan, belum diterapkan ke kode.** Dokumen ini merangkum dua riset (internet dan skill GitHub) serta hasil pengukuran langsung di preview. Tujuannya menjawab tiga keluhan pemilik produk:
1. Baris dan kartu terlalu banyak ruang kosong (tidak compact).
2. Aturan radius, border, dan shadow untuk kartu dan tombol belum jelas.
3. Warna terasa terlalu polos, tanpa gradasi atau glass.

Penanda sumber:
- **[Resmi]** design system atau standar resmi
- **[Riset]** studi atau NN/g
- **[Skill-GitHub]** file skill di repo
- **[Opini]** pendapat praktisi
- **[Ukur]** diukur langsung di `cineva-preview.html` pada 13-12-2026
- **belum terverifikasi:** sumber tidak bisa dibuka; angka tidak dipakai sebagai aturan wajib

`gh` CLI tidak terpasang. File GitHub dibaca lewat raw.githubusercontent dan skills.sh.

---

## 1. Kondisi saat ini [Ukur]

| Aspek | Nilai sekarang | Catatan |
|---|---|---|
| Radius | kartu 6px, tombol dan input **4px**, badge pill | Tiga nilai tanpa hubungan satu sama lain. Default shadcn sekarang 10px. |
| Border | 1px. Kartu project memakai emas `#c8922a`, kartu lain abu hangat | Border kartu terhadap latar halaman 1,29:1 (dekoratif, tidak wajib 3:1). |
| Border input | `rgb(159,148,137)`: **2,73:1** terhadap isi input dan 2,97:1 terhadap kartu putih | **Di bawah 3:1** (WCAG 1.4.11 bila border satu-satunya penanda). |
| Teks emas | `#c8922a`: **2,76:1** di putih dan 2,49:1 di latar `#f3f3f1` | Gagal untuk teks (4,5:1). Hanya boleh untuk dekorasi atau di atas latar gelap. |
| Espresso primary | `rgb(82,54,30)`: 11,02:1 di putih | Aman. |
| Shadow | `0 1px 2px` hitam 5% di kartu dan header. Aturan vendor "Flat crisp cards" memaksa `box-shadow:none` untuk kartu ber-border | Praktis tanpa kedalaman. |
| Gradien / glass | Tidak ada di konten. Header `AppLayout` memakai `backdrop-blur-md bg-background/95` (hampir opaque) | |
| Kepadatan (HQ dashboard, 390×844) | Kartu project setinggi **278px** (padding 20, gap 16, tombol "Buka detail" selebar penuh 44px). **Kartu project pertama baru muncul di y=971, di bawah layar pertama.** | Di atasnya ada hero 184px, KPI 261px, catatan, lipatan keuangan, judul, pencarian, dan tab. |

---

## 2. Kepadatan (compact view)

### Temuan riset
- **Skala baris tabel Carbon:** xs 24, sm 32, md 40, lg 48, xl 64 px. Spacing boleh turun satu tingkat di breakpoint kecil. [Resmi] carbondesignsystem.com/components/data-table/style
- **Ant Design:** `compactAlgorithm` (sizeStep 2). Padding sel tabel large 16/16, medium 12/8, small 8/8. [Resmi] ant.design
- **Atlassian:** basis 8px, token 0–8px untuk UI kecil dan padat seperti sel tabel. [Resmi] atlassian.design/foundations/spacing
- **Material density:** −4dp per langkah, target sentuh tetap 48dp. **Belum terverifikasi** (halaman tidak ter-render).
- **NN/g Content Dispersion** (13 sesi): halaman yang terlalu tersebar membuat informasi lebih sulit ditemukan, dan pengguna umumnya lebih suka yang condensed. [Riset] nngroup.com/articles/content-dispersion
- **NN/g:** "screen space shouldn't be hoarded, it should be spent". [Riset] nngroup.com/articles/utilize-available-screen-space
- **dembrandt `ui-density` SKILL.md:** baris compact 32 / default 44 / spacious 56. Aturannya "Never port a dense desktop layout directly to mobile" dan target sentuh tetap ≥ 44 bahkan di mode compact. [Skill-GitHub]
- **owl-listener `information-density`:** Comfortable sebagai default, karena Compact "hard to tap on touch devices". [Skill-GitHub]
- **WCAG 2.5.8 AA:** 24×24 dengan pengecualian jarak. 44×44 adalah AAA. [Resmi] w3.org

### Kesimpulan untuk Cineva
1. **Mobile tetap comfortable untuk sentuhan, tapi isinya yang dikurangi, bukan ukurannya.**
   - Kartu daftar menjadi **quick-view**: seluruh kartu bisa diketuk (tombol "Buka detail" selebar penuh dihapus), brief cukup 1 baris, fee dan badge sebaris.
   - Target ±120–140px per kartu, turun dari 278px. Angka ini adalah target desain, bukan angka dari sumber.
2. **Desktop (`pointer: fine`) memakai varian compact otomatis.** Daftar job/campaign HQ berupa baris tabel 40px (Carbon md), padding sel 8/12 (Ant medium).
3. **Tetap di skala 4px:** `p-5` menjadi `p-4` di HP, `gap-4` menjadi `gap-3` di dalam kartu. Ruang lega hanya di antar-section (Carbon).
4. **Dashboard mobile:** layar pertama harus memuat minimal satu item kerja (job/QC). Hero 184px diringkas menjadi satu baris status.
5. **Opsional:** toggle "Tampilan: Nyaman / Rapat" per pengguna (pola Salesforce dan Basis; angka Salesforce **belum terverifikasi**).

---

## 3. Bentuk: radius, border, shadow

### Temuan riset (angka terverifikasi dari file token)
| Sistem | Radius | Shadow / elevation |
|---|---|---|
| Material 3 (`ShapeTokens.kt`) | 0 / 4 / 8 / 12 / 16 / 28 / full | level 0, 1, 3, 6, 8, 12 dp. Tombol filled: diam 0, hover 1 |
| Atlassian | 2 / 4 / **6 (button, input)** / **8 (card)** / 12 (modal) / 16 / full. Radius focus ring = radius elemen + 2 | sunken / default / raised / overlay. Raised dipakai hemat |
| Fluent 2 | 0 / 2 / 4 (button) / 8 / 12 (sheet) / 50% | shadow2 … shadow64 (2 lapis). Stroke 1/2/3/4 |
| Radix Themes | 3 / 4 / 6 / 8 / 12 / 16 × faktor | – |
| shadcn | base 10px (sm 6, md 8, lg 10, xl 14) | – |
| Apple (WWDC25) | konsentris: radius dalam = radius luar − padding. Kontrol besar berbentuk capsule | materials |

- Bar & Neta (2006): manusia lebih menyukai objek melengkung. Studinya memakai objek abstrak, bukan UI, jadi hanya ekstrapolasi. [Riset] PubMed 16913943
- Josh Comeau: satu arah cahaya, shadow berlapis, **diberi warna hue latar (tidak hitam)**, dan makin tinggi elevation makin lebar blur-nya. [Opini]
- WCAG 1.4.11: border input atau checkbox yang jadi satu-satunya penanda wajib ≥ 3:1. [Resmi]

### Token usulan untuk Cineva
| Token | Nilai | Untuk | Dasar |
|---|---|---|---|
| `--radius-control` | 8px | button, input, select, tab | M3 small, shadcn md |
| `--radius-card` | 12px | kartu, panel, details | M3 medium, Atlassian xlarge. Maksimal 16 (skill design-taste) |
| `--radius-overlay` | 16px | dialog, sheet, popover besar | M3 large |
| `--radius-chip` | 9999px | badge, chip filter | pola yang sudah ada |
| radius dalam | radius luar − padding | elemen di dalam kartu | Apple konsentris |
| border kartu | 1px hairline (boleh < 3:1, dekoratif) | kartu | Atlassian (kartu datar = surface + border) |
| border input | **≥ 3:1**, misalnya `--input` digelapkan sampai sekitar `30 10% 50%` (nilai pastinya diukur ulang) | input, select, checkbox | WCAG 1.4.11 |
| elevation 0 (flat) | tanpa shadow | kartu data, tabel | Atlassian default |
| elevation 1 (raised) | `0 1px 2px hsl(25 40% 20% / .06), 0 2px 6px hsl(25 40% 20% / .06)` | hover kartu yang bisa diklik, quick-view card | Comeau (diberi warna espresso), Fluent shadow4 |
| elevation 2 (overlay) | `0 4px 12px hsl(25 40% 20% / .10), 0 12px 32px hsl(25 40% 20% / .12)` | dropdown, dialog, bottom sheet | Fluent shadow28/64 |
| tombol primary | tanpa shadow saat diam, elevation 1 saat hover, 0 saat ditekan | | M3 FilledButton |
| dark mode | kedalaman lewat surface yang lebih terang, bukan shadow | | M3 tonal, Atlassian |

Nilai alfa dan offset shadow di tabel ini adalah usulan berdasarkan prinsip sumber, bukan angka dari sumber.

---

## 4. Warna: gradasi dan glass

### Temuan riset
- **Apple HIG Materials:** "Don't use Liquid Glass in the content layer", dan pakai "sparingly". [Resmi]
- **NN/g "Liquid Glass Is Cracked" (Okt 2025):** kontrol menjadi sering tidak terlihat, dan teks bertumpuk tidak terbaca. [Riset]
- **NN/g Glassmorphism:** kontras berubah-ubah di setiap titik, jadi pakai blur kuat dan sediakan opsi mengurangi transparansi. [Riset]
- **Fluent Acrylic:** hanya untuk permukaan sementara (menu, flyout). Panel vertikal sebaiknya opaque. Jangan menaruh teks aksen di atas acrylic. Saat battery saver aktif, acrylic otomatis jadi solid. [Resmi]
- **Performa:** Mozilla bug 1809738 (Pixel 6a): rata-rata 24ms GPU dengan `backdrop-filter` vs 2ms tanpa. [Riset/bug]
- **`prefers-reduced-transparency`:** belum Baseline, jadi hanya sebagai peningkatan progresif. [Resmi] MDN
- **Gradien:** interpolasi `in oklch` / Oklab [Resmi] MDN. Kontras teks di atas gradien wajib lolos di titik terlemah (inferensi dari WCAG 1.4.3).
- **Skill anti-"AI slop"** [Skill-GitHub]:
  - anthropics/skills `frontend-design` menandai "gradient washes as decoration", "same soft grey shadow", dan "one border-radius on everything".
  - design-taste melarang gradient text dan glassmorphism default.
  - **Kedua skill juga menandai palet krem + emas/brass sebagai default generik.**

### Kesimpulan untuk Cineva
1. **Rasa "polos" diatasi dengan kedalaman dan hierarki, bukan efek di mana-mana.**
   - Tiga level elevation yang diberi warna espresso.
   - Radius berjenjang.
   - Kontras espresso yang lebih berani di area kunci.
   - Ini sekaligus menghindari kesan template krem + emas yang dikritik skill-skill di atas.
2. **Gradien hanya di tiga tempat:**
   - (a) hero/ringkasan dashboard (latar espresso gelap → espresso hangat, `linear-gradient(in oklch, …)`, teks putih);
   - (b) garis aksen tipis 2–3px di atas kartu KPI atau kartu yang menuntut tindakan (espresso → emas);
   - (c) halaman login/landing.
   - **Dilarang:** gradient text, gradien ungu/biru, dan gradien di kartu data, tabel, atau form.
3. **Glass hanya untuk lapisan navigasi dan lapisan sementara:**
   - header aplikasi yang sticky (sudah `bg-background/95` + blur);
   - bar navigasi bawah mobile;
   - dropdown, popover, dan scrim dialog.
   - Tint 80–90% opaque. Angka ini adalah usulan, bukan dari sumber.
   - Fallback solid lewat `@supports not (backdrop-filter: blur(1px))` dan `@media (prefers-reduced-transparency: reduce)`.
   - **Dilarang** di kartu konten, tabel, dan field form, dan jangan menumpuk glass di atas glass.
4. **Emas hanya sebagai aksen non-teks di mode terang** (border aktif, ikon besar, garis aksen) atau sebagai teks di atas espresso/sidebar gelap. Alasannya: emas di atas terang hanya 2,5–2,8:1 [Ukur].

---

## 5. Pelanggaran aksesibilitas yang ditemukan saat riset (harus diperbaiki terlepas dari arah visual)
- Border input 2,73–2,97:1 (< 3:1, WCAG 1.4.11). Perbaikannya di `--input` pada `cineva-vendor.css`.
- Cek seluruh pemakaian emas sebagai warna teks di mode terang. Belum diaudit per elemen.

## 6. Urutan penerapan yang disarankan
1. Perbaiki kontras border input (wajib WCAG).
2. Token radius berjenjang dan tiga level elevation di `cineva-vendor.css`. Hanya adapter vendor, tanpa mengubah paket HOTS.
3. Quick-view card dan halaman detail ber-URL (K20). Bersamaan dengan itu, kepadatan mobile (§2).
4. Varian compact desktop untuk daftar HQ (`pointer: fine`).
5. Gradien hero dan garis aksen KPI, lalu glass pada bar navigasi bawah, dengan fallback.
