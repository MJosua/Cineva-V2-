// E2E kartu job "thumbnail = palet" (13 Des 2026): Today (aktif) + Wallet (sekunder), unggah thumbnail, fallback client.
// Data dummy lokal saja; tidak ada DB. Jalankan dengan dev server cineva-preview (port 48174):
//   NODE_PATH=<folder node_modules berisi playwright> CINEVA_TEST_CHROMIUM=<chrome.exe> node 3.Knowledge/scripts/cineva_job_cards_2026_12_13/e2e.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '../../..');
const out = path.join(root, '3.Knowledge/reports/cineva_job_cards_2026_12_13');
await fs.mkdir(out, { recursive: true });
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const origin = process.env.CINEVA_PRODUCTS_ORIGIN || 'http://127.0.0.1:48174';
const app = `${origin}/hots/cineva-preview.html`;
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CINEVA_TEST_CHROMIUM || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const checks = [];
let lumaClientHue;
const errors = [];
page.setDefaultTimeout(15000);
page.on('pageerror', (error) => errors.push(error.message));
const check = async (name, action) => {
  await action();
  checks.push({ name, status: 'passed' });
  process.stdout.write(`[CINEVA-E2E][PASS] : ${name}\n`);
};
const dialog = () => page.getByRole('dialog').last();
const card = (title) => page.getByTestId('job-card').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
const openCard = async (title) => {
  await card(title).getByRole('button', { name: 'Buka detail', exact: true }).click();
  await dialog().waitFor();
};
const closeAll = async () => {
  while (await page.getByRole('dialog').count()) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  }
};
const go = async (hash) => {
  await page.goto(`${app}#${hash}`);
  await page.waitForTimeout(400);
};
const hue = (title) => card(title).evaluate((el) => Number(/hsl\((\d+)/.exec(el.style.getPropertyValue('--p-vivid'))?.[1]));
// Gambar uji 640x400 bernuansa teal (hue ~185–205), dibuat di browser lalu dikirim sebagai file PNG.
const tealPng = async () =>
  Buffer.from(
    await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 640;
      c.height = 400;
      const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 640, 400);
      g.addColorStop(0, '#0f3d5e');
      g.addColorStop(1, '#2bb3c0');
      x.fillStyle = g;
      x.fillRect(0, 0, 640, 400);
      return c.toDataURL('image/png').split(',')[1];
    }),
    'base64'
  );

try {
  await page.goto(app, { timeout: 60000 });
  await page.evaluate(() => localStorage.clear());
  await go('/hq/dashboard');
  await page.getByTestId('workspace-hq').waitFor({ timeout: 60000 });

  await check('HQ dashboard: job aktif = Today, job selesai = Wallet, semua tetap job-card', async () => {
    assert.equal(await page.getByTestId('job-card').count(), 3);
    assert.equal(await page.getByTestId('job-list-today').getByTestId('job-card').count(), 2);
    assert.equal(await page.getByTestId('job-list-wallet').getByTestId('job-card').count(), 1);
    assert.equal(await card('Content Shoot Navi').getAttribute('data-cineva-surface'), 'job-wallet');
  });

  await check('Fallback palet: client yang sama berwarna sama, client lain berbeda', async () => {
    assert.equal(await hue('Campaign Navi Desember'), await hue('Content Shoot Navi'));
    lumaClientHue = await hue('Production Luma DVC');
    assert.notEqual(await hue('Campaign Navi Desember'), lumaClientHue);
  });

  await check('Teks kartu terbaca: kontras teks vs warna pekat palet >= 4.5:1', async () => {
    const ratios = await page.$$eval('[data-testid="job-card"]', (cards) =>
      cards.map((el) => {
        const probe = document.createElement('span');
        probe.style.color = getComputedStyle(el).getPropertyValue('--p-deep');
        el.appendChild(probe);
        const parse = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
        const lum = ([r, g, b]) =>
          [r, g, b]
            .map((v) => v / 255)
            .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
        const a = lum(parse(getComputedStyle(el.querySelector('h3')).color));
        const b = lum(parse(getComputedStyle(probe).color));
        probe.remove();
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      })
    );
    assert.ok(ratios.every((r) => r >= 4.5), `kontras: ${ratios.map((r) => r.toFixed(1)).join(', ')}`);
  });

  await check('Seluruh kartu bisa dibuka dengan klik dan dengan keyboard', async () => {
    await openCard('Production Luma DVC');
    await closeAll();
    await card('Content Shoot Navi').getByRole('button', { name: 'Buka detail', exact: true }).focus();
    await page.keyboard.press('Enter');
    await dialog().waitFor();
    await closeAll();
  });

  await check('Unggah thumbnail: dikompres ke WebP, palet ikut gambar, tersimpan setelah reload', async () => {
    await openCard('Production Luma DVC');
    await dialog().getByRole('button', { name: 'Edit job', exact: true }).click();
    await dialog().getByLabel('Pilih thumbnail job').setInputFiles({ name: 'luma.png', mimeType: 'image/png', buffer: await tealPng() });
    await dialog().getByTestId('job-thumbnail-field').locator('img').waitFor();
    assert.match(await dialog().getByTestId('job-thumbnail-field').locator('img').getAttribute('src'), /^data:image\/(webp|jpeg)/);
    await dialog().getByRole('button', { name: 'Simpan perubahan', exact: true }).click();
    await closeAll();
    const h = await hue('Production Luma DVC');
    assert.ok(h >= 180 && h <= 215, `hue ${h}`);
    await page.reload();
    await card('Production Luma DVC').locator('img').waitFor();
    assert.equal(await hue('Production Luma DVC'), h);
  });

  await check('File bukan gambar ditolak dengan pesan yang jelas', async () => {
    await openCard('Production Luma DVC');
    await dialog().getByRole('button', { name: 'Edit job', exact: true }).click();
    await dialog().getByLabel('Pilih thumbnail job').setInputFiles({ name: 'catatan.txt', mimeType: 'text/plain', buffer: Buffer.from('bukan gambar') });
    assert.match(await dialog().getByTestId('job-thumbnail-field').getByRole('alert').textContent(), /harus berupa gambar/);
  });

  await check('Hapus gambar mengembalikan palet client', async () => {
    await dialog().getByRole('button', { name: 'Hapus gambar', exact: true }).click();
    await dialog().getByRole('button', { name: 'Simpan perubahan', exact: true }).click();
    await closeAll();
    assert.equal(await card('Production Luma DVC').locator('img').count(), 0);
    assert.equal(await hue('Production Luma DVC'), lumaClientHue);
  });

  await check('Kalender (compact) memakai Wallet', async () => {
    await go('/hq/calendar');
    await page.getByRole('button', { name: /Tanggal 2026-12-12/ }).click();
    const cards = page.getByTestId('job-card');
    await cards.first().waitFor();
    assert.equal(await cards.first().getAttribute('data-cineva-surface'), 'job-wallet');
    assert.equal(await page.getByTestId('job-list-today').count(), 0);
  });

  await check('Creator: arsip menampilkan Wallet, pulihkan mengosongkan arsip', async () => {
    await go('/creator/jobs');
    await openCard('Reels Luma Studio');
    await dialog().getByRole('button', { name: 'Arsipkan job', exact: true }).click();
    await closeAll();
    await go('/creator/archive');
    assert.equal(await card('Reels Luma Studio').getAttribute('data-cineva-surface'), 'job-wallet');
    await openCard('Reels Luma Studio');
    await dialog().getByRole('button', { name: 'Pulihkan dari arsip', exact: true }).click();
    await closeAll();
    assert.equal(await page.getByTestId('job-card').count(), 0);
  });

  await check('HP 390 dan mode gelap: tanpa overflow horizontal', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await go('/hq/dashboard');
    await page.getByTestId('job-card').first().waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.screenshot({ path: path.join(out, 'hq-mobile-dark.png'), fullPage: true });
    await page.evaluate(() => document.documentElement.classList.remove('dark'));
    await page.setViewportSize({ width: 1440, height: 1000 });
    await go('/hq/projects');
    await page.screenshot({ path: path.join(out, 'hq-projects-1440.png'), fullPage: true });
  });

  await check('Tidak ada exception browser', async () => {
    assert.deepEqual(errors, []);
  });
} catch (error) {
  checks.push({ name: 'E2E failure', status: 'failed', error: error.stack || String(error) });
  await page.screenshot({ path: path.join(out, 'failure.png'), fullPage: true });
  process.stderr.write((error.stack || String(error)) + '\n');
  process.exitCode = 1;
} finally {
  await fs.writeFile(
    path.join(out, 'e2e-results.json'),
    JSON.stringify({ date: '2026-12-13', origin, scope: 'Kartu job Today/Wallet, thumbnail dummy lokal; tanpa database', checks, errors }, null, 2)
  );
  await browser.close();
}
