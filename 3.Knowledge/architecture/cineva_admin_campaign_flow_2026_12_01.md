# Flow campaign dari sisi admin, logika budget, dan brief sourcing

**Tanggal** 1 Desember 2026 · **Sumber** pesan pengguna (flow admin 12 langkah, percakapan budget 26 November 2026, brief sourcing Heineken) dan workbook `4. Refrence/Assesment Liquid Sugoi Ice.xlsx` beserta versi Google Sheets-nya. Catatan ini membandingkan kebutuhan tersebut dengan yang sudah dibangun (pilot KOL marketplace dan modul Campaign Operations). Tidak ada kode atau skema yang diubah oleh catatan ini.

Data pribadi creator pada workbook (nama, WhatsApp, alamat) tidak disalin ke sini.

## 1. Flow admin 12 langkah dan cakupan saat ini

| # | Langkah (kata pengguna) | Cakupan saat ini | Celah |
|---|---|---|---|
| 1 | Dealing antara Cineva dan client | `cineva-inquiries` (Layanan & inquiry) mencatat permintaan layanan | Tidak ada objek "deal/campaign terkontrak" dengan nilai dan status kesepakatan |
| 2 | Atur budgeting dan marketing goals | `finance.ts` per assignment, dan **budget level campaign** (`budget.ts`, `BudgetPanel.tsx`, 1 Desember 2026): jumlah talent, tarif client, plafon, alokasi awal, realisasi, sisa, margin | Berlaku di workspace dummy; API percobaan menolak budget (backend belum punya kolom). Marketing dan nilai produk tidak dihitung sebagai biaya kecuali dicentang. Rumus masih menunggu konfirmasi (lihat bagian 2) |
| 3 | Timeline campaign dan pencarian talent | Timeline: `stages.ts` (template, tanggal mulai). Pencarian: pilot marketplace (kreator melamar ke job terbit) | Sourcing dari sisi admin (menyaring kolam talent lalu mengirim listing ke client) belum ada (bagian 3) |
| 4 | Seleksi talent dan brief bersama brand | Pilot: admin menerbitkan brief JSON (revisi) dan mengonfirmasi atau menolak dengan alasan | Persetujuan shortlist oleh client dan brief yang disepakati bersama brand belum dimodelkan |
| 5 | Info talent lolos, instruksi mekanisme dan brief | Status "Slot dikonfirmasi" terlihat di Job Saya | Notifikasi keluar (outbox, WhatsApp/email) belum ada; instruksi mekanisme belum menjadi konten terstruktur |
| 6 | (Jika perlu) jadwal pengiriman barang 1–5 hari | `workflow.ts`: alamat, konfirmasi terima, laporan produk tidak sesuai 1x24 jam | Jadwal pengiriman (jendela 1–5 hari) dan penanggung biaya belum ada |
| 7 | Membuat storyline | `workflow.ts`: submit dan review storyline (KOL Manager, client, zone) | Terhubung ke assignment modul Campaign Operations, belum ke assignment pilot |
| 8 | Membuat draft konten | `execution.ts`: draft, versi, revisi | Sama seperti 7 |
| 9 | QC konsep dan draft di setiap progress | Review storyline dan QC draft; persetujuan dua lapis `client` + `owner` | Sama seperti 7 |
| 10 | Jadwal posting sesuai brief | `recordPosting` (URL dan tanggal), milestone di template stage | Jadwal posting per talent sebagai tenggat yang dipantau belum ada |
| 11 | Insight 7 hari | `finance.ts`: snapshot insight, `insightReminder` H+7, ER berbasis views | Pengambilan insight masih manual |
| 12 | Rekap data assessment maksimal 14 hari | Tidak ada | Laporan rekap (padanan sheet "Rekap Data Keseluruhan") dan pengingat batas 14 hari |

**Celah struktural terbesar, kini tertutup di database uji (1 Desember 2026):** pilot marketplace (langkah 3–5) dan Campaign Operations (langkah 7–11) disambungkan oleh jembatan opt-in `CINEVA_KOL_BRIDGE=1`: publish membuat campaign, konfirmasi slot membuat assignment berisi fee yang disepakati, snapshot akun, dan deliverable bertenggat, dalam satu transaksi. Diuji dengan service Campaign Operations asli sampai payout (lihat rancangan PE, bagian jembatan). Syaratnya: tabel `t_cineva_*` (DDL turunan, belum disetujui pemilik) berada di database yang sama dengan tabel marketplace. Yang belum: tautan dari Job Saya ke ruang kerja, pemetaan produk/SKU dan benefit, dan penyalinan revisi brief ke campaign.

## 2. Logika budget (percakapan 26 November 2026)

- Budget client **Rp1.500.000 per talent**, dicari **20 kreator**, sehingga budget client maksimal **Rp30.000.000**.
- Ke kreator dialokasikan **Rp1.000.000 per talent**, sehingga total ke talent **Rp20.000.000**.
- Sisa untuk Cineva **sekitar Rp10.000.000** ("kasarannya").
- **Belum final**: tarif tiap kreator berbeda setelah di-ACC, jadi pendapatan Cineva baru diketahui setelah semua tarif disepakati. Plafon keras tetap **Rp30.000.000**.

Contoh kedua dari pengguna (1 Desember 2026): "Budget mereka 25jt, finalnya cuma 23,7jt". Selisih Rp1.300.000 (5,2% dari budget). Pihak yang dimaksud "mereka" tidak disebut; ini **asumsi**: budget yang dialokasikan 25 juta dan realisasi akhir 23,7 juta karena tarif kreator yang di-ACC berbeda-beda. Pelajaran untuk model data: **plafon (budget) dan realisasi (final) adalah dua angka berbeda**, dan selisihnya (sisa atau efisiensi) harus terlihat; jangan menyimpan hanya satu angka "budget". Perlu konfirmasi apakah 25 juta itu budget client atau budget internal.

Rumus yang disiratkan (perlu konfirmasi pengguna sebelum menjadi kontrak):

```
budget_client_maks      = tarif_client_per_talent × jumlah_talent
biaya_talent_aktual     = Σ tarif_kreator_yang_disepakati (+ marketing + nilai produk bila ditanggung Cineva)
estimasi_pendapatan_cineva = budget_client_maks − biaya_talent_aktual
syarat: biaya_talent_aktual ≤ budget_client_maks
```

Contoh dari workbook Sugoi Ice: Budget KOL Rp100.000 per creator, Budget Marketing Rp30.000 per creator, benefit satu botol liquid (nilai produk Rp110.000 menurut workbook) ditambah fee Rp100.000. Audit sebelumnya sudah menegaskan: fee client, fee kreator, biaya marketing, dan nilai produk **bukan satu ledger**, dan nilai produk non-tunai bukan pendapatan.

**Klarifikasi pengguna (1 Desember 2026, malam), contoh klien Cece:** budget klien per campaign **Rp3.500.000 sampai Rp4.000.000** (rentang, bukan satu angka), alokasinya diatur Cineva sesuai kebutuhan. KOL yang dibutuhkan **20 sampai 25 orang**, tergantung berapa yang terpilih dari daftar pencarian. Budget KOL dihitung **Rp100.000 per KOL**. **Biaya administrasi Rp600.000 sampai Rp750.000** (estimasi kasar Rp1.000.000). Inti: budget campaign **dibagi ke peserta KOL**, jadi total biaya bergantung pada jumlah KOL yang terpilih. Pengamatan: sheet Sugoi Ice juga memuat Budget Marketing Rp30.000 per kreator. Dua tafsir cocok dengan angkanya dan belum dikonfirmasi: (A) biaya administrasi Rp30.000 × jumlah KOL (Rp600.000 untuk 20, Rp750.000 untuk 25), atau (B) biaya administrasi tetap Rp600.000 sampai Rp750.000 (kasar Rp1.000.000) di luar biaya per KOL Rp100.000 + marketing Rp30.000. Pada tafsir B, plafon Rp4.000.000 muat tepat 25 KOL dengan administrasi Rp750.000 ((4.000.000 − 750.000) ÷ 130.000 = 25), dan Rp3.500.000 muat 21 KOL; pada administrasi Rp1.000.000, plafon Rp4.000.000 muat 23 KOL.

**Implementasi (1 Desember 2026):** `CampaignBudget` (opsional, aditif) di `Campaign.budget`: `targetTalents`, `clientRatePerTalent?`, `capAmount?`, `plannedCreatorRate?`, `countMarketing?`, `countProductBenefit?`. Plafon = `capAmount`, jika kosong `clientRatePerTalent × targetTalents`; salah satunya wajib. `budgetSummary` menghitung: realisasi (jumlah fee yang disepakati, ditambah marketing dan nilai produk hanya bila dicentang), sisa plafon (negatif berarti melebihi), pemakaian persen, status (`within`, `at_cap`, `over`), rata-rata fee, jumlah talent yang tarifnya belum ditetapkan, **proyeksi** (`realisasi + talent tanpa tarif × alokasi awal`, ditandai `over` sebelum plafon benar-benar terlewati), pendapatan client (`tarif client × talent terkonfirmasi`, dibatasi plafon), dan margin (`pendapatan − realisasi`, bukan laba bersih; null bila tarif client tidak diisi, tidak ditebak). **Plafon adalah batas keras:** perubahan fee atau plafon ditolak bila hasilnya melebihi plafon DAN realisasi naik atau plafon turun, sehingga campaign yang sudah melebihi plafon masih bisa menurunkan fee atau mengubah hal lain. Plafon tidak bisa diturunkan di bawah fee yang sudah disepakati, dan budget tidak bisa dihapus setelah ada fee. Budget hanya terlihat oleh HQ pemilik; proyeksi Creator membuangnya. Contoh yang diuji: 20 talent × Rp1,5jt dengan kreator Rp1jt menghasilkan plafon Rp30jt, realisasi Rp20jt, sisa Rp10jt, pendapatan Rp30jt, margin Rp10jt (33,3%); budget Rp25jt dengan fee berbeda per kreator yang berjumlah Rp23,7jt menghasilkan sisa Rp1,3jt (pemakaian 94,8%, margin tidak dihitung karena tarif client tidak diisi). Asumsi yang masih perlu dikonfirmasi pengguna: apa arti "budget mereka 25jt" (budget client atau internal), apakah marketing dan produk biaya Cineva, dan apakah pendapatan client dihitung per talent terkonfirmasi.

Pertanyaan terbuka: apakah biaya marketing dan produk dihitung sebagai biaya Cineva atau dibebankan ke client; bagaimana tarif per kreator berbeda dikelola terhadap satu plafon; apakah "all-in" pada brief Heineken sudah termasuk marketing dan produk.

## 2b. Prinsip bisnis dari rangkuman pengguna (1 Desember 2026, malam)

- **Setiap campaign beda aturannya, flow-nya sama** (12 langkah). Konsekuensi desain: flow tetap di kode; angka dan aturan (jumlah KOL, fee per KOL, SOW, benefit, tenggat, estimasi payment, persen penanganan) menjadi pengaturan per campaign.
- **Budget total berdasarkan permintaan klien.** Cineva adalah brand partnership marketing strategic / penyedia layanan, jadi tidak bisa disimpulkan langsung dari satu rumus. **Cineva yang mengelola biaya** tiap project, "tidak jauh dari budget". Contoh angka sebelumnya berasal dari data campaign nyata; untuk klien Cece, budget per campaign "pasti" Rp3,5–4 juta walau mekanisme campaign berbeda.
- **Semua data harus mendapat persetujuan penanggung jawab campaign** yang mengetahui founder perusahaan dan pihak brand terkait. Cakupan "semua data" dan peran penanggung jawab belum dirinci (pertanyaan F5).
- **Payment**: estimasi **7–14 hari kerja** (Senin–Kamis); **Jumat jadwal rekap**; **Sabtu dan Minggu libur**; estimasi **tidak dihitung bila ada libur nasional**; kejadian di luar kendali manusia (mis. gempa bumi) **didiskusikan dengan pihak terkait**. Titik awal hitung dan apakah Jumat tidak dihitung belum dijelaskan (F6, F7).
- **Biaya penanganan campaign biasanya 20–25% dari total budget yang dibebankan klien**, atau ada permintaan pembiayaan di luar estimasi budget campaign (budget tambahan untuk handling). Hubungannya dengan "biaya administrasi Rp600.000–750.000" belum jelas: 20–25% dari Rp3,5–4 juta adalah Rp700.000–1.000.000 (F1, F2).
- **Dampak pada model budget yang sudah dibangun:** plafon keras saat ini menolak komitmen di atas plafon, sedangkan rangkuman menyebut biaya "tidak jauh dari budget" dan membuka budget tambahan lewat permintaan. Jika plafon boleh naik, mekanismenya sebaiknya amandemen plafon yang disetujui penanggung jawab campaign, bukan penolakan tanpa jalan keluar (F3, F4). Belum diubah menunggu jawaban.

## 3. Brief sourcing (contoh: Heineken, event 28 Nov, 19 Des, 20 Des 2026)

Client meminta listing talent, bukan lamaran. Kriteria dan keluaran yang diminta:

- **Kriteria**: Nano sampai Micro KOL, minimal 4K followers, ER minimal 1%, tampilan premium, niche lifestyle (sering ke event dan nightlife, akrab dengan minuman beralkohol), top audience di Jakarta.
- **SOW**: hadir di event, 1x IG Reels, 1x IG Story. **Budget** maksimal Rp1.000.000 per KOL (all-in).
- **Atribut listing**: nama dan handle IG, followers, ER, kota teratas audiens, niche, rate card untuk SOW tersebut, ketersediaan pada tanggal event.

Pemetaan ke data yang ada:

| Atribut listing | Sumber saat ini | Status |
|---|---|---|
| Nama, handle, followers, niche | `data_t_job_form_response` (username dan followers IG/TikTok, niche, domisili) | Ada, tetapi snapshot tunggal tanpa riwayat |
| ER | Dihitung per post dari insight (ER berbasis **views**) | **Berbeda definisi**: brief meminta ER akun, kemungkinan berbasis followers. Definisi harus dipilih dan diberi nama |
| Kota teratas audiens | Tidak ada | Perlu input dari kreator atau screenshot insight; verifikasi tidak otomatis |
| Rate card untuk SOW | Tidak ada | Perlu per kreator per jenis SOW |
| Ketersediaan di tanggal event | `availability_visit` (teks bebas) | Perlu ketersediaan bertanggal, bukan teks |
| Kriteria "premium, good looking, nightlife" | Tidak ada | Penilaian subjektif admin, bukan filter otomatis |

Catatan batas: marketplace pilot saat ini berarah kreator-ke-job. Brief Heineken adalah arah admin-ke-talent (sourcing) dengan keluaran berupa listing untuk client. Keduanya bisa berbagi data profil, tetapi ini dua alur berbeda.

## 4. Pemeriksaan workbook Sugoi Ice

- Struktur **sama dengan workbook "IC 100" yang sudah diaudit** (`workbook_reference_2026_10_18.md`): ringkasan brand, talent terpilih, dan dashboard engagement. Nama sheet tetap "Assesment IC 100 LIQUID 1". Brand: Vape Liquid Sugoi [ICE SERIES], Bandung.
- **Google Sheets berisi satu sheet saja** (tidak ada tab tersembunyi). Versi online lebih baru dari file lokal: harga produk pada versi online **Rp85.000 per pcs**, sedangkan file lokal Rp80.000. File lokal tertinggal dan tidak boleh dipakai sebagai sumber harga.
- Kolom talent terpilih: nama, link TikTok, link Instagram, niche, WhatsApp, alamat, produk (varian), link drive, link post, link insight, status payment, performa kreator, kualitas konten. Dashboard engagement: like, comment, share, save, repost, views, range engagement, kategori engagement.
- ER pada dashboard = (like + comment + share + save + repost) / views × 100. Contoh yang dicek: 27 interaksi dari 244 views menghasilkan 11,07. Ini **ER berbasis views**.
- Kategori engagement yang teramati: "Awesome" pada 10,3 sampai 44,4; "Baik" pada 3,5 sampai 9,1; "Cukup" pada 1,2. Ini pengamatan, **bukan aturan** yang boleh dijadikan kontrak tanpa konfirmasi pengguna.
- Semua baris status payment bernilai "Ajukan Payment"; sesuai audit sebelumnya, ini **bukan** bukti dana dibayar.
- Hyperlink: D29 "Vape Sugoi Ice" (Google Sheet lain, "Sheet Data Progress") dan D30 "Rekap Data Keseluruhan" (folder Drive, "File Rekapan") adalah **tautan keluar yang belum dibuka**, menunggu persetujuan pengguna. Selain itu ada 40 tautan folder Drive per talent (konten dan insight) dan 116 tautan akun sosial dan post.

## 5. Usulan urutan kerja

1. Sambungkan pilot ke Campaign Operations: assignment hasil konfirmasi menjadi assignment yang dikerjakan di langkah 7–11 (prasyarat flow utuh).
2. Budget level campaign: kuota, tarif client per talent, plafon, tarif kreator, estimasi pendapatan, setelah rumus pada bagian 2 dikonfirmasi.
3. Sourcing admin: kolam talent dengan filter dan ekspor listing client, setelah definisi ER, rate card, kota audiens, dan ketersediaan bertanggal diputuskan.
4. Rekap campaign (14 hari) dan jadwal pengiriman/posting sebagai tenggat terpantau.
5. Notifikasi keluar untuk langkah 5.

## 6. Laporan assessment untuk brand (klarifikasi 1 Desember 2026, malam)

Pengguna menunjukkan tangkapan layar tiga bagian sheet (tautan keluar baris 29–30, tabel talent dan dashboard engagement, ringkasan brand) dan meneruskan penjelasan rekan kerja. Tautan keluar **tidak dibuka**; tangkapan layar yang dipakai.

Isi penjelasan, dirangkum:

- Data diambil dari **file rekapan progress sheet yang dipakai creator** ("Sheet Data Progress", "File Rekapan"). Sheet **assessment** adalah **laporan progress untuk brand**, bukan sumber data mentah.
- Keinginan: data itu **diterjemahkan menjadi grafik seperti SPSS**, sehingga terlihat **apakah tujuan campaign (achieve goals) tercapai atau tidak**.
- **Akses**: hanya pemilik (admin Cineva) dan **brand yang bersangkutan**; tidak publik.
- Untuk calon brand yang ingin bekerja sama, tersedia pandangan **kinerja Cineva secara keseluruhan dari total campaign**.
- Ada penambahan **pelayanan kreator secara individu**: hasil konten dan performa akun dari postingan konten brand itu (padanan kolom PERFORMA KREATOR dan KUALITAS KONTEN pada sheet; penilaian kreator di `rating.ts` dan `RatingPanel.tsx`).

Yang terlihat pada tangkapan layar: produk dipilih per talent lewat dropdown berwarna (varian), kategori engagement berwarna (Awesome hijau tua, Baik hijau muda, Cukup krem), dan angka harga produk Rp85.000.

Pemetaan ke yang sudah ada:

| Kebutuhan | Sudah ada | Celah |
|---|---|---|
| Metrik per post | Snapshot insight (like, comment, share, save, repost, views), ER berbasis views, `insightReminder` H+7 | Tidak ada agregasi lintas talent |
| Statistik ala SPSS | Tidak ada | Statistik deskriptif (n, rata-rata, median, simpangan baku, minimum, maksimum, kuartil), sebaran (histogram, boxplot), distribusi kategori, peringkat talent |
| Tujuan campaign tercapai | Hanya teks "Key campaign objective" ("SUGOI banget!"), tidak ada target angka | Target terukur per campaign dan perhitungan pencapaiannya |
| Akses brand saja | Aplikasi belum punya akun client (catatan Campaign Operations) | Peran viewer terikat ke brand atau tautan terbatas |
| Kinerja Cineva keseluruhan | Tidak ada | Agregat lintas campaign dengan aturan privasi |
| Layanan kreator individu | Penilaian kreator (`rating.ts`) | Laporan per kreator untuk brand |

**Implementasi awal (1 Desember 2026, pratinjau HQ, belum dibagikan ke brand):** `features/cineva-campaigns/assessment.ts` (fungsi murni): ER berbasis views, statistik deskriptif (n, rata-rata, median, simpangan baku sampel n − 1, min, Q1, Q3, maks; kuartil interpolasi linear seperti `QUARTILE.INC`), histogram dengan batas tetap, kategori hanya dari ambang yang diatur admin (tanpa ambang bawaan), kemajuan tujuan (`achieved` ≥ 100%, `near` ≥ 75%, `behind`, `unavailable`), dan agregasi laporan; data kosong atau views 0 menjadi "belum tersedia" dan keluar dari statistik. `AssessmentReport.tsx` menampilkan kartu tujuan (status berupa teks dan simbol, bukan hanya warna, plus `progressbar`), ringkasan, tabel statistik, histogram sebaran ER, ER per kreator dengan garis target, kategori, dan peringkat views; setiap grafik punya tabel data pengganti. Dipasang di HQ sebagai "Laporan brand (pratinjau)" dengan alias "Kreator NN" dan data contoh dari 20 post dashboard workbook (angka saja). Tes: 9 tes baru di `3.Knowledge/scripts/cineva_campaigns_2026_10_18/assessment.test.ts` (suite campaigns kini 28/28) yang mencocokkan hitungan mesin dengan ER tersimpan di sheet untuk ke-20 post; e2e browser (22/22) memeriksa kartu tujuan, tabel, dua grafik, tanpa NaN, dan tanpa overflow di 320px. **Target dan ambang pada data contoh adalah contoh buatan saya** (workbook tidak memuat target angka). Batas: akses khusus brand, penetapan target nyata per campaign, sumber data dari insight campaign (bukan sampel), dan pandangan kinerja Cineva lintas campaign belum dibuat.

Prinsip yang diusulkan: kategori engagement (Awesome/Baik/Cukup) **tidak** dijadikan aturan otomatis karena ambang batasnya belum dikonfirmasi; data kosong ditampilkan sebagai "belum tersedia", bukan nol; tidak ada nama, WhatsApp, atau alamat kreator pada laporan untuk brand kecuali disetujui.

## 7. Jawaban client 1-2 November 2026 (log Faica Tora Bandung)

Sumber: dua log tanya-jawab yang ditempel pengguna. Log ini lebih lama dari rangkuman 1 Desember; bila berbeda, rangkuman 1 Desember dan penegasan terbaru lebih diutamakan. Daftar status per pertanyaan ada di `pertanyaan_terbuka_2026_12_01.md` (bagian A-H).

**Produk.** CAPEXA (Capital Expenditure by Cineva) = alat perhitungan estimasi production atau project. CiN-Pact (Cineva Impact) = tools pengerjaan dari estimasi budget yang disepakati. Web utama adalah CINEVA; trial 1 minggu fitur profesional; sistem B2B tertutup untuk brand yang bekerja sama atau sedang di-pitching, bukan untuk umum. Akun brand dibuat tertutup; referral gratis 1 bulan diganti promo 5-10% sekali pakai bagi pengguna baru, dengan paket 1, 3, dan 12 bulan. Basic untuk pengalaman awal; Pro/premium selama project berlangsung lalu kembali normal.

**Pembayaran.** DP 30-50% dipakai mem-book jadwal dan hangus bila batal; pelunasan maksimal 7 hari setelah kewajiban project selesai; 14 hari kerja sejak rekap assessment dan invoice di-ACC klien. Creator dibayar setelah semua kewajiban terpenuhi (insight dan post tayang wajib). Pembayaran kru menunggu pelunasan brand; dana talang hanya untuk case dan disetujui owner dari Finance. Metode: transfer bank, e-wallet, QRIS; tanpa respons dibatalkan. Finance memegang S&K per klien tanpa perlu dilihat klien.

**Pembatalan dan perpanjangan.** Klien batal tanpa alasan masuk akal: denda 15% atau DP hangus. Tim atau KOL yang batal membayar 15% dari total fee dan, untuk kru, mencarikan pengganti. Bencana alam: dibicarakan, jadwal mundur atau pengembalian separuh dana. Pihak bersalah diputuskan PIC campaign (campaign) atau Account Manager produksi (produksi), final owner. Tombol tahap tertutup otomatis setelah tanggal tutup; hanya PIC campaign yang membukanya. Perpanjangan terpisah dari submit terlambat, wajib bukti (PNG, JPEG, teks), maksimal 2 hari dan 2 kali, payment ikut bergeser.

**Penilaian.** Assessment adalah hasil final yang diterima klien (performa akun, kinerja tim atau creator, umpan balik klien), satu master per brand. Lima rumus ER diperlukan; nilai tidak wajar boleh dan wajib dinormalisasi. Rating crew skala 1-5 setelah pembayaran selesai. Tier followers: Nano 1-9,9K, Mikro 10-99,9K, Makro di atas 100K, Mega di atas 1 juta. Tabel grade Premium/A/B/C belum final (tiga versi bertentangan, lihat C2 dan G2): jangan dikodekan dulu.

**Data creator.** Disimpan selamanya; pendaftaran ganda dideteksi dari username sosial media, WhatsApp, dan nama (belum diterapkan di pilot); sinkron akun manual oleh tim dulu, refresh per 3 bulan, riwayat username tetap tertaut. Konflik yang perlu keputusan: contoh desain meminta navy dan emas, aturan proyek mewajibkan coklat, emas, putih (H1).
