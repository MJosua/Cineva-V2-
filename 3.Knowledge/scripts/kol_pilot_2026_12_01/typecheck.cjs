/**
 * Strict typecheck gate for the files this work owns. Plain `tsc -p tsconfig.app.json` stops at an old syntax error in
 * src/store/slices/srf_po_slice.ts before any semantic check, and importing finance.ts/execution.ts pulls in strict-mode errors of
 * files outside this work. So: run tsc with tsconfig.kol.json, then fail only on errors inside OWNED, and report the rest as context.
 * Run: node 3.Knowledge/scripts/kol_pilot_2026_12_01/typecheck.cjs
 */
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const OWNED = [/cineva-kol\//, /cineva-campaigns\/(assessment|assessmentSample|AssessmentReport|budget|budgetModel|BudgetPanel|ics|latePenalty)\.tsx?/];
const run = spawnSync('npx.cmd', ['tsc', '--noEmit', '--listFiles', '-p', path.join(__dirname, 'tsconfig.kol.json')], { cwd: path.join(root, '1.Frontend/HOTS'), encoding: 'utf8', shell: true, maxBuffer: 64 * 1024 * 1024 });
const lines = `${run.stdout}\n${run.stderr}`.split(/\r?\n/);
const errors = lines.filter(line => /error TS\d+/.test(line));
const listed = lines.filter(line => OWNED.some(pattern => pattern.test(line.replace(/\\/g, '/'))) && !/error TS/.test(line));
const mine = errors.filter(line => OWNED.some(pattern => pattern.test(line.replace(/\\/g, '/'))));
const others = errors.filter(line => !mine.includes(line));
console.log(JSON.stringify({ ownedFilesChecked: listed.length, errorsInOwnedFiles: mine.length, errorsElsewhere: others.length }));
for (const line of mine) console.log(`  OWNED  ${line.slice(0, 200)}`);
if (!listed.length) { console.log('No owned file was part of the check; the config is broken.'); process.exitCode = 2; }
else process.exitCode = mine.length ? 1 : 0;
