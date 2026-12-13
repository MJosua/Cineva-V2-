# 04 — Desain Aplikasi/Program (bukan landing page)

> **Status (13 Des 2026, malam):** berkas ini adalah **bukti riset/audit per 13 Des pagi** dan tidak diubah isinya. Nilai yang sudah diputuskan dan terpasang ada di `PANDUAN-DESAIN.md` (lihat bagian 10 "Yang sudah tidak berlaku"). Bila berbeda, panduan yang berlaku. Yang berubah: tombol bukan kapsul, kartu selalu punya shadow terlihat, dan kartu entitas diberi warna identitas (Album).


Riset untuk Cineva (aplikasi internal: form dinamis, kanban job, approval, dashboard KOL/konten). Fokus: densitas, tabel, sidebar, struktur halaman. UX umum sudah ada di `KNOWLEDGE-UI-UX-PSIKOLOGI.md` dan `STANDAR-MOBILE-RESPONSIVE.md` (tidak diulang).

**Label keyakinan angka** (dipakai di seluruh dokumen):
- **[V]** = terverifikasi dari halaman resmi/kode sumber lewat pencarian sesi ini.
- **[K]** = dari pengetahuan umum saya tentang sistem tsb, belum dicek ulang di sesi ini. Perlakukan sebagai titik awal, bukan fakta mutlak.
- **[R]** = rekomendasi saya untuk Cineva (turunan, bukan kutipan sumber).

Sumber utama: Apple HIG ([sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars), [lists & tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables), [toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)), [Linear: how we redesigned the UI](https://linear.app/now/how-we-redesigned-the-linear-ui), [Linear: a design reset](https://linear.app/now/a-design-reset), [Linear: calmer interface 2026](https://linear.app/changelog/2026-03-12-ui-refresh), [Carbon data table](https://carbondesignsystem.com/components/data-table/style), [Material data tables](https://m2.material.io/components/data-tables), [Material density](https://material.io/design/layout/applying-density.html), [shadcn sidebar](https://ui.shadcn.com/docs/components/sidebar), [NN/g data tables](https://nngroup.com/articles/data-tables), [Stripe accessible color systems](https://stripe.com/blog/accessible-color-systems).

---

## 1. Prinsip: aplikasi vs marketing

*Sumber: Linear redesign posts, NN/g data tables, HIG toolbars/sidebars; sintesis saya [R].*

| Aspek | Landing/marketing | Aplikasi kerja (Cineva) |
|---|---|---|
| Tujuan | Membujuk, sekali lihat | Dipakai 100x/hari, harus cepat dan tidak melelahkan |
| Hirarki | Satu hero, banyak ruang kosong | Banyak objek setara; hirarki lewat **bobot teks & warna netral**, bukan ukuran raksasa |
| Densitas | Longgar (ruang = kesan mewah) | Padat tapi **terstruktur** (ruang dipakai untuk menyelamatkan pemindaian, bukan hiasan) |
| Tipografi | Display 48–96px | UI 13–14px, judul halaman paling besar ±20–24px |
| Warna | Aksen berani, gradien, gambar | Netral dominan, **warna = makna** (status, aksi utama, error) |
| Gerak | Animasi dekoratif | Transisi 100–200ms yang menjelaskan perubahan state; tanpa animasi masuk berulang |
| Keberhasilan | Konversi | Waktu selesai tugas, error rendah, tidak perlu mencari |

Prinsip inti yang konsisten di Linear/Apple/Carbon:
1. **Konten adalah bintangnya, chrome mundur.** Linear menyebut tujuan redesign 2024 adalah memperbaiki hierarki, keseimbangan, dan densitas ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)); refresh 2026 menekankan batas yang lebih lembut dan kontras pemisah yang diturunkan ([changelog](https://linear.app/changelog/2026-03-12-ui-refresh)). Komentar pihak ketiga menyebut sidebar sengaja diredupkan agar "memudar ke persepsi tepi" (belum dicek di teks Linear sendiri → anggap indikatif).
2. **Konsisten di seluruh tipe tampilan.** Tim Linear menguji keputusan di semua jenis view (list, board, split) agar tidak ada yang "nyempil".
3. **Satu aksi utama per layar**, sisanya sekunder/menu. (HIG toolbars: toolbar bertindak pada konten tampilan; jangan jejali item.) [K]
4. **Pengguna kerja, bukan tamu**: dukung keyboard, pencarian cepat (⌘K), state tersimpan (filter, kolom, urutan) [K].
5. **Tabel besar punya dua janji** (NN/g): pengguna selalu tahu apa yang dilihat (header/ konteks tetap terlihat), dan data yang perlu dibandingkan berdekatan ([NN/g](https://nngroup.com/articles/data-tables)). Empat tugas tabel: temukan record, bandingkan, lihat/edit satu baris, aksi pada record.

---

## 2. Tabel angka konkret

### 2.1 Tinggi baris tabel per densitas

| Densitas | Tinggi baris | Sumber |
|---|---|---|
| Ekstra kecil / compact | **24px** | Carbon (xs) [V] |
| Kecil | **32px** | Carbon (sm) [V] |
| Sedang | **40px** | Carbon (md) [V] |
| Besar/default | **48px** | Carbon (lg, default) [V] |
| Tall (Carbon v10 lama) | 64px — tidak ada di docs terbaru | Carbon v10 [V, usang] |
| Baseline Material | **52dp** baris, **56dp** header | Material data tables [V] |
| Skala densitas Material | tiap langkah = −4dp tinggi komponen | Material density [V] |
| Material 1 lama | 48dp baris | [V, usang] |
| Linear/Stripe/Vercel (praktik) | ± 32–40px untuk list padat; 44–52px untuk tabel "nyaman" | pengamatan umum [K] |

**Rekomendasi Cineva [R]:** tiga mode, default **40px** untuk tabel operasional (Carbon md); **48px** untuk tabel yang berisi avatar/2 baris teks (KOL + nama + handle); **32px** hanya opsi "Padat" yang diaktifkan pengguna. Pada mobile/touch, minimum 44px (lihat STANDAR-MOBILE, jangan ikut 24/32px). Header tabel 36–40px, sticky.

### 2.2 Tipografi UI

| Peran | Ukuran / bobot | Sumber |
|---|---|---|
| Teks isi UI, tabel, form | **13–14px** (Carbon productive body 14px; Linear sekitar 13px; shadcn default `text-sm` = 14px) | Carbon/shadcn [K], Linear [K] |
| Teks sekunder/caption/metadata | 12px (maks. turun ke 11px untuk badge uppercase) | [K] |
| Judul halaman | 20–24px, semibold | [R] |
| Judul seksi/kartu | 14–16px, medium/semibold | [R] |
| Angka KPI | 24–32px, semibold, `tabular-nums` | [R] |
| Input teks di mobile | **16px** (mencegah auto-zoom iOS) | perilaku iOS Safari [K] |
| Font | Sistem/Inter; Linear memakai Inter (+Inter Display untuk judul) | [Linear](https://linear.app/now/how-we-redesigned-the-linear-ui) [V] |
| Apple sistem | SF Pro; body macOS default 13pt | HIG [K] |

Aturan: **13–14px di desktop, 16px di input mobile.** Jangan campur dengan skala marketing (tidak ada `text-4xl` di dalam app shell).

### 2.3 Sidebar & toolbar

| Item | Nilai | Sumber |
|---|---|---|
| Tinggi baris sidebar macOS | small **24pt**, medium **28pt**, large **32pt** | Apple HIG sidebars [V] |
| Lebar sidebar app web (praktik) | **240–280px**; shadcn default **16rem = 256px**, ikon-saja **3rem = 48px**, mobile sheet **18rem = 288px** | shadcn sidebar.tsx [V] |
| Lebar sidebar macOS tipikal | 200–260pt, bisa diseret | [K] |
| Panel inspector/detail kanan | 320–400px | praktik Apple/Linear [K] |
| Tinggi toolbar | 44–56px web; Carbon toolbar tabel 32px atau 48px (cocok densitas baris) | Carbon [V] |
| Header halaman (breadcrumb + judul + aksi) | 56–64px | [R] |
| Sidebar item | tinggi 32–36px desktop, ikon 16px, teks 13–14px | [R] dari HIG medium 28pt + Linear |

### 2.4 Spasi, radius, kontainer [R, selaras skala 4px Carbon/Material/Tailwind]

| Token | Nilai |
|---|---|
| Grid dasar | 4px (Tailwind `1`), kelipatan 8 untuk blok besar |
| Padding sel tabel | 8–12px vertikal tergantung densitas, 12–16px horizontal |
| Padding kartu | 16px (padat) / 20–24px (lapang) |
| Jarak antar field form | 16px; antar grup 24–32px |
| Jarak antar seksi halaman | 24–32px |
| Padding halaman | 24px desktop, 16px mobile |
| Lebar konten form | maks **640–720px** (satu kolom), 2 kolom hanya untuk field pendek |
| Radius | kontrol 6–8px, kartu 10–12px, modal 12–16px (Apple membulat; jangan campur 3 radius berbeda di satu tampilan) |
| Border | 1px, netral transparan (mis. `border-black/8%`) — bukan abu pekat |

### 2.5 Status badge & warna

| Hal | Aturan | Sumber |
|---|---|---|
| Status | **Titik berwarna 6–8px + label teks**, atau pill dengan latar tint 10–15% + teks gelap; jangan hanya warna | Carbon status pattern, WCAG [K] |
| Jumlah status warna | 4 semantik: sukses, peringatan, error, info + netral | [K] |
| Kontras teks | ≥ 4.5:1 (teks), ≥ 3:1 (ikon besar/UI); palet dibangun di ruang warna perseptual agar rasio terjaga | Stripe [V], WCAG |
| Badge | tinggi 20–24px, teks 11–12px medium, radius penuh atau 6px | [R] |

### 2.6 Jumlah aksi

| Konteks | Batas | Sumber |
|---|---|---|
| Aksi utama per layar/header | **1** tombol primary | [R], Carbon/Apple prinsip |
| Aksi sekunder terlihat di toolbar | 2–3, sisanya di menu "⋯" | HIG toolbars (item banyak = sulit tahu yang muat) [V] |
| Aksi per baris tabel | 1 aksi cepat + menu "⋯"; muncul saat hover/fokus (tetap bisa diakses keyboard/touch) | [R] |
| Filter terlihat | 3–4 chip; sisanya di "Filter lainnya" | [R] |
| Kolom tabel default | 5–7; sisanya tersembunyi (pemilih kolom) | NN/g: urutan menurut kepentingan, terkait berdekatan [V parsial] |

---

## 3. Pola per jenis layar

### 3.1 List/tabel (job, KOL, konten)
Struktur vertikal: **Header halaman** (judul + 1 aksi utama) → **Bar filter** (search + chip filter + kontrol tampilan) → **Konten** (tabel) → **Paginasi/infinite**.
- Search di kiri bar filter, lebar ≥ 280px; filter berupa chip yang bisa dihapus satu per satu; tombol "Reset".
- Baris: kolom pertama = identitas (nama, avatar kecil, tautan), status sebagai badge, angka rata kanan + `tabular-nums`, tanggal relatif dengan tooltip absolut [K].
- Header sticky; kolom identitas sticky di kiri jika tabel lebar.
- Seleksi massal: checkbox kolom pertama → bar aksi massal menggantikan header sementara (pola Carbon batch actions) [K].
- Klik baris → buka detail (panel samping/halaman), bukan modal.
- Banding antar baris: zebra opsional dan hanya untuk tabel lebar (HIG: alternating rows membantu melacak nilai antar kolom) [V].
- Mobile: tabel jadi daftar kartu 2–3 baris (identitas, status, 1–2 metadata), lihat STANDAR-MOBILE.

### 3.2 Detail
- Header: breadcrumb → judul + badge status → aksi (1 primary).
- Dua area: **konten utama** (kiri, ≤ 720px untuk teks/form) + **panel properti/inspector** (kanan 320–360px: status, assignee, tanggal, tag). Inspector = info tambahan yang bisa disembunyikan (HIG/macOS inspector) [V].
- Aktivitas/komentar di bawah, bukan tab tersendiri kalau jarang.
- Properti inline-edit (klik → ubah) daripada tombol Edit global, bila risiko rendah [K Linear].

### 3.3 Form panjang (form dinamis Cineva)
- **Satu kolom**, label di atas field, lebar ≤ 640–720px; kelompokkan jadi seksi dengan judul (14–16px semibold) dan deskripsi pendek.
- Maks ±7 field terlihat per seksi; seksi bisa collapsible atau memakai stepper jika > 3 seksi dan bersifat berurutan.
- Validasi inline saat blur, ringkasan error di atas hanya saat submit gagal; pesan menyebut cara memperbaiki.
- **Bar aksi sticky di bawah**: Simpan (primary) + Batal; indikator "perubahan belum disimpan"; autosave draft untuk form panjang.
- Field wajib: tandai yang *opsional*, bukan yang wajib, bila mayoritas wajib [R].
- Form dinamis: render komponen sesuai tipe, jaga **ritme spasi konsisten** (jarak field sama apa pun tipenya) → ini paling cepat membuat form terlihat "rapi dan mahal".

### 3.4 Dashboard
- Kerangka: **baris KPI (3–5 kartu)** di atas → **1–2 grafik utama** → **tabel ringkas/daftar perhatian**. NN/g/F-pattern: info penting di kiri atas [K, via sumber sekunder].
- Kartu KPI: label 12–13px abu, angka 24–32px, delta kecil dengan ikon panah + warna + teks (bukan warna saja), sparkline opsional.
- Filter global (rentang tanggal, brand/channel) di header, berlaku ke semua kartu; tampilkan filter aktif.
- Batasi ±6–8 widget per layar; tiap widget menjawab satu pertanyaan dan bisa di-drill ke daftar.
- Grafik: panjang/posisi lebih akurat dibanding area/lingkaran; pie ≤ 4–5 irisan; sumbu & grid halus (NN/g via sumber sekunder) [K]. Pakai skill `dataviz` saat membangun.
- Peringatan/aksi yang butuh perhatian ("3 approval menunggu") di atas lipatan, bukan terkubur.

### 3.5 Kanban (job marketplace)
- Kolom lebar tetap **272–320px**, scroll horizontal; header kolom: nama status + jumlah + tombol tambah [K].
- Kartu: judul (maks 2 baris), 1–2 metadata (brand, due date), avatar assignee kecil, badge prioritas; **tinggi kartu ringkas** (±72–112px). Jangan jejalkan lebih dari 4 elemen.
- Drag: kartu terangkat (shadow halus + sedikit skala), slot tujuan jelas; sediakan alternatif non-drag (menu "Pindahkan ke…") untuk keyboard/mobile.
- Klik kartu → panel samping/detail, bukan modal penuh.
- Penghitung WIP / batas per kolom bila relevan; kolom kosong punya empty state ringan.
- Mobile: satu kolom per layar dengan tab/segmented control status (jangan paksa scroll horizontal).

### 3.6 Approval
- Layout master–detail: **antrian di kiri** (urut prioritas/umur) + **detail dan keputusan di kanan**; atau daftar → halaman detail di mobile.
- Detail menampilkan ringkasan apa yang diminta di atas (siapa, apa, nilai, tenggat), lalu bukti/lampiran, lalu riwayat.
- Bar keputusan sticky: **Setujui** (primary) | **Tolak/Minta revisi** (sekunder); tolak **wajib alasan** (komentar). Aksi destruktif tidak berwarna merah solid besar kecuali final.
- Tampilkan rantai persetujuan (stepper kecil: siapa sudah/ belum) dan SLA/umur permintaan.
- Konfirmasi hanya untuk aksi tak terbalik; selain itu pakai toast + **Undo** (5–8 detik).

### 3.7 Modal / sheet / state kosong-loading-error
- **Dialog** hanya untuk keputusan singkat/konfirmasi (lebar 400–480px). **Sheet samping** (420–560px) untuk edit/detail sedang. **Halaman penuh** untuk form panjang. Hindari modal di atas modal.
- **Loading**: skeleton yang meniru bentuk konten (baris tabel, kartu), bukan spinner layar penuh; spinner hanya untuk aksi tombol. Tampilkan skeleton bila > ~300ms.
- **Empty state**: ikon/ilustrasi kecil monokrom + 1 kalimat penjelasan + 1 CTA; bedakan "belum ada data" vs "tidak ada hasil filter" (yang kedua tawarkan Reset filter).
- **Error**: pesan lokal dekat sumber (banner di atas tabel/kartu, bukan alert global), bahasa manusia, tombol Coba lagi; jangan hilangkan data yang sudah ada.
- Toast: pojok bawah/kanan, otomatis hilang 4–6 detik, selalu ada alternatif persisten untuk error penting.

---

## 4. Membuat tampilan "tenang & premium ala Apple" di aplikasi padat data

*Sumber: Linear posts [V], HIG [V/K], Stripe color [V]; sisanya sintesis saya [R].*

1. **Redam chrome, bukan data.** Sidebar, border, dan header dibuat kontras rendah; area konten dan angka yang paling tajam. (Linear: batas lebih lembut, pemisahan halus, sidebar mundur.)
2. **Pemisah dengan permukaan, bukan garis.** Gunakan perbedaan latar 1–3% + border 1px semi-transparan, bukan kotak berbingkai di mana-mana. Hindari kartu bersarang (kartu dalam kartu).
3. **Palet netral hangat + satu aksen.** Netral 90% (putih / abu sangat terang; dark: abu sangat gelap, bukan hitam murni). Aksen satu warna (mis. biru/indigo) hanya untuk aksi utama, fokus, seleksi. Linear membangun tema dari tiga variabel (base, accent, contrast) di ruang LCH → semua turunan konsisten ([Linear](https://linear.app/docs/custom-themes) [V]). Stripe: palet perseptual agar kontras terjamin ([Stripe](https://stripe.com/blog/accessible-color-systems) [V]).
4. **Warna status disaturasi rendah.** Pakai tint latar + teks tua, bukan blok solid cerah. Merah solid disimpan untuk aksi destruktif final.
5. **Tipografi: sedikit ukuran, banyak kontras bobot.** Hanya 4–5 gaya (12/13/14/16/20-24). Bobot 400/500/600. Teks sekunder lewat warna abu (≥ 4.5:1), bukan ukuran kecil sekali. Angka `tabular-nums`, rata kanan.
6. **Radius & bayangan Apple.** Radius 8–12px konsisten; bayangan hanya untuk elemen melayang (popover, modal, drag) — lembut, berlapis, opasitas rendah. Kartu statis cukup border.
7. **Ritme spasi 4/8.** Ruang napas diletakkan di *antar-grup*, bukan antar-elemen; elemen sekelompok rapat. Ini yang memberi kesan "tenang" tanpa membuang densitas.
8. **Gerak halus & fungsional.** 120–200ms ease-out untuk hover, buka sheet, pindah kartu; hormati `prefers-reduced-motion`. Tidak ada animasi saat tabel dimuat.
9. **Material kaca (vibrancy) hemat.** Efek blur ala Apple/Linear Liquid Glass hanya untuk lapisan melayang (sidebar mengambang, toolbar sticky), bukan di atas teks padat; wajib menjaga kontras.
10. **Hindari kebisingan**: ikon di tiap label, emoji, gradien, badge berwarna-warni di tiap kolom, bayangan tebal, border 2px. Satu kolom berwarna (status) per tabel sudah cukup.
11. **Hover/fokus/seleksi jelas tapi lembut**: hover = tint 4–6%; seleksi = tint aksen 10–12% + indikator kiri/ring; fokus keyboard = ring 2px aksen (jangan dihapus).
12. **Konten nyata yang rapi**: ellipsis konsisten, tanggal relatif, avatar kecil 20–24px, singkatan angka (1,2 jt) dengan tooltip nilai penuh. Detail mikro ini membedakan "premium" dari "template".

Uji cepat "tenang": sipitkan mata (squint test) — hanya aksi utama dan data kunci yang menonjol; kalau 5 hal berebut perhatian, turunkan kontras sisanya.

---

## 5. Pemetaan ke shadcn/ui + Tailwind

| Kebutuhan | Komponen shadcn | Catatan penyetelan (Tailwind) [R, kecuali bertanda V] |
|---|---|---|
| App shell | `Sidebar` (`SidebarProvider`, `SidebarInset`) | lebar default 16rem, ikon 3rem, mobile 18rem [V]; override per instance via `--sidebar-width` [V]; ubah `--sidebar` ke netral kontras rendah |
| Header halaman | `Breadcrumb`, `Separator`, `Button` | `h-14`, judul `text-xl font-semibold`, hanya 1 `Button` varian default |
| Tabel | `Table` + TanStack `DataTable` (contoh resmi) | baris `h-10` (40px) default; kelas density `h-8`/`h-12`; sel `px-3 py-2`; header `sticky top-0 bg-background text-xs font-medium text-muted-foreground`; angka `tabular-nums text-right` |
| Filter/search | `Input` + ikon, `Popover` + `Command`, `DropdownMenu`, `Badge` sebagai chip | pola "faceted filter" dari contoh tasks shadcn; `h-8` untuk kontrol toolbar |
| Status badge | `Badge` (varian custom: `success/warning/danger/info/neutral`) | `h-5 px-2 text-xs`; tint `bg-emerald-500/10 text-emerald-700` + titik 6px |
| Kolom/ densitas | `DropdownMenu` (visibilitas kolom) + `ToggleGroup` (Padat/Normal) | simpan di localStorage |
| Form | `Form` (react-hook-form + zod), `Field`/`Label`, `Input`, `Select`, `Textarea`, `Checkbox`, `RadioGroup`, `Switch`, `DatePicker` (Calendar+Popover) | wadah `max-w-2xl`, `space-y-4` antar field, `space-y-8` antar seksi; input `h-9 text-sm` (mobile `text-base`, atau `md:text-sm`) |
| Bar aksi form | `div` sticky `bottom-0 border-t bg-background/80 backdrop-blur` | tombol primary + outline |
| Dashboard | `Card` (`CardHeader/Content`), `Chart` (Recharts wrapper), `Tabs`, `Select` rentang tanggal | KPI: `text-2xl font-semibold tabular-nums`; grid `grid gap-4 md:grid-cols-2 xl:grid-cols-4`; ambil blok dashboard resmi sebagai kerangka |
| Kanban | tidak ada bawaan → `dnd-kit` + `Card` + `ScrollArea` | kolom `w-72 shrink-0`, kartu `p-3 space-y-2`, `ScrollArea` horizontal; aksesibilitas keyboard lewat sensor dnd-kit |
| Approval | `ResizablePanelGroup` (master–detail), `Tabs`, `Timeline` kustom, `Textarea`, `AlertDialog` | bar keputusan sticky; tolak → `Dialog` dengan alasan wajib |
| Detail samping | `Sheet` (side=right) atau panel `Resizable` | `sm:max-w-md`–`lg`; inspector 320–360px |
| Dialog/konfirmasi | `Dialog`, `AlertDialog` | `max-w-md` |
| Loading | `Skeleton` | meniru baris tabel/kartu |
| Empty/error | `Empty` (jika tersedia) atau komponen kustom, `Alert` | CTA tunggal, teks 14px |
| Notifikasi | `Sonner` (toast) | dengan aksi Undo |
| Pencarian global | `Command` (⌘K) | `CommandDialog` |
| Tooltip/menu | `Tooltip`, `DropdownMenu`, `ContextMenu` | aksi baris di "⋯" |

**Token tema (di `index.css`/CSS variables) yang perlu disetel agar "tenang"** [R]:
- `--radius: 0.625rem` (10px); turunan `rounded-md` 8px untuk kontrol.
- `--border` ≈ opasitas rendah (mis. `oklch(0 0 0 / 8%)`); `--muted-foreground` tetap ≥ 4.5:1 di atas `--background`.
- Aksen satu (`--primary`); status via variabel `--success/--warning/--destructive/--info`.
- `--sidebar` sedikit berbeda dari `--background` (1–3%) dan teks sidebar non-aktif lebih redup.
- Font: Inter (variable) atau stack sistem; `font-feature-settings: "cv11","ss01"` opsional, `tabular-nums` untuk angka.
- Atur `html { font-size: 14px }`? **Tidak disarankan** (merusak rem Tailwind/shadcn). Gunakan `text-sm` pada komponen, bukan mengubah root.

---

## Celah & verifikasi lanjutan
- Tidak terverifikasi di sesi ini (berstatus [K]/[R]): Vercel Geist (tidak ada hasil), Atlassian design system, angka spesifik Stripe Dashboard, ukuran font spesifik Linear, tinggi toolbar Apple, dan detail NN/g (hanya cuplikan halaman). Jika angka ini kritikal, verifikasi langsung ke halamannya.
- Claim "sidebar Linear sengaja diredupkan" berasal dari ringkasan pihak ketiga.
- Skala Material −4dp per langkah [V]; pemetaan "−4/−8 → 56/48/40" yang saya cari **tidak** ditemukan, jangan dipakai.
- Tabel 2.1 Carbon [V] diambil dari dokumentasi Carbon terbaru dan v10; ukuran 64px sudah tidak ada di docs terbaru.
