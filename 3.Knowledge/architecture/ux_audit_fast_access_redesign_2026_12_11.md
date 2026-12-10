# Catatan UX Audit & Redesign Akses Cepat Cineva (10–11 Desember 2026)

Status: **WIP / checkpoint** — dihentikan karena kuota model habis. Detail "belum selesai" ada di bagian 4.
Acuan standar: [ui_ux_simplification_mobile_standard_2026_12_10.md](ui_ux_simplification_mobile_standard_2026_12_10.md).

## 1. Yang sudah dikerjakan (tervalidasi: 57/57 `test:campaigns`, typecheck owned files 0 error, `build:frontend` PASS)

Gelombang 1 — simplifikasi dasar (swarm `admin-ux`, `kol-ux`, `sim-verifier`):
- `CinevaOpsSidebar.tsx`: menu jadi 3 grup (Harian, Operasional KOL, Lainnya/Portal).
- `AdminDesk.tsx`: form job 3 langkah (Inti, Deliverable, Opsional), preset deliverable, search + filter "Perlu Konfirmasi", `Tolak` dipindah ke menu titik tiga, `inputMode="numeric"`.
- `CampaignDesk.tsx`: `Buat campaign` jadi CTA utama; `Rekap 2026`/akun aktif ke menu titik tiga; Rekap 2026 berupa stacked card di mobile.
- `KolShell.tsx`: `Keluar` di mobile masuk menu titik tiga.
- `CatalogScreen.tsx`: filter Platform, Niche, Fee + menu titik tiga di kartu job.
- `JobDetailScreen.tsx`: 1-tap apply jika form brief kosong + menu titik tiga.
- `MyJobsScreen.tsx`: hapus grid ringkasan duplikat, tinggal 3 tab + menu titik tiga.
- `WorkScreen.tsx`: `.ics`/brief lengkap ke menu titik tiga; hanya tahap aktif tampil default.
- Tutorial PDF: `5.Client-Demo/Tutorial_Cineva_KOL_Admin_2026_12_11.pdf` (screenshot dari uji browser).

Gelombang 2 — redesign presisi (swarm `critic-admin`/`critic-kol`): file di bawah ini sudah **berubah di working tree** tetapi **belum diverifikasi penuh** oleh `fast-access-architect` (worker terhenti kuota):
`OpsTodayPage.tsx`, `CinevaOpsSidebar.tsx`, `AdminDesk.tsx`, `CampaignDesk.tsx`, `KolShell.tsx`, `CatalogScreen.tsx`, `JobDetailScreen.tsx`, `MyJobsScreen.tsx`, `WorkScreen.tsx`. `ReviewDesk.tsx` tidak berubah (belum dikerjakan).

## 2. Temuan audit kritis (tanpa bias)

KOL:
- `JobDetailScreen`: CTA "Mulai Kerja" ke `/kol/mine` (daftar), bukan `/kol/mine/:applicationId`; teks verifikasi sosmed menunjuk menu yang tidak ada (dead-end).
- `CatalogScreen`: 16+ chip filter memenuhi layar 390px; `minFee` tidak masuk URL (hilang saat Back) dan hanya memfilter client-side per halaman; tidak ada penanda "sudah dilamar".
- `MyJobsScreen`: fetch N+1 untuk hitung tab tiap pindah tab; auto-redirect `lamaran` ke `aktif` membingungkan; kartu aktif tanpa indikator langkah berikutnya.
- `WorkScreen`: scroll 1500–2500px; deliverable selesai tidak collapse; form `Kirim draft` tetap tampil saat telat dan belum disetujui; tombol pencairan terkunci tanpa petunjuk; form insight tanpa preview ER.
- `KolShell`: tanpa badge/aksi cepat "lanjut kerja"; `Keluar` tanpa konfirmasi.

Admin:
- `OpsTodayPage`: CTA tanpa deep-link (`?jobId`, `?campaignId`, `?tab`, `?focus`); dibatasi 20 campaign (N+1 paralel); kartu `rev-` dan `ddl-` duplikat per deliverable; tanpa aksi inline.
- `CinevaOpsSidebar`: tanpa badge antrean, tanpa quick-create / Ctrl+K; active state exact-match.
- `AdminDesk`: toggle Kartu/Tabel `hidden md:flex` sehingga bulk action tidak ada di mobile; KPI dan filter pill duplikat; `selectedId` tidak di URL.
- `CampaignDesk`: `<select>` mobile `h-10` (<44px); tanpa search campaign; `selected`/`activeTab` tidak di URL; Rekap 2026 bercampur dengan switcher akun demo.

## 3. Rencana prioritas (Impact vs Effort)

- **P0**: deep-link & direct-to-work; hapus copy dead-end; sembunyikan form draft saat telat belum disetujui; select mobile 44px + pisahkan Rekap 2026; `minFee` ke URL (idealnya filter server-side).
- **P1**: badge + "Lanjut Kerja" di KOL; badge antrean + quick-create di sidebar Admin; Next Action jump bar + auto-collapse di `WorkScreen`; filter mobile ringkas; bulk action mobile.
- **P2**: hilangkan N+1 (`MyJobsScreen`, `OpsTodayPage`), dedupe kartu triage, search campaign, "salin dari job lain", konfirmasi logout, preview ER.

## 4. Belum selesai / langkah lanjut saat kuota pulih

1. Verifikasi ulang gelombang 2: `node 3.Knowledge/scripts/kol_pilot_2026_12_01/typecheck.cjs`, `npm.cmd run test:campaigns`, `npm.cmd run build:frontend`, cek tiap file <= 1000 baris.
2. Review diff tiap file gelombang 2 terhadap daftar P0/P1 di atas; tandai item yang benar-benar selesai vs setengah jadi.
3. `ReviewDesk.tsx`: baca `?jobId=` dan `?focus=late|review`.
4. Uji browser desktop 1440x900 dan mobile 390x844 (overflow, touch target 44px), perbarui tutorial PDF jika alur berubah.
5. P2: endpoint ringkasan untuk `OpsTodayPage`, filter fee server-side.
