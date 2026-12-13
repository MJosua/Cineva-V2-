# Riset 03: Skill desain & design system dari GitHub (fokus gaya Apple)

> **Status (13 Des 2026, malam):** berkas ini adalah **bukti riset/audit per 13 Des pagi** dan tidak diubah isinya. Nilai yang sudah diputuskan dan terpasang ada di `PANDUAN-DESAIN.md` (lihat bagian 10 "Yang sudah tidak berlaku"). Bila berbeda, panduan yang berlaku. Skill yang akhirnya dipasang: `apple-design` (reviewer) dan skill proyek buatan sendiri `cineva-design` (katalog D1–D24).


Disusun 2026-12-13. Hanya riset: tidak ada repo yang di-clone atau dijalankan, tidak ada file proyek yang diubah. Semua isi dibaca lewat `raw.githubusercontent.com` dan GitHub REST API (baca saja).

Label sumber:
- **[Repo]** dibaca langsung dari file repo hari ini (SKILL.md, DESIGN.md, README, tabel token).
- **[API]** metadata dari GitHub API (bintang, lisensi, tanggal push).
- **[Ringkasan]** simpulan saya dari beberapa sumber; bukan kutipan.
- **[Belum dibaca]** ada di repo tapi tidak dibuka sesi ini.

Konteks: Cineva = aplikasi internal (React/Vite + Tailwind + shadcn). Hampir semua skill "Apple" di bawah ditulis untuk halaman marketing atau aplikasi native; jadi tiap aturan saya tandai seberapa cocok untuk UI kerja internal.

---

## 1. Tabel repo

Bintang dan `pushed_at` dari API pada 2026-12-13. Lisensi = lisensi repo menurut API.

| Repo | Bintang | Lisensi | Isi inti | Cocok untuk Cineva? |
|---|---|---|---|---|
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | ~7.97k | MIT (teks HIG Apple di `references/hig/` **tidak** tercakup MIT, kata NOTICE.md) | Reviewer/pembuat UI berbasis Apple HIG: 5 lensa audit, mode review/perbaikan/build web, tabel token dengan label sumber, skrip kontras, 16 eval | **Ya, paling cocok** (lihat bagian 3 dan 5) |
| [zanwei/design-dna](https://github.com/zanwei/design-dna) | ~2.2k | MIT | Ubah screenshot/URL referensi jadi JSON "Design DNA" (token + gaya + efek), lalu generate UI dari JSON; ada skrip ukur warna dan verifikasi | Sebagian: alur token dan verifikasi, bukan skill-nya |
| [alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) | ~32k | MIT | Skill desain HTML (prototipe, deck, animasi). Gerbang wajib "tiga arah dulu", file gate, loop poles berbasis screenshot | Proses ya, skill utuh tidak (terlalu besar, bahasa Mandarin) |
| [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | ~140k | MIT | 134 file `DESIGN.md` hasil analisis situs merek (Apple, Linear, Stripe, Vercel, Notion, dll.), format YAML token + prosa | Ya sebagai bahan rujukan token; bukan untuk ditiru utuh |
| [bergside/awesome-design-skills](https://github.com/bergside/awesome-design-skills) | ~4.0k | MIT | 67 gaya (`clean`, `minimal`, `glassmorphism`, `enterprise`, ...), tiap gaya punya `SKILL.md` + `DESIGN.md`, dipasang lewat `npx typeui.sh pull` | Tidak: isinya tipis dan generik (lihat bagian 2.5) |
| [anthropics/skills → frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | ~207k (monorepo) | Apache 2.0 (`LICENSE.txt` di folder skill; repo induk tak punya lisensi tingkat repo di API) | Proses "rencana token → kritik rencana → bangun → kritik diri", daftar tanda desain AI generik, aturan penulisan UI | Ya sebagai proses; **sudah terpasang di sesi Claude ini** (`frontend-design:frontend-design`) |
| [ehmo/platform-design-skills](https://github.com/ehmo/platform-design-skills) | ~700 | MIT | 300+ aturan: HIG, Material 3, WCAG 2.2; ada `skills/web/` untuk aksesibilitas web | Opsional: checklist aksesibilitas web |
| [s1gmamale1/apple-design-skills](https://github.com/s1gmamale1/apple-design-skills) | kecil (tidak dicatat) | MIT | 9 skill gaya apple.com, tiap klaim diberi label `[observed]/[documented]/[inferred]/[speculative]`; sumbu "restraint × surface" | Hanya aturan restraint-nya; sisanya untuk halaman marketing |
| Lainnya, **hanya dicatat** [Belum dibaca] | | | justinwetch/HIGAgentSkills (869★, MIT), axiaoge2/Apple-Hig-Designer (MIT), Tsdsj/Apple-Style (HIG + implementasi web), tammo1007/ui-design-minimal (DESIGN.md Liquid Glass, lisensi NOASSERTION), arumwu/design-md-skill (74 DESIGN.md), naplesblue/apple-design-skill (NOASSERTION), yzfly/awesome-design-html (115 desain bertema merek) | |

Catatan kejujuran:
- Angka bintang adalah popularitas, bukan kualitas. Klaim "terbukti paling bagus" pada daftar populer berasal dari pengelola daftar itu sendiri (sudah dicatat di KNOWLEDGE bagian 1).
- Metadata `dickwu/apple-design-skill` agak membingungkan: `NOTICE.md` di dalamnya menyebut dirinya penggabungan "dickwu (basis) + tambahan fork" (build web, tabel token, bahasa Portugis Brasil, skrip kontras). Yang saya baca adalah isi `main` hari ini, jadi nama pemilik dan "fork" tidak bisa saya pisahkan dengan pasti. Cek ulang asal-usulnya sebelum mengutip.

---

## 2. Isi inti per repo

### 2.1 dickwu/apple-design-skill [Repo]

**Bentuk:** `SKILL.md` ~470 baris + `references/` (123 halaman HIG dalam kata-kata Apple, hanya di repo; plugin hanya membawa panduan `liquid-glass.md`, `tokens.md`, `web-build.md`, `cross-platform.md`, `code-audit.md`, `heritage.md`) + `assets/apple-style.css` + `evals/` (16 prompt).

**Cara kerja yang membuatnya berbeda dari skill "bikin cantik":**
- Wajib *baca sebelum mengutip*. Tidak boleh mereview dari ingatan; muat 8-12 file per review (set wajib: accessibility, layout, typography, color, designing-for-ios/macos) lalu 3-6 lagi sesuai isi layar. Setiap temuan menyebut file dan heading, mis. `buttons.md › Style`; kalau tidak ada rujukan, harus diberi label "ini penilaian saya".
- **Lima lensa, berurutan:** (1) aksesibilitas (kegagalan = Critical), (2) konvensi platform, (3) visual dan kerajinan, (4) interaksi, (5) isi dan penulisan. Tingkat keparahan: Critical / High / Medium / Low; peringkat ringkasan diturunkan dari jumlah temuan, bukan dari perasaan.
- **Angka, bukan kata sifat.** Contoh aturannya sendiri: "12 px #AAAAAA di atas putih, 2.3:1, di bawah 4.5:1" lebih baik daripada "sulit dibaca". Perbaikan harus konkret: "teks isi dari #999999 ke #595959 di atas putih, 7.0:1".
- **Tiga pertanyaan kerajinan:** apa satu hal yang akan diingat dari desain ini; apakah ini template (tiga tampilan generik AI saat ini: krem+serif+terakota, near-black+satu aksen neon, koran hairline tanpa radius); sisihkan satu aksesori ("remove one accessory"). Keberanian dihabiskan di satu tempat saja.
- **Delapan prinsip Apple sebagai filter pertama:** Purpose, Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, Delight. Layar yang melanggar prinsip lebih bermasalah daripada layar yang melanggar satu pedoman.

**Angka dan token konkret** (tiap angka di `tokens.md` diberi kelas sumber: *Apple text*, *Computed*, *Skill suggestion*, *Not verifiable here*; saya cantumkan kelasnya):

| Hal | Nilai | Kelas |
|---|---|---|
| Ukuran teks bawaan / minimum iOS | 17pt / 11pt; macOS 13pt / 10pt | Apple text |
| Skala tipe iOS (pt/leading) | Large Title 34/41, Title1 28/34, Title2 22/28, Title3 20/25, Headline 17/22 semibold, Body 17/22, Callout 16/21, Subhead 15/20, Footnote 13/18, Caption1 12/16, Caption2 11/13 | Apple text |
| Kontras | teks ≤17pt butuh 4.5:1; ≥18pt atau tebal 3:1; skill sendiri memakai 4.5:1 untuk semua teks | Apple text + saran skill |
| Target sentuh/klik | iOS 44×44 (min 28×28); macOS 28×28 (min 20×20) | Apple text |
| Hindari bobot Ultralight/Thin/Light untuk teks kecil | | Apple text |
| Spasi | 4, 8, 12, 16, 20, 24, 32 px | Saran skill (Apple tidak memberi skala) |
| Radius | 10, 14, 22 px; aturan konsentris (radius dalam + padding = radius luar) | Saran skill |
| Margin kontainer | 16-20 px | Saran skill |
| Gerak | 0,3-0,4 detik, `cubic-bezier(0.32, 0.72, 0, 1)`; wajib jalan dengan reduced motion | Saran skill |
| Sidebar mulai lebar ≥900 px | | Saran skill |
| Biru sistem `#007aff` + teks putih hanya 4,02:1 | Pakai `--accent-fill #0071ec` (≥4,5:1), teks biru `--accent-text #0062ce` | Dihitung |

**Aturan "tampak bukan Apple" (daftar larangan di `web-build.md`):** bayangan tebal, gradien pelangi/neon, border berwarna tebal, kaca/blur di belakang teks isi, abu-abu di atas abu-abu yang gagal 4,5:1, tab yang hilang atau dinonaktifkan tanpa penjelasan, alert hanya untuk informasi, bobot tipis untuk teks kecil, lebih dari dua tombol prominent per tampilan, animasi panjang yang menunda aksi berikutnya.

**Aturan membangun layar web:** satu atau dua tombol prominent per tampilan (bedakan lewat gaya, bukan ukuran); label tombol diawali kata kerja; dua lapisan (konten memakai latar standar, hanya navigasi/kontrol boleh memakai kaca); pola sistem sebelum pola custom (tab bar bawah di sempit, sidebar + toolbar di lebar); segmented control untuk 2-5 pilihan setara; jangan beri pengguna sakelar terang/gelap sendiri, ikuti sistem; jangan tampilkan warna sebagai satu-satunya sinyal status.

**Langkah verifikasi yang diwajibkan:** hitung kontras tiap pasangan teks di kedua skema warna (rumus campuran alfa, linearisasi sRGB, luminans, rasio ditulis di skill); area klik ≥44px; periksa konsol; lihat dua skema warna dan dua lebar. Ada skrip `contrast.mjs`, tetapi hanya di repo, bukan di plugin.

**Batasan jujur yang ditulis sendiri oleh repo:** nilai heks warna sistem Apple "tidak bisa diverifikasi" (Apple menerbitkannya sebagai gambar); palet di `apple-style.css` adalah pilihan skill, bukan angka Apple. Tidak boleh memakai font SF di web (pakai system font stack) dan tidak boleh memakai logo/nama merek Apple.

**Kekurangan untuk Cineva:** (a) konvensi iOS/macOS (tab bar, menu bar, sheet) hanya sebagian relevan untuk aplikasi web desktop; skill sendiri bilang web "mendapat prinsip dan fondasi, bukan konvensi platform"; (b) banyak teks berbahasa Portugis di asetnya (`exemplo.html`, `pt-br-copy.md`); (c) 123 halaman HIG adalah teks berhak cipta Apple yang tidak ikut lisensi MIT. Kalau dipasang, jangan salin folder `references/hig/` ke proyek; pakai versi plugin yang tidak membawanya.

### 2.2 zanwei/design-dna [Repo]

Tiga fase: (1) skema, (2) analisis referensi jadi JSON, (3) generate dari JSON. JSON punya tiga dimensi: `design_system` (warna, tipografi, spasi, tata letak, bentuk, elevasi, ikon, gerak, komponen), `design_style` (suasana, bahasa visual, komposisi, nada suara) dan `visual_effects` (canvas/WebGL/partikel).

Ide yang layak dicuri:
- **Jangan menebak heks dari mata.** Warna yang "terlihat" bergeser ke palet default (disebut ΔE 10+). Skill menyuruh *mengukur* warna dari file gambar lewat skrip klaster warna, memakai heks hasil ukur apa adanya, lalu memverifikasi hasil build dengan `verify.mjs` yang melaporkan ΔE per warna dan pergeseran cakupan dengan PASS/FAIL. Kalau gagal, perbaiki warna, jangan minta pengguna menilai kemiripan dengan mata.
- **Urutan prioritas saat generate:** warna dan tipografi (80% identitas) → spasi dan tata letak → bentuk dan elevasi → kualitatif → efek → gerak. Peta token → Tailwind sudah ditulis (`primary.hex → --color-primary`, `shape.border_radius → rounded-*`, `elevation.levels → shadow-*`).
- Semua field wajib terisi, tidak boleh string kosong; bila referensi saling bertentangan, catat pola dominan.
- Aset diambil dari sumber asli kalau ada URL, bukan digambar ulang.

Kekurangan: butuh Node + `npm install` + Playwright untuk skrip; isinya ke arah "tiru referensi", yang berisiko untuk Cineva (jangan meniru merek lain). Lihat bagian 5.

### 2.3 alchaincyf/huashu-design [Repo]

Skill ~22 KB berbahasa Mandarin (v3.5.0), cakupan luas: prototipe, deck, animasi, App Store. Bukan untuk aplikasi produksi dengan backend (tertulis sendiri). Yang berguna bagi proses:

- **Gerbang tiga arah, 100%.** Tiap tugas desain baru wajib menampilkan tiga draf *nyata* (bukan hanya deskripsi) lebih dulu, lalu berhenti dan menunggu pilihan pengguna. Bahkan bila gaya/merek sudah ditentukan: "Apple style" hanya mempersempit tafsir, tiga arahnya menjadi tiga tafsir Apple. Enam kandidat dibuat (dua dari "desainer terbaik", dua dari "karya acuan nyata", dua dari undian gaya acak) lalu dipersempit jadi tiga yang paling kuat dan paling berbeda. Satu dari tiga tidak boleh over-the-top. Pengecualian hanya jika pengguna bilang lewati, iterasi pada arah yang sudah dipilih, atau pekerjaan mekanis (tercatat di `direction-approved.md`).
- **"Pinjam satu lapisan, bukan seluruh tubuh."** Dari referensi pinjam mekanismenya (struktur, bentuk data, urutan informasi); warna, font, bahasa bentuk ditumbuhkan ulang dari subjek. Setelah jadi, bandingkan berdampingan dengan acuan; kalau terlihat seperti versi baru dari acuan, ganti lapisan ekspresinya.
- **Fakta dulu (langkah 0).** Menyebut produk/versi/peristiwa nyata → cari dulu, tulis ke `product-facts.md`, tanyakan bila tak ketemu.
- **Mulai dari yang sudah ada:** design system, codebase, produk yang sudah live, aset merek, referensi kesukaan pengguna. "Form five questions" per layar: peran naratif, jarak penonton, suhu visual, kapasitas, motif visual.
- **File gate sebagai bukti proses:** `brand-spec.md`, `direction-approved.md` (berisi kata-kata asli pengguna), `polish-log.md`. "File tidak ada = langkah tidak dilakukan." Pengguna berkata "lanjut" berarti boleh pindah langkah, bukan melompati gate.
- **Loop poles:** `polish.py shot` memotong halaman jadi screenshot per layar pada ukuran asli; buka satu-satu; tulis tiga hal yang paling merusak; perbaiki; potret ulang. Draf arah: 1 putaran. Versi final: minimal 2 putaran, sampai tidak ada lagi tiga hal layak diperbaiki. Dicatat di `polish-log.md`.
- **Lantai keterbacaan yang tidak bisa ditawar:** teks isi web ≥14px, label ≥12px, kontras teks ≥4,5:1; "ruang kosong harus komposisi, bukan ketiadaan isi".
- **Hapus dekorasi template:** label huruf kapital di atas tiap judul, "A · B · C" titik tengah, panah "→" di tombol, 01/02/03 untuk isi yang bukan urutan, gradien ungu, emoji sebagai ikon, kartu bergaris warna di sisi. Dilarang mengarang data/ulasan/logo; kosongkan dengan jujur.
- **Dua jalur kerja:** "lepas" (model kuat memakai penilaian sendiri, bukti satu-satunya: pajang berdampingan dengan acuan) atau "ikuti jejak" (`steady-track.md`: tulis naskah per layar, ubah dari sampel yang sudah bagus, cocokkan checklist) untuk model kecil atau bila skrip memberi sinyal gagal dua putaran.

Kekurangan: sangat berat (skrip Python, folder aset audio/SFX, ketergantungan generator gambar), banyak kemampuan yang tidak relevan untuk aplikasi internal (App Store, Xiaohongshu, MP4), dan dokumen utama berbahasa Mandarin. Ambil prosesnya, jangan pasang skillnya.

### 2.4 VoltAgent/awesome-design-md [Repo]

Repo ini kumpulan file `DESIGN.md`: dokumen teks yang memberi tahu agen desain "tampilan dan nuansa" proyek, sejajar dengan `AGENTS.md` ("cara membangun"). Format: front-matter YAML (token `colors`, `typography`, `rounded`, `spacing`, `components`) diikuti prosa (Overview, Colors, Typography, Layout, Elevation, Shapes, Components, Do's and Don'ts, Responsive, Iteration Guide, Known Gaps). README mencatat 134 entri. Di repo, `README.md` tiap merek hanya menunjuk ke getdesign.md; file `DESIGN.md` utuhnya tetap ada di repo (Apple 37 KB, Linear 24 KB, Stripe 25 KB, Vercel 41 KB, Notion 35 KB).

**Peringatan keandalan:** judul Stripe dan Vercel tertulis "an inspired interpretation of ..." ; ini hasil analisis/tafsiran situs marketing, bukan sistem desain resmi dan bukan sistem produk. Apple punya bagian "Known Gaps" sendiri: tidak ada keadaan validasi/galat form, tidak ada pasangan gelap untuk kartu toko, nilai blur tidak diformalkan. README tidak memuat disclaimer merek dagang yang saya temukan; nama dan estetika tetap milik pemiliknya, jadi jangan menyalin aset (logo, font berlisensi).

**Ringkasan token tiap merek** (dikutip angka dari front-matter masing-masing):

| Merek | Aksen | Kanvas / teks | Radius | Spasi | Tipografi | Ciri/larangan paling berguna |
|---|---|---|---|---|---|---|
| **Apple** (situs marketing) | `#0066cc` (Action Blue), `#0071e3` fokus, `#2997ff` di gelap | `#ffffff`, parchment `#f5f5f7`, ubin gelap `#272729`; teks `#1d1d1f` | 5/8/11/18, pill 9999; ubin penuh lebar tanpa radius | 4/8/12/17/24/32/48, seksi 80 | SF Pro; hero 56px/600/lh 1,07/tracking -0,28; body 17px/400/lh 1,47/-0,374; bobot 300/400/600/700, **tanpa 500** | Satu aksen; bayangan hanya untuk gambar produk (`rgba(0,0,0,.22) 3px 5px 30px`), tidak pada kartu/tombol/teks; tidak ada gradien dekoratif; tekan = `scale(0.95)`; pergantian terang/gelap *adalah* pembatas seksi; body jangan lh <1,47; jangan campur tata bahasa radius |
| **Linear** | lavender `#5e6ad2` (hover `#828fff`) | kanvas `#010102`, panel `#0f1011`/`#141516`/`#18191a`, hairline `#23252a`; teks `#f7f8f8` | 4/6/8/12/16/24 | 4-48, seksi 96 | sans kustom, bobot 500-700, tracking negatif | Satu aksen kromatik, tidak untuk latar kartu; tidak ada gradien atmosferik; tombol tidak pill; jangan `#000` murni sebagai kanvas |
| **Notion** | ungu `#5645d4`, biru tautan `#0075de` (peran terpisah) | navy `#0a1530`; kartu pastel | 4/6/8/12/16/20/24 | 4-40, seksi 48/64/96 | Notion-Sans (berbasis Inter) | Tombol persegi sopan, **bukan pill**; ungu bukan untuk teks isi; tanpa bayangan berat pada kartu dokumentasi |
| **Stripe** | indigo `#533afd` | `#ffffff`, `#f6f9fc`; tinta `#0d253d` | 4/6/8/12/16, pill | 2-64 | Söhne bobot 300, angka `tnum` | Display jangan >300; padding tombol ≥ `8px 16px`; angka uang selalu tabular |
| **Vercel** | tinta `#171717`, tautan `#0070f3` | `#ffffff`, `#fafafa`; hairline `#ebebeb` | 4/6/8/12/16 | 4-96 | geometric sans + mono untuk label teknis | Judul tidak huruf kapital; bobot maks 600; bayangan = offset kecil bertumpuk + cincin hairline; mono bukan untuk paragraf |

**Pelajaran lintas merek** [Ringkasan]: kelimanya sepakat pada (1) satu aksen kromatik; (2) hairline dan perbedaan permukaan, bukan bayangan, sebagai pemisah; (3) tracking negatif pada judul besar; (4) skala spasi 4-48; (5) skala radius kecil 4-16 untuk UI, 9999 hanya untuk aksi; (6) bobot tipis terbatas pada display, bukan teks kecil. Ini selaras dengan lantai yang sudah ada di KNOWLEDGE bagian 2.

**Catatan peringatan untuk Cineva:** angka Apple di sini berasal dari halaman *marketing* (apple.com). Padding 80px antar-ubin, hero 56px, dan ubin penuh lebar adalah bahasa landing page, bukan layar kerja yang padat. Yang boleh diwarisi: aksen tunggal, pemisah tanpa bayangan, body 17px/lh 1,47, bobot tanpa 500 (opsional), radius konsisten, tekan `scale(0.95)`.

### 2.5 bergside/awesome-design-skills [Repo]

67 gaya (nama termasuk `clean`, `minimal`, `glassmorphism`, `enterprise`, `corporate`, `professional`, `claymorphism`, `brutalism`, `bento`, ...). Dipasang lewat `npx typeui.sh pull <gaya>` (menjalankan paket pihak ketiga; tidak saya jalankan). Saya membuka `skills/minimal/SKILL.md`. Isinya **hampir semuanya kerangka generik**: misi "penulis pedoman design system", daftar token ("primary=#0C0C09, secondary=#312C85, surface=#F4F4F1"), spasi 4/8/12/16/24/32, aturan "gunakan token semantik, jaga hierarki, jelaskan state", dan format keluaran (konteks, token, aturan komponen, aksesibilitas, tone, anti-pola, QA checklist). Tidak ada batasan angka yang spesifik gaya selain token awal.

Yang berguna: *template struktur dokumen* untuk menulis pedoman design system (kalau nanti Cineva menulis `DESIGN.md` sendiri), serta kalimat mutu yang baik: "tiap aturan harus terikat pada token, ambang, atau contoh; tiap pernyataan aksesibilitas harus bisa diuji; pasangkan tiap aturan do dengan satu contoh don't". Yang tidak berguna: sebagai sumber arah Apple, tidak ada gaya bernama Apple/HIG di folder yang saya periksa. Tidak direkomendasikan.

### 2.6 anthropics/skills: frontend-design [Repo]

Skill ~9 KB, berlisensi Apache 2.0. Inti:
- **Pegang subjek.** Bila brief tidak menyebut produk, audiens, dan tugas utama, tentukan dan konfirmasi dulu. Pilihan visual berasal dari subjek, bukan dari default.
- **Proses dua lintasan:** (1) rencana ringkas: 4-6 heks bernama, tipografi dan perannya, konsep tata letak (satu kalimat + wireframe ASCII, termasuk perataan), prinsip; (2) **kritik rencana terhadap brief sebelum menulis kode**: "kalau ini rencana yang akan kamu hasilkan untuk produk lain yang mirip, itu default; revisi dan tulis apa yang berubah dan kenapa".
- Lima kelompok tampilan "AI default" untuk dihindari kecuali brief menghendaki: krem+serif+terakota (~`#F4F1EA`, aksen ~`#D97757`, katanya itu aksen interaksi Claude sendiri jadi terbaca sebagai tanda), near-black+satu aksen neon, koran hairline tanpa radius, "kit kartu SaaS" (kartu identik, satu radius untuk semua, bayangan abu `rgba(0,0,0,.1)` yang sama, gradien wash), chrome template (label huruf kapital di atas tiap judul, "A · B · C", " — " berspasi, hitam kebiruan `#0B0B0B/#111`, mono untuk label kecil, "→" di tombol).
- Tipografi: panjang baris <80 karakter; serif diberi line-height sedikit lebih longgar; jangan menandai satu kata di judul dengan miring/warna lain; jangan huruf kapital untuk label; jangan label tipografi tak perlu di atas konten.
- Struktur visual adalah informasi: nomor hanya untuk urutan nyata; garis/pembatas/label harus menyandang makna.
- Gerak: satu momen terorkestrasi, bukan fade-slide-up tiap seksi atau hover di tiap kartu. Gerak yang menjawab aksi pengguna boleh.
- "Lepas satu aksesori" (Chanel): boros keberanian di satu tempat. Lantai kualitas: responsif sampai mobile, fokus keyboard terlihat, reduced motion, kontras, tangkapan layar untuk menilai diri.
- Penulisan UI: CTA menyebut apa yang terjadi ("Simpan perubahan", bukan "Kirim"); satu aksi, satu nama sepanjang alur ("Publish" → toast "Published"); galat menjelaskan apa yang salah dan cara memperbaiki, tidak meminta maaf; layar kosong mengundang aksi; huruf kecil gaya kalimat, aktif, tanpa basa-basi.

---

## 3. Aturan konkret yang bisa dipakai ulang

Dikelompokkan; tiap baris diberi asal. Kolom "Cineva" menandai kecocokan untuk aplikasi internal: ✔ langsung, ◐ sesuaikan, ✘ hanya halaman marketing.

### 3.1 Tipografi

| Aturan | Asal | Cineva |
|---|---|---|
| Teks isi bawaan 17px bila gaya Apple; jangan di bawah 14px untuk isi web, 12px untuk label (UI padat boleh 13-14px) | HIG via dickwu; huashu: isi ≥14, label ≥12 | ◐ |
| Line-height isi ≥ 1,47 untuk gaya Apple; 1,5 umum | Apple DESIGN.md | ✔ |
| Tracking judul besar negatif ≈ -0,28 sampai -0,37px; isi -0,374px di 17px | Apple DESIGN.md | ◐ (khusus font SF) |
| Tidak ada bobot 500; pakai 400/600 (+300 untuk display) | Apple DESIGN.md | ◐ pilihan gaya |
| Bobot Ultralight/Thin/Light dilarang untuk teks kecil | HIG via dickwu | ✔ |
| Display maks 600 (Vercel), maks 300 (Stripe, hanya ukuran besar) | DESIGN.md masing-masing | ✘ kasus merek |
| Angka uang/tabel pakai `tabular-nums` | Stripe DESIGN.md | ✔ |
| Panjang baris < 80 karakter | frontend-design | ✔ |
| Satu atau dua keluarga font; jika dua, harus jelas berbeda | frontend-design | ✔ |
| Judul bukan huruf kapital; label tidak huruf kapital semua | Vercel, frontend-design, huashu | ✔ |
| Jangan menyorot satu kata di judul dengan warna/miring | frontend-design, huashu | ✔ |
| Jangan menanam font sistem di web; pakai system font stack | HIG via dickwu | ✔ |

### 3.2 Warna

| Aturan | Asal | Cineva |
|---|---|---|
| **Satu aksen kromatik.** Warna lain hanya semantik (sukses/peringatan/galat) | Apple, Linear, Notion, Vercel DESIGN.md; apple-design-skills | ✔ |
| Aksen bukan untuk teks isi atau latar besar | Linear, Notion, Stripe | ✔ |
| Terang adalah default; gelap hanya momen yang disengaja | apple-design-skills | ◐ (aplikasi kerja punya mode gelap sungguhan; ikuti sistem) |
| Jangan `#000` murni sebagai kanvas gelap (Linear memakai `#010102`) dan jangan `#0B0B0B`/`#111` sebagai ganti hitam | Linear; frontend-design | ◐ |
| Aksen biru sistem `#007aff` dengan teks putih hanya 4,02:1. Perbaiki: isi tombol `#0071ec`, teks biru `#0062ce` | dickwu tokens.md (dihitung) | ✔ (pelajaran: ukur kontras, jangan percaya "warna merek") |
| Teks sekunder: `rgba(60,60,67,0.73)` terang, `rgba(235,235,245,0.6)` gelap; placeholder `rgba(60,60,67,0.76)` | dickwu (dihitung ≥4,5:1) | ✔ |
| Warna ukuran dari gambar, bukan tebakan mata (ΔE) | design-dna | ◐ (bila ada referensi) |
| Warna tidak boleh jadi satu-satunya sinyal status; sertakan teks atau ikon | HIG, huashu, dickwu | ✔ |

### 3.3 Spasi, bentuk, elevasi

| Aturan | Asal | Cineva |
|---|---|---|
| Skala spasi 4/8/12/16/20/24/32 (UI), 48/64/80/96 hanya antar-seksi marketing | dickwu (saran), DESIGN.md | ✔ UI saja |
| Skala radius kecil 4/6/8/12/16, pill 9999 hanya untuk aksi/chip | Linear, Notion, Stripe, Apple | ✔ |
| Aturan konsentris: radius dalam = radius luar − jarak | dickwu (Apple text untuk Live Activities, diterapkan ke web = saran) | ✔ |
| Jangan campur tata bahasa radius (satu skala per layar) | Apple, Vercel DESIGN.md | ✔ |
| **Tanpa bayangan pada kartu/tombol/teks.** Pemisah = perbedaan permukaan + hairline | Apple, Linear, Notion | ✔ |
| Bila perlu elevasi: offset kecil bertumpuk + cincin hairline, bukan satu bayangan tebal | Vercel DESIGN.md | ◐ |
| Jangan "kartu di dalam kartu"; jangan memotong isi jadi kartu identik | huashu, Hallmark, frontend-design | ✔ |
| Kaca/blur hanya untuk lapisan fungsional mengambang (nav, sheet, popover), tidak di belakang teks isi | HIG Materials via dickwu; apple-design-skills | ✔ |
| Blur khas bar: `saturate(180%) blur(20px)` | Apple DESIGN.md (catatan "tidak diformalkan") | ◐ |
| Hairline: `#e0e0e0` / `#f0f0f0` terang (Apple), `#23252a` gelap (Linear) | DESIGN.md | ◐ |

### 3.4 Kontrol dan interaksi

| Aturan | Asal | Cineva |
|---|---|---|
| Target klik/sentuh 44×44 (iOS); desktop 28×28, minimum 20×20 | HIG via dickwu | ◐ pakai 32-36 desktop, 44 layar sentuh |
| Satu atau dua tombol prominent per tampilan; bedakan lewat gaya, bukan ukuran | dickwu web-build | ✔ |
| Label tombol diawali kata kerja; satu aksi satu nama sepanjang alur | dickwu, frontend-design | ✔ |
| Tekan = `scale(0.95)` (Apple) atau 0.97 (Emil, KNOWLEDGE §9); durasi 100-160ms | Apple DESIGN.md; KNOWLEDGE | ✔ |
| Gerak transisi sheet/modal 0,3-0,4s, `cubic-bezier(0.32,0.72,0,1)`; layar utilitas ≤300ms | dickwu; apple-design-skills | ✔ |
| Reduced motion harus tetap berfungsi | dickwu, frontend-design | ✔ |
| Segmented control untuk 2-5 pilihan setara | dickwu | ✔ |
| Alert hanya untuk hal langka; umpan balik hidup di antarmuka; destruktif = peringatan + Batal, sisanya Undo | dickwu Lensa 4 | ✔ |
| Jangan beri pengguna sakelar terang/gelap khusus aplikasi; ikuti sistem | dickwu (Apple text `dark-mode.md`) | ◐ keputusan produk |
| Tab/menu tidak disembunyikan atau dinonaktifkan tanpa penjelasan | dickwu | ✔ |
| Tampilkan sesuatu seketika saat memuat; progres tertentu bila bisa | dickwu Lensa 4 | ✔ |

### 3.5 Isi dan anti-slop

| Aturan | Asal | Cineva |
|---|---|---|
| Galat: apa yang salah + cara memperbaiki, tanpa permintaan maaf; layar kosong mengundang aksi | dickwu, frontend-design | ✔ |
| Tidak ada data/testimoni/logo karangan | huashu, Hallmark | ✔ |
| Nomor 01/02/03 hanya untuk urutan nyata | frontend-design, huashu | ✔ |
| Tidak ada label huruf kapital di atas tiap judul, titik tengah "A · B · C", "→" di tombol | frontend-design, huashu | ✔ |
| Tidak ada gradien dekoratif, emoji sebagai ikon, gradien teks di tiap judul | semua | ✔ |
| Ikon satu keluarga, berat goresan cocok dengan teks di sebelahnya; tidak ada SF Symbols di web | dickwu | ✔ |
| Lepas satu aksesori; boros "keberanian" di satu tempat | frontend-design, dickwu | ✔ |

### 3.6 Tiga pertanyaan cepat sebelum mengirim (digabung) [Ringkasan]

1. Hapus elemen ini: kehilangan makna atau hanya dekorasi? (apple-design-skills, dickwu)
2. Apakah tetangga di kategori sama akan menghasilkan kombinasi yang persis ini? Jika ya, ubah satu keputusan. (Hallmark "mirror test", sudah di KNOWLEDGE §9)
3. Dapatkah rasio kontras tiap pasangan teks disebutkan dengan angka? (dickwu)

---

## 4. Proses kerja terbaik (mengurangi revisi)

Gabungan dari dickwu, huashu, design-dna, frontend-design, apple-design-skills [Ringkasan]. Penyebab utama revisi berulang di sumber-sumber ini sama: (a) agen langsung membangun tanpa arah yang disetujui; (b) tebakan warna/ukuran dari ingatan; (c) tidak ada pengukuran; (d) tidak melihat hasil sendiri.

```
BRIEF → ARAH → TOKEN → BANGUN → VERIFIKASI → REVISI TERBATAS
```

**0. Brief dan fakta (5 menit)**
- Tulis satu kalimat: *siapa pengguna, satu tugas layar ini, tindakan terpenting*; sebut hal yang paling khas (frontend-design, dickwu langkah 1).
- Cari yang sudah ada dulu: komponen shadcn yang sudah dipakai, token Tailwind yang sudah ada, layar yang sudah disukai pengguna (huashu: "mulai dari yang sudah ada").
- Fakta (nama kolom, status, kebijakan) tidak boleh diinferensi; tanyakan atau tulis sebagai pertanyaan (huashu langkah 0, Hallmark).

**1. Arah: tiga pilihan nyata, lalu berhenti**
- Buat **tiga** arah yang benar-benar berbeda untuk layar utama (bukan tiga tema warna), tiap arah berupa draf nyata (HTML/screenshot atau wireframe ASCII), bukan hanya kalimat. Untuk gaya Apple: tiga *tafsir* Apple, mis. (A) terang, kerapatan rendah, hierarki lewat tipografi; (B) terang dengan sidebar + toolbar gaya macOS; (C) padat bergaya alat kerja (Linear-like) dengan aksen tunggal. (huashu: gerbang tiga arah; frontend-design: wireframe ASCII + prinsip)
- **Berhenti dan minta pengguna memilih**, catat jawabannya (kata asli) dalam `direction-approved.md`. Ini langkah yang paling mengurangi revisi, karena revisi terbesar biasanya "bukan ini yang saya maksud".
- "Pinjam satu lapisan, bukan seluruh tubuh": dari referensi (Apple, Linear) ambil mekanisme dan token struktur, bukan warna dan identitas.

**2. Token: tulis dulu, sebelum satu baris komponen**
- Format `DESIGN.md` / `tokens.css` dengan: 4-6 warna bernama + peran, terang dan gelap; skala tipe; skala spasi; skala radius; elevasi; gerak (frontend-design: "rencana ringkas"; Apple/Linear DESIGN.md: pola YAML + prosa).
- **Beri label sumber tiap angka:** "dari kode proyek / dihitung / saran saya / belum terverifikasi" (dickwu `tokens.md`). Ini membuat revisi berikutnya mengubah satu sumber, bukan berdebat.
- **Kritik rencana sebelum membangun:** "apakah ini rencana yang akan saya buat untuk produk lain?" (frontend-design). Jika ya, ubah dan tulis perubahannya.
- Hitung kontras pasangan teks sekarang, bukan nanti (dickwu `web-build › Verify`).
- Jika ada referensi gambar: ukur warna, jangan lihat dengan mata (design-dna).

**3. Bangun**
- Layar paling penting dulu, nilai sendirian (Hallmark: hero dulu), baru layar lain.
- Komponen sistem dulu (shadcn), custom bila perlu; pola dua lapisan: konten + lapisan fungsional (dickwu).
- Semua keadaan: default, hover (hanya di perangkat hover), fokus-terlihat, tekan, nonaktif, memuat, kosong, galat.

**4. Verifikasi dengan screenshot (bukan keyakinan)**
- Render di **dua lebar** (mis. 1440 dan 375, atau lebar kerja nyata Cineva) dan dua skema warna; potret per layar pada ukuran asli (huashu `polish.py shot`).
- Buka tiap screenshot, tulis **tiga hal yang paling merusak**, perbaiki, potret ulang. Draf: 1 putaran; final: 2 putaran, maksimal 2-3 (taste-skill, KNOWLEDGE bagian 1).
- Cek konsol, fokus keyboard, area klik ≥ batas, kontras tiap pasangan dengan angka.
- Kalau ada referensi: bandingkan berdampingan; skor warna (ΔE) bila tersedia (design-dna `verify.mjs`).
- Jalankan "restraint pass": satu efek dibuang sejak draf pertama? satu aksen? tanpa kartu di dalam kartu?

**5. Laporan dan revisi terbatas**
- Laporkan: apa yang diterapkan dengan rujukan (token/aturan), apa yang pilihan saya (label "saran"), apa yang belum dapat diverifikasi.
- Revisi pengguna: ubah **token atau aturan**, bukan satu layar; lalu terapkan ulang ke semua layar. Ini mengurangi "perbaiki di sini, rusak di sana".
- Setelah arah dipilih, iterasi tidak memerlukan gerbang tiga arah lagi (huashu: pengecualian untuk iterasi pada arah terpilih).

Artefak proses yang layak dibuat per fitur (ringan): `direction-approved.md` (pilihan pengguna), `DESIGN.md`/`tokens` (token + larangan), `polish-log.md` (tiga hal terburuk per putaran).

---

## 5. Rekomendasi pemasangan

### Rekomendasi utama: pasang **dickwu/apple-design-skill** versi **plugin**, dalam mode review, dengan syarat

Alasan:
1. Satu-satunya yang menuntut *angka dan bukti*: label sumber untuk tiap token, kontras dihitung, "angka, bukan kata sifat", dan format laporan dengan tingkat keparahan. Ini yang paling langsung mengurangi putaran revisi.
2. Lisensi MIT; pertimbangan hak cipta: pakai **versi plugin** (tidak membawa teks HIG Apple, hanya membawa panduan dan tabel token).
3. Ada `web-build.md` + `apple-style.css` yang berisi token terang/gelap dan komponen yang bisa dipetakan ke CSS variables shadcn.
4. Ada 16 eval untuk membandingkan jawaban dengan dan tanpa skill (berguna bila Cineva ingin membuktikan skill benar-benar membantu).

Syarat dan peringatan:
- Gunakan sebagai **reviewer dan sumber token**, bukan generator gaya mutlak: skill sendiri menulis bahwa web dapat "prinsip dan fondasi, bukan konvensi platform". Jangan paksa tab bar bawah, menu bar macOS, dll. pada aplikasi web Cineva.
- Ganti aksen Apple dengan aksen merek Cineva dan **jalankan ulang hitung kontras** (skill sendiri mengizinkan ini di `web-build` langkah 3).
- Dokumen utamanya berbahasa Inggris dan aset contoh/`pt-br-copy.md` berbahasa Portugis; Cineva berbahasa Indonesia, jadi tulis aturan salin UI sendiri atau tambahkan `id-copy.md`.
- Skrip kontras `contrast.mjs` hanya ada di repo, tidak di plugin; di plugin kontras dihitung manual dengan rumus di `web-build.md`. Kalau ingin skrip itu, **baca dulu** lalu salin bagian yang diperlukan, jangan jalankan paket pihak ketiga tanpa meninjau.
- Verifikasi sebelum memasang: asal-usul repo (fork atau asli, lihat catatan bagian 1), dan bahwa plugin memang tidak membawa teks HIG.

### Rekomendasi pendamping (tanpa memasang repo baru)

1. **frontend-design** (Anthropics, Apache 2.0): sudah terpasang di lingkungan ini. Gunakan proses dua lintasannya (rencana token → kritik → bangun) sebagai langkah standar dan sumber daftar anti-slop.
2. **Tulis `DESIGN.md` Cineva sendiri**, memakai format awesome-design-md (YAML token + prosa Do/Don't + Known Gaps). Isi dari (a) token yang sudah ada di `tailwind.config` / CSS variables proyek, (b) aturan di bagian 3 yang ditandai ✔, (c) larangan khas Cineva. Ini lebih murah dan lebih tepat daripada memasang gaya merek lain. Pinjam *struktur* dari Apple/Linear, bukan identitasnya.
3. **Proses huashu** (tiga arah → gate → loop poles) cukup ditiru sebagai checklist; **jangan** memasang skill huashu (berat, banyak fitur tidak relevan, dokumen Mandarin).
4. **design-dna**: pakai idenya (ukur warna, verifikasi ΔE) hanya bila Cineva akan *meniru tampilan dari screenshot referensi*. Bukan prioritas.

### Tidak direkomendasikan
- **bergside/awesome-design-skills**: isi generik dan tipis, ketergantungan CLI pihak ketiga (`npx typeui.sh`).
- **s1gmamale1/apple-design-skills**: bagus untuk *halaman marketing* gaya apple.com (scrollytelling, kaca, bento); hanya ambil bagian "restraint" (di tabel bagian 3). Kebanyakan efeknya salah untuk alat kerja internal.
- **VoltAgent DESIGN.md Apple/Linear/Stripe/Vercel/Notion**: gunakan sebagai bahan rujukan, bukan untuk disalin: tafsiran situs marketing, bukan sistem resmi, serta ada risiko menyalin identitas merek lain.

### Urutan langkah bila disetujui
1. Pengguna memilih apakah plugin dickwu dipasang (saya tidak memasang apa pun di sesi riset ini).
2. Tulis `DESIGN.md` Cineva dari proyek yang ada.
3. Uji sebelum-sesudah dengan 2-3 layar nyata Cineva: satu putaran tanpa skill, satu dengan skill; bandingkan jumlah revisi.

---

## 6. Celah dan hal yang tidak saya verifikasi

- `references/hig/*` milik dickwu (123 halaman), `heritage.md`, `cross-platform.md`, `code-audit.md`: tidak dibuka. Hanya `SKILL.md`, `tokens.md`, `web-build.md`, sebagian `liquid-glass.md` dan `apple-style.css`, serta `NOTICE.md` yang dibaca.
- Skrip (`contrast.mjs`, `measure-colors.mjs`, `verify.mjs`, `polish.py`, `ref_card.py`) **tidak dijalankan dan tidak ditinjau kodenya**; klaim kerjanya berasal dari dokumentasi.
- `huashu-design`: dibaca ~16 KB dari 22 KB SKILL.md; folder `references/` (`directions.md`, `polish-loop.md`, `design-styles.md`, dll.) tidak dibuka.
- awesome-design-md: hanya lima DESIGN.md yang dibaca (sebagian: bagian token dan Don't). Tidak dicocokkan dengan situs aslinya; angka Apple/Linear/Stripe/Vercel/Notion adalah klaim analisis repo.
- bergside: hanya `skills/minimal/SKILL.md` dibaca; gaya lain tidak dilihat, jadi "generik" adalah kesan dari satu sampel plus README.
- ehmo/platform-design-skills dan s1gmamale1/apple-design-skills: hanya sebagian SKILL.md/README yang dibaca (±6 KB dari ±39 KB untuk ehmo/web).
- Repo hasil pencarian yang hanya dicatat (tabel bagian 1, baris terakhir) belum dibuka isinya; lisensi NOASSERTION berarti belum jelas.
- Seluruh angka Apple (17px, 44pt, 0,3-0,4s, dst.) adalah klaim repo atau teks HIG yang disalin repo, belum dicocokkan ke developer.apple.com.
- Bintang dan tanggal dari API pada 2026-12-13; sebagian repo sangat baru (aktif), jadi isi bisa berubah.
- Pencarian "SKILL.md apple human interface" lewat API tidak mengembalikan hasil; hasil pencarian GitHub terbatas pada 8 teratas per kueri.
