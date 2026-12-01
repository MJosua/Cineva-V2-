/**
 * Builds 3.Knowledge/reports/Pertanyaan_Terbuka_2026_12_01.xlsx from 3.Knowledge/architecture/pertanyaan_terbuka_2026_12_01.md.
 * The Markdown file stays the single source; this script parses its tables and lets Excel (COM, via questions_to_xlsx.ps1) write the
 * workbook, so formatting, drop-down status, filters and formulas are real Excel features and the file is validated by opening it in Excel.
 * Run: node 3.Knowledge/scripts/kol_pilot_2026_12_01/questions_to_xlsx.cjs   (Windows with Excel installed)
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '../../..');
const source = path.join(root, '3.Knowledge/architecture/pertanyaan_terbuka_2026_12_01.md');
const out = path.join(root, '3.Knowledge/reports/Pertanyaan_Terbuka_2026_12_01.xlsx');

const lines = fs.readFileSync(source, 'utf8').split(/\r?\n/);
const questions = [], order = [];
let section = '', inOrder = false;
for (const line of lines) {
  const heading = /^## ([A-E])\. (.+?)(?: \(.*\))?$/.exec(line);
  if (heading) { section = `${heading[1]}. ${heading[2]}`; inOrder = false; continue; }
  if (/^## Urutan/.test(line)) { inOrder = true; continue; }
  if (inOrder) { const item = /^\d+\. (.+)$/.exec(line); if (item) order.push(item[1].replace(/\*\*/g, '')); continue; }
  if (!section || !/^\| [A-E]\d+ /.test(line)) continue;
  const cells = line.replace(/^\|\s*|\s*\|$/g, '').split(/\s*\|\s*/);
  if (cells.length !== 5) throw new Error(`Baris tidak terbaca (${cells.length} kolom): ${line.slice(0, 80)}`);
  const [idCell, question, why, fallback, answer] = cells;
  questions.push({ id: idCell.replace(/\s*\*\*\[blokir\]\*\*/, ''), section, blocker: /\[blokir\]/.test(idCell), question: question.replace(/\*\*/g, ''), why, fallback, answer });
}
if (questions.length < 30) throw new Error(`Hanya ${questions.length} pertanyaan terbaca; format tabel berubah?`);

const json = path.join(os.tmpdir(), `pertanyaan_${process.pid}.json`);
fs.writeFileSync(json, JSON.stringify({ questions, order, source: path.relative(root, source).replace(/\\/g, '/') }), 'utf8');
fs.mkdirSync(path.dirname(out), { recursive: true });
const run = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'questions_to_xlsx.ps1'), '-JsonPath', json, '-OutPath', out], { encoding: 'utf8' });
fs.rmSync(json, { force: true });
process.stdout.write(run.stdout);
if (run.status !== 0) { process.stderr.write(run.stderr); process.exitCode = run.status || 1; }
else console.log(JSON.stringify({ out: path.relative(root, out).replace(/\\/g, '/'), questions: questions.length, blockers: questions.filter(q => q.blocker).length }));
