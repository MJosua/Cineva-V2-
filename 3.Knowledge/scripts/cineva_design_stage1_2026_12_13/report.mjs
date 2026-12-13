// Laporan perubahan: Standar desain 3C tahap 1 (13 Des 2026). Hanya menulis xlsx; tidak menyentuh DB.
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(path.resolve(import.meta.dirname, '../../../1.Frontend/package.json'));
const XLSX = require('xlsx');
const out = path.resolve(import.meta.dirname, '../../reports/cineva_design_stage1_2026_12_13/Cineva_Design_Stage1_2026_12_13.xlsx');

const issues = [
  ['ID', 'Gejala', 'Akar masalah', 'Perbaikan', 'Berkas', 'Bukti / status'],
  ['D1', 'Teks isi 12px dominan (57%)', 'text-xs dipakai untuk isi', 'Kelas text-* -> token --cv-text-* (Mac+ / iPad di layar sentuh)', 'cineva-vendor.css', 'Diukur 0% 12px di 1024; selesai'],
  ['D2', 'Font generik', 'ui-sans-serif bawaan', 'Font sistem --cv-font / --cv-font-display', 'cineva-vendor.css', 'Body memakai -apple-system...; selesai'],
  ['D3', 'Eyebrow KAPITAL berspasi', 'uppercase tracking-wider', '.uppercase dimatikan di scope vendor', 'cineva-vendor.css', 'Selesai'],
  ['D4', 'Tombol kotak 4px; kapsul tidak konsisten di kartu', 'Radius tidak mengikuti wadah', 'Radius konsentris: kontrol 10px, tab 6px', 'cineva-vendor.css', 'Selesai'],
  ['D5', 'Tombol outline ramai', 'Varian outline bergaris', 'Tombol Gray Apple (--cv-fill)', 'cineva-vendor.css', 'Selesai'],
  ['D7', 'Shadow tidak terlihat', 'shadow none saat diam', 'Shadow 0/1/2 + inset + CTA, versi gelap dengan tepi terang', 'cineva-vendor.css', 'Selesai'],
  ['D8 / B1', 'Kartu gelap navy', 'ui-kit bg-white dark:bg-gray-800; tailwind-merge membuang bg-card', 'Selektor .rounded-lg.border:is(.bg-card,.bg-white) -> hsl(var(--card))', 'cineva-vendor.css', 'rgb(31,41,55) -> rgb(35,30,26); selesai'],
  ['D9', 'Tanpa pusat perhatian', 'Semua kartu setara', 'Hero gradasi espresso pada next-step', 'cineva-vendor.css', 'Selesai'],
  ['D10', 'KPI "2 job"', 'Hitung item, bukan nilai', 'Sisa pembayaran dalam Rupiah', 'CinevaProgram.tsx', 'Rp 14.000.000 tampil; selesai'],
  ['D11', 'Garis emas di semua kartu job', 'Aksen dekoratif', 'Aksen hanya KPI data-highlight', 'cineva-vendor.css', 'Selesai'],
  ['D12', 'Disclaimer data demo', 'Catatan developer di UI', 'Dihapus', 'CinevaProgram.tsx', 'Selesai'],
  ['D13', 'Filter terbungkus 2 baris', 'flex-wrap', 'lg:flex-nowrap + lg:shrink-0', 'JobCards.tsx', 'Satu baris di 1440; selesai'],
  ['D14', 'Creator terasa admin', 'Tidak ada sapaan', 'CreatorGreeting', 'CreatorViews.tsx, CinevaProgram.tsx', 'Selamat pagi/siang/sore/malam (WIB); selesai'],
  ['D17', 'Rp keluar kartu di 390', '3 KPI sebaris + nowrap', 'KPI uang baris penuh di HP', 'CinevaProgram.tsx', 'Tanpa overflow di 390; selesai'],
  ['D19/D20', 'Job sulit dibedakan', 'Kartu putih seragam', 'Thumbnail = palet; Today (aktif) + Wallet (sekunder); unggah WebP + fallback client', 'jobPalette.ts, JobVisualCards.tsx, JobCards.tsx, JobEditor.tsx, model.ts', 'E2E kartu 11/11 lulus; E2E lama 7 cek lulus, cek Assistant usang (bukan karena kartu)'],
  ['Hierarki', 'Standar HOTS bersama dan standar Cineva tidak saling merujuk', 'Tidak ada urutan berlaku tertulis', 'PANDUAN bagian 11 + skill + 3C; D:/Standard: README, visual-craft-lessons, vendor-cineva, salinan skill', 'riset-desain/PANDUAN-DESAIN.md, cineva-design/SKILL.md, D:/Standard/*', 'knowledge:index'],
  ['Knowledge', 'Panduan, riset, dan dokumen lama saling bertentangan', 'Nilai berubah setelah riset ditulis', 'PANDUAN jadi sumber nilai + bagian 10 yang usang; banner status di 00–06 dan 5 dokumen arsitektur; 3C dan CATATAN diperbarui; versi pagi diarsip di _old', 'riset-desain/*, architecture/*, KNOWLEDGE_INDEX.md', 'knowledge:index'],
  ['D22/D24', 'Kartu menu lain polos; tanggal default Oktober', 'Hanya job yang beridentitas; default tertinggal', 'Album (opsi A) untuk kartu entitas; referenceClock + defaultScheduledAt', 'jobPalette.ts, ClientsView, PlansMock, CreatorViews, CampaignDesk, model.ts, JobEditor', 'E2E 11/11 + 19/19 lulus'],
  ['D15', 'Header datar', 'Header solid', 'Glass di header.sticky + fallback', 'cineva-vendor.css', 'Selesai'],
];
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet([
  ['Cineva: Standar desain 3C, tahap 1 (13 Des 2026)'],
  ['Adapter vendor + komponen cineva-*; tidak mengubah packages/*, components/ui/*, AppLayout, HOTS Kantor, atau database.'],
  [],
  ...issues,
  [],
  ['Sumber: .claude/skills/cineva-design/SKILL.md; 3.Knowledge/riset-desain/CATATAN-UPDATE-STANDAR.md. Verifikasi: preview 1440/1024/390, terang + gelap.'],
]);
ws['!cols'] = [10, 30, 36, 52, 30, 38].map((wch) => ({ wch }));
XLSX.utils.book_append_sheet(wb, ws, 'Perubahan');
XLSX.writeFile(wb, out);
console.log('ditulis', out);
