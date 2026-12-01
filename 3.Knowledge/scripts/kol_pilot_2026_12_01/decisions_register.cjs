/**
 * Membangun register keputusan dari 3.Knowledge/architecture/pertanyaan_terbuka_2026_12_01.md (sumber tunggal) ke
 * 3.Knowledge/architecture/keputusan_dan_pertanyaan_2026_12_01.md: setiap pertanyaan beserta keputusan akhirnya, dikelompokkan per bagian.
 * Jalankan: node 3.Knowledge/scripts/kol_pilot_2026_12_01/decisions_register.cjs  (lalu npm.cmd run knowledge:index)
 */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const source = path.join(root, '3.Knowledge/architecture/pertanyaan_terbuka_2026_12_01.md');
const target = path.join(root, '3.Knowledge/architecture/keputusan_dan_pertanyaan_2026_12_01.md');

const sections = [];
let current = null;
for (const line of fs.readFileSync(source, 'utf8').split(/\r?\n/)) {
  const heading = /^## ([A-H])\. (.+)$/.exec(line);
  if (heading) { current = { title: `${heading[1]}. ${heading[2]}`, rows: [] }; sections.push(current); continue; }
  if (/^## /.test(line)) { current = null; continue; }
  if (!current || !/^\| [A-H]\d+ /.test(line)) continue;
  const cells = line.replace(/^\|\s*|\s*\|$/g, '').split(/\s*\|\s*/);
  if (cells.length !== 5) throw new Error(`Baris tidak terbaca: ${line.slice(0, 60)}`);
  const [id, question, , fallback, answer] = cells;
  const status = /^\[Dijawab\]/.test(answer) ? 'Diputuskan' : /^\[Sebagian\]/.test(answer) ? 'Sebagian' : 'Terbuka';
  const decision = status === 'Terbuka' ? `Belum ada keputusan; usulan: ${fallback}` : answer.replace(/^\[(Dijawab|Sebagian)\]\s*/, '');
  current.rows.push({ id: id.replace(/\s*\*\*\[blokir\]\*\*/, ''), blocker: /\[blokir\]/.test(id), question: question.replace(/\*\*/g, ''), decision, status });
}
const all = sections.flatMap(section => section.rows);
if (all.length < 50) throw new Error(`Hanya ${all.length} pertanyaan terbaca.`);
const count = status => all.filter(row => row.status === status).length;

const out = [
  '# Register pertanyaan dan keputusan (1 Desember 2026)',
  '',
  `Dibangkitkan otomatis dari \`pertanyaan_terbuka_2026_12_01.md\` oleh \`scripts/kol_pilot_2026_12_01/decisions_register.cjs\`; jangan diedit tangan, ubah sumbernya lalu jalankan ulang skrip. Total ${all.length} pertanyaan: ${count('Diputuskan')} diputuskan, ${count('Sebagian')} sebagian, ${count('Terbuka')} terbuka.`,
  '',
  '## Dasar keputusan',
  '',
  '- Jawaban client (Faica Tora Bandung) dari log 1-2 November 2026 dan rangkuman 1 Desember 2026.',
  '- Pada 1 Desember 2026 pengguna menyetujui semua rekomendasi di `rekomendasi_aturan_2026_12_01.md`. Baris yang tertulis "disetujui sesuai rekomendasi" adalah usulan Cineva engineering yang dipakai sampai client mengoreksi, bukan ucapan client.',
  '- Desain mengikuti tema vendor yang sudah ada (coklat, emas, putih); contoh navy dan emas dari client tidak dipakai (H1).',
  '- Bila dua jawaban client bertentangan, yang terbaru dan yang paling spesifik dipakai; tabel grade adalah contoh utamanya (C2, G2).',
  '- Konteks terkait: `cineva_admin_campaign_flow_2026_12_01.md` (flow 12 langkah dan bagian 7 jawaban client), `rekomendasi_aturan_2026_12_01.md` (rasional tiap aturan).',
  '',
];
for (const section of sections) {
  out.push(`## ${section.title}`, '', '| No | Pertanyaan | Keputusan | Status |', '|---|---|---|---|');
  for (const row of section.rows) out.push(`| ${row.id}${row.blocker ? ' (blokir)' : ''} | ${row.question} | ${row.decision} | ${row.status} |`);
  out.push('');
}
fs.writeFileSync(target, out.join('\n'), 'utf8');
console.log(JSON.stringify({ target: path.relative(root, target).replace(/\\/g, '/'), total: all.length, diputuskan: count('Diputuskan'), sebagian: count('Sebagian'), terbuka: count('Terbuka') }));
