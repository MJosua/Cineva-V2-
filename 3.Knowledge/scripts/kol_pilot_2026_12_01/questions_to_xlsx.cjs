/**
 * Builds two workbooks from 3.Knowledge/architecture/pertanyaan_terbuka_2026_12_01.md (the single source):
 *   - 3.Knowledge/reports/Pertanyaan_Terbuka_2026_12_01.xlsx  every question with its status;
 *   - 3.Knowledge/reports/Sisa_Pertanyaan_2026_12_01.xlsx     only what is still open, blockers first; for a partly answered question the
 *     answered part and the remaining part are shown apart.
 * Excel (COM, via questions_to_xlsx.ps1) writes the files, so formatting, drop-down status, filters and formulas are real Excel
 * features and the result is validated by opening it in Excel. A partly answered cell in the Markdown looks like
 * "[Sebagian] <answered> Sisa: <still open>"; "[Dijawab] ..." marks a closed one.
 * Run: node 3.Knowledge/scripts/kol_pilot_2026_12_01/questions_to_xlsx.cjs   (Windows with Excel installed)
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '../../..');
const sourcePath = path.join(root, '3.Knowledge/architecture/pertanyaan_terbuka_2026_12_01.md');
const rel = file => path.relative(root, file).replace(/\\/g, '/');

const lines = fs.readFileSync(sourcePath, 'utf8').split(/\r?\n/);
const questions = [], order = [];
let section = '', inOrder = false;
for (const line of lines) {
  const heading = /^## ([A-H])\. (.+?)(?: \(.*\))?$/.exec(line);
  if (heading) { section = `${heading[1]}. ${heading[2]}`; inOrder = false; continue; }
  if (/^## Urutan/.test(line)) { inOrder = true; continue; }
  if (inOrder) { const item = /^\d+\. (.+)$/.exec(line); if (item) order.push(item[1].replace(/\*\*/g, '')); continue; }
  if (!section || !/^\| [A-H]\d+ /.test(line)) continue;
  const cells = line.replace(/^\|\s*|\s*\|$/g, '').split(/\s*\|\s*/);
  if (cells.length !== 5) throw new Error(`Baris tidak terbaca (${cells.length} kolom): ${line.slice(0, 80)}`);
  const [idCell, question, why, fallback, answer] = cells;
  const tag = /^\[(Sebagian|Dijawab)\]\s*/.exec(answer);
  const status = tag ? (tag[1] === 'Sebagian' ? 'Dijawab sebagian' : 'Dijawab') : 'Belum dijawab';
  const text = tag ? answer.slice(tag[0].length) : answer;
  const [answered, remaining] = status === 'Dijawab sebagian' ? text.split(/\s+Sisa:\s+/) : [status === 'Dijawab' ? text : '', ''];
  if (status === 'Dijawab sebagian' && !remaining) throw new Error(`${idCell}: jawaban sebagian harus memuat "Sisa: ..."`);
  questions.push({
    id: idCell.replace(/\s*\*\*\[blokir\]\*\*/, ''), section, blocker: /\[blokir\]/.test(idCell), question: question.replace(/\*\*/g, ''), why, fallback, status,
    answer: status === 'Belum dijawab' ? '' : text, answered: answered || '-', remaining: status === 'Belum dijawab' ? 'Seluruh pertanyaan' : remaining || '-',
  });
}
if (questions.length < 40) throw new Error(`Hanya ${questions.length} pertanyaan terbaca; format tabel berubah?`);

const rowOf = q => ({ id: q.id, section: q.section, priority: q.blocker ? 'Blokir' : 'Biasa', question: q.question, why: q.why, fallback: q.fallback, answered: q.answered, remaining: q.remaining, answer: q.answer, status: q.status, note: '' });
const open = questions.filter(q => !['Dijawab', 'Setuju usulan'].includes(q.status));
const blockersFirst = [...open].sort((a, b) => Number(b.blocker) - Number(a.blocker)); // stable: keeps the original order inside each group

const jobs = [
  {
    out: path.join(root, '3.Knowledge/reports/Pertanyaan_Terbuka_2026_12_01.xlsx'), sheetName: 'Pertanyaan', title: 'Pertanyaan terbuka: ringkasan',
    layout: [['id', 'No', 7], ['section', 'Bagian', 26], ['priority', 'Prioritas', 11], ['question', 'Pertanyaan', 52], ['why', 'Mengapa penting', 38], ['fallback', 'Usulan bawaan saya', 38], ['answer', 'Jawaban', 46, 'input'], ['status', 'Status', 16], ['note', 'Catatan', 30, 'input']],
    rows: questions.map(rowOf),
  },
  {
    out: path.join(root, '3.Knowledge/reports/Sisa_Pertanyaan_2026_12_01.xlsx'), sheetName: 'Sisa pertanyaan', title: 'Sisa pertanyaan: ringkasan',
    layout: [['id', 'No', 7], ['section', 'Bagian', 26], ['priority', 'Prioritas', 11], ['question', 'Pertanyaan', 50], ['answered', 'Yang sudah dijawab', 40], ['remaining', 'Yang masih perlu dijawab', 42], ['why', 'Mengapa penting', 34], ['fallback', 'Usulan bawaan saya', 36], ['answer', 'Jawaban Anda', 46, 'input'], ['status', 'Status', 16], ['note', 'Catatan', 28, 'input']],
    // The answered part already has its own column here, so "Jawaban Anda" starts empty for every row: it is where the remaining part is typed.
    rows: blockersFirst.map(q => ({ ...rowOf(q), answer: '' })),
  },
];

fs.mkdirSync(path.join(root, '3.Knowledge/reports'), { recursive: true });
const summary = [];
for (const job of jobs) {
  const payload = { source: rel(sourcePath), title: job.title, sheetName: job.sheetName, order, layout: job.layout.map(([key, title, width, kind]) => ({ key, title, width, input: kind === 'input' })), rows: job.rows };
  const json = path.join(os.tmpdir(), `pertanyaan_${process.pid}_${path.basename(job.out)}.json`);
  fs.writeFileSync(json, JSON.stringify(payload), 'utf8');
  const run = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'questions_to_xlsx.ps1'), '-JsonPath', json, '-OutPath', job.out], { encoding: 'utf8' });
  fs.rmSync(json, { force: true });
  process.stdout.write(run.stdout);
  if (run.status !== 0) { process.stderr.write(run.stderr); process.exitCode = run.status || 1; break; }
  summary.push({ out: rel(job.out), rows: job.rows.length, blockers: job.rows.filter(r => r.priority === 'Blokir').length });
}
if (!process.exitCode) console.log(JSON.stringify(summary));
