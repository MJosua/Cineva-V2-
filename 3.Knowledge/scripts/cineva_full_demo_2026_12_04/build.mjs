import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '../../..');
const app = path.join(root, '1.Frontend/HOTS');
const require = createRequire(path.join(app, 'package.json'));
const esbuild = require('esbuild');

const out = path.join(root, '5.Client-Demo/Cineva-Full-Demo');
await fs.mkdir(out, { recursive: true });

const aliases = { '@': path.join(app, 'src') };
for (const name of [
  'react',
  'react-dom',
  'react-router-dom',
  'axios',
  'framer-motion',
  'next-themes',
  'react-hook-form',
  'recharts',
]) {
  let directory = path.dirname(require.resolve(name));
  for (;;) {
    try {
      const pkg = JSON.parse(await fs.readFile(path.join(directory, 'package.json'), 'utf8'));
      if (pkg.name === name) {
        aliases[name] = directory;
        break;
      }
    } catch {
      // walk up
    }
    const parent = path.dirname(directory);
    if (parent === directory) throw new Error(`Dependency not found: ${name}`);
    directory = parent;
  }
}

for (const name of ['content-kit', 'ui-kit', 'app-core', 'domain-kit', 'tenant-contracts', 'tenant-client']) {
  aliases[`@hots/${name}`] = path.join(root, '1.Frontend/packages', name);
}
aliases['@hots/app-core/notifications'] = path.join(root, '1.Frontend/packages/app-core/src/notifications.ts');
aliases['@hots/app-core/sse'] = path.join(root, '1.Frontend/packages/app-core/src/sse.ts');
aliases['@hots/ui-kit/components'] = path.join(root, '1.Frontend/packages/ui-kit/src/components');
aliases['@hots/ui-kit/utils'] = path.join(root, '1.Frontend/packages/ui-kit/src/lib/utils.ts');
aliases['@hots/ui-kit/hooks'] = path.join(root, '1.Frontend/packages/ui-kit/src/hooks');
aliases['@hots/dynamic-form'] = path.join(root, '1.Frontend/dynamic-form');

const build = await esbuild.build({
  entryPoints: [path.join(app, 'src/offlineDemoEntry.tsx')],
  outfile: 'cineva-full-demo.js',
  write: false,
  bundle: true,
  platform: 'browser',
  format: 'iife',
  target: 'es2022',
  jsx: 'automatic',
  alias: aliases,
  nodePaths: [path.join(app, 'node_modules'), path.join(root, '1.Frontend/node_modules')],
  minify: true,
  loader: {
    '.png': 'dataurl',
    '.jpg': 'dataurl',
    '.jpeg': 'dataurl',
    '.svg': 'dataurl',
    '.woff': 'dataurl',
    '.woff2': 'dataurl',
    '.ttf': 'dataurl',
  },
  define: {
    'process.env.NODE_ENV': '"production"',
    'import.meta.env': '{"BASE_URL":"/","MODE":"production","PROD":true,"DEV":false}',
  },
  metafile: true,
  logLevel: 'warning',
});

const jsFile = build.outputFiles.find((f) => f.path.endsWith('.js'));
if (!jsFile) throw new Error('esbuild did not produce JS output.');
const js = jsFile.text.replace(/<\/script/gi, '<\\/script');

const assetRoot = path.join(app, 'dist/assets');
const cssFiles = (await fs.readdir(assetRoot)).filter((f) => f.endsWith('.css'));
if (!cssFiles.length) {
  throw new Error('Frontend CSS build missing. Run npm.cmd run build:frontend first.');
}

const css = [
  ...(await Promise.all(cssFiles.map((f) => fs.readFile(path.join(assetRoot, f), 'utf8')))),
  ...build.outputFiles.filter((f) => f.path.endsWith('.css')).map((f) => f.text),
]
  .join('\n')
  .replace(/@import\s+[^;]+;/g, '')
  .replace(/url\((?!["']?data:|["']?#)[^)]*\)/g, 'none')
  .replace(/<\/style/gi, '<\\/style');

// Fully inlined IIFE: zero external script/stylesheet/CDN/server dependency on file://.
const html = `<!doctype html>
<html lang="id" data-hots-vendor="cineva">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="referrer" content="no-referrer">
  <title>Cineva — Full Offline Demo</title>
  <style>${css}</style>
</head>
<body>
  <div id="root"></div>
  <noscript>Aktifkan JavaScript dan buka file ini dengan browser modern untuk menjalankan demo Cineva.</noscript>
  <script>${js}</script>
</body>
</html>`;

const filename = 'Cineva-Full-Demo.html';
const outPath = path.join(out, filename);
await fs.writeFile(outPath, html, 'utf8');

const readme = `CINEVA FULL DEMO — OFFLINE (SINGLE HTML)

1. Buka file Cineva-Full-Demo.html langsung di browser modern (Chrome, Edge, Safari, Firefox) via file://. Tidak perlu login, server, atau internet.
2. Gunakan bar navigasi di bagian atas untuk berpindah antar tampilan:
   - Ops Today (/ops/today): Ringkasan tugas harian (pelamar, review draft, izin terlambat, deadline WIB) beserta CinevaOpsSidebar.
   - Campaign & Content Planner (/campaigns): CampaignDesk lengkap (Stage Plan, RAB/Budget, Workflow Board, Content Planner Sheet dengan Copy TSV / Download CSV / Import CSV/TSV, Execution & Finance) + Mode HQ / Mode Creator.
   - Brand Portal (/brand): Portal klien hanya-baca (Overview, Approval Draft, Laporan Campaign).
   - Creator Space (/kol/mine): Tampilan kreator (Job Saya, Cari Job, Admin, Review).
3. Tombol Terang / Gelap di kanan atas mengubah tema Cineva (emas, putih, gelap).

Catatan: Seluruh data adalah data contoh sintetis di memori browser / localStorage. Tidak ada koneksi ke database atau internet.
`;

await fs.writeFile(path.join(out, 'CARA-DEMO.txt'), readme, 'utf8');

const summary = {
  date: new Date().toISOString(),
  file: outPath,
  bytes: Buffer.byteLength(html, 'utf8'),
  sha256: crypto.createHash('sha256').update(html).digest('hex'),
  externalRequestsRequired: false,
  server: false,
};

console.log(JSON.stringify(summary, null, 2));
