/**
 * @purpose Compare and safely sync shared @hots/* packages from read-only D:/Kantor into Cineva-V2-.
 * Usage:
 *   node 3.Knowledge/scripts/sync_kantor_packages.mjs [--check]
 *   node 3.Knowledge/scripts/sync_kantor_packages.mjs --apply <pkgDir1> [<pkgDir2> ...]
 *   node 3.Knowledge/scripts/sync_kantor_packages.mjs --apply --all-matching
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CINEVA_ROOT = path.resolve(__dirname, '..', '..');
const KANTOR_ROOT = path.resolve(process.env.KANTOR_ROOT || 'D:/Kantor');

const SCOPES = [
  { key: 'frontend', rel: '1.Frontend/packages' },
  { key: 'backend', rel: '2.Backend/packages' },
];

const SKIP_NAMES = new Set(['node_modules', 'dist', '.git', '.app_index.json']);

function readPackageMeta(pkgDir) {
  const pkgJsonPath = path.join(pkgDir, 'package.json');
  if (!fs.existsSync(pkgJsonPath)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
    return {
      name: raw.name || path.basename(pkgDir),
      version: raw.version || '0.0.0',
    };
  } catch {
    return { name: path.basename(pkgDir), version: 'invalid-json' };
  }
}

function scanScope(rootDir, rel) {
  const base = path.join(rootDir, rel);
  const map = new Map();
  if (!fs.existsSync(base)) return map;
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const full = path.join(base, entry.name);
    const meta = readPackageMeta(full);
    if (meta) {
      map.set(entry.name, { dir: entry.name, full, ...meta });
    }
  }
  return map;
}

function compareSemver(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i += 1) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

function buildRows() {
  const rows = [];
  for (const scope of SCOPES) {
    const cinevaMap = scanScope(CINEVA_ROOT, scope.rel);
    const kantorMap = scanScope(KANTOR_ROOT, scope.rel);
    const allDirs = new Set([...cinevaMap.keys(), ...kantorMap.keys()]);
    for (const dir of [...allDirs].sort()) {
      const c = cinevaMap.get(dir);
      const k = kantorMap.get(dir);
      let status = 'MATCH';
      if (c && !k) status = 'CINEVA_ONLY';
      else if (!c && k) status = 'KANTOR_ONLY';
      else if (c && k) {
        const cmp = compareSemver(k.version, c.version);
        if (cmp > 0) status = 'UPDATE_AVAILABLE';
        else if (cmp < 0) status = 'CINEVA_AHEAD';
        else status = 'MATCH';
      }
      rows.push({
        scope: scope.key,
        rel: scope.rel,
        dir,
        name: (c && c.name) || (k && k.name) || dir,
        cinevaVersion: c ? c.version : '-',
        kantorVersion: k ? k.version : '-',
        status,
        kantorDir: k ? k.full : null,
        cinevaDir: path.join(CINEVA_ROOT, scope.rel, dir),
      });
    }
  }
  return rows;
}

function printTable(rows) {
  const headers = ['Scope', 'Dir', 'Package', 'Cineva', 'Kantor', 'Status'];
  const widths = [
    Math.max(headers[0].length, ...rows.map((r) => r.scope.length)),
    Math.max(headers[1].length, ...rows.map((r) => r.dir.length)),
    Math.max(headers[2].length, ...rows.map((r) => r.name.length)),
    Math.max(headers[3].length, ...rows.map((r) => r.cinevaVersion.length)),
    Math.max(headers[4].length, ...rows.map((r) => r.kantorVersion.length)),
    Math.max(headers[5].length, ...rows.map((r) => r.status.length)),
  ];
  const fmt = (cols) => cols.map((c, i) => String(c).padEnd(widths[i])).join('  ');
  console.log(fmt(headers));
  console.log(widths.map((w) => '-'.repeat(w)).join('  '));
  for (const r of rows) {
    console.log(fmt([r.scope, r.dir, r.name, r.cinevaVersion, r.kantorVersion, r.status]));
  }
}

function cleanTargetExceptNodeModules(targetDir) {
  if (!fs.existsSync(targetDir)) return;
  for (const entry of fs.readdirSync(targetDir, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue;
    fs.rmSync(path.join(targetDir, entry.name), { recursive: true, force: true });
  }
}

function copyFilteredDir(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (SKIP_NAMES.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyFilteredDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function main() {
  const args = process.argv.slice(2);
  const applyMode = args.includes('--apply');
  const allMatching = args.includes('--all-matching');
  const requestedDirs = args.filter((a) => !a.startsWith('--'));

  if (!fs.existsSync(KANTOR_ROOT)) {
    console.log(`[packages:sync] Kantor reference path not found at "${KANTOR_ROOT}".`);
    console.log('[packages:sync] This is normal on another PC; Cineva uses its bundled packages in 1.Frontend/packages and 2.Backend/packages.');
    process.exit(0);
  }

  const rows = buildRows();
  console.log(`[packages:sync] Source (READ-ONLY): ${KANTOR_ROOT}`);
  console.log(`[packages:sync] Target (Cineva):    ${CINEVA_ROOT}\n`);
  printTable(rows);

  if (!applyMode) {
    const updates = rows.filter((r) => r.status === 'UPDATE_AVAILABLE');
    console.log(`\n[packages:sync] Dry-run complete. Updates available: ${updates.length}.`);
    if (updates.length > 0) {
      console.log(`Run: npm.cmd run packages:sync -- --apply ${updates.map((u) => u.dir).join(' ')}`);
    }
    return;
  }

  const targets = rows.filter((r) => {
    if (!r.kantorDir) return false;
    if (allMatching) return r.cinevaVersion !== '-';
    return requestedDirs.includes(r.dir) || requestedDirs.includes(r.name);
  });

  if (targets.length === 0) {
    console.error('\n[packages:sync] No matching Kantor packages selected for --apply.');
    process.exit(1);
  }

  console.log('');
  for (const t of targets) {
    cleanTargetExceptNodeModules(t.cinevaDir);
    copyFilteredDir(t.kantorDir, t.cinevaDir);
    console.log(`[packages:sync] Synced ${t.scope}/${t.dir} (${t.name}: ${t.cinevaVersion} -> ${t.kantorVersion})`);
  }

  console.log('\nNext steps:');
  console.log('  1. npm.cmd --prefix 1.Frontend install --package-lock-only');
  console.log('  2. npm.cmd --prefix 2.Backend/Integrated-API install --package-lock-only');
  console.log('  3. npm.cmd run knowledge:index');
}

main();
