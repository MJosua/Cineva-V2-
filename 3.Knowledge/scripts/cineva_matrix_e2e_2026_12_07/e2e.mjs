/**
 * Full-lifecycle E2E test: Admin (Create Campaign -> Budget -> Add Multi-Platform Talent -> Approve Storyline -> Request Revision -> Approve QC -> Pay KOL -> Export/Rekap)
 * <-> KOL (Mobile 390x844: Address -> Product -> Receipt -> Storyline -> Draft v1 -> Draft v2 -> Posting -> Insight H+7 -> Request Payout).
 *
 * Serves 1.Frontend/HOTS/dist on 127.0.0.1:4176 (loopback only) so HQ and Creator share localStorage,
 * logs any pageerrors/console errors/overflows/confusion points, and shuts down cleanly.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '../../..');
const distDir = path.join(root, '1.Frontend/HOTS/dist');
const require = createRequire(import.meta.url);
const puppeteer = require(path.join(root, '2.Backend/Integrated-API/node_modules/puppeteer-core'));

const chrome = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(fs.existsSync);
if (!chrome) throw new Error('Chrome/Edge not found');
if (!fs.existsSync(path.join(distDir, 'cineva-preview.html'))) throw new Error('Run npm.cmd run build:frontend first');

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const PORT = 4176;
const ORIGIN = `http://127.0.0.1:${PORT}`;

const server = http.createServer((req, res) => {
  const clean = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/hots\/?/, '');
  const target = path.join(distDir, clean || 'cineva-preview.html');
  const file = fs.existsSync(target) && fs.statSync(target).isFile() ? target : path.join(distDir, 'cineva-preview.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const wibDateOffset = (days) => new Date(Date.now() + 7 * 3_600_000 + days * 86_400_000).toISOString().slice(0, 10);

async function setReactValue(page, selector, value) {
  await page.waitForSelector(selector, { timeout: 8000 });
  const ok = await page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, val);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    return true;
  }, selector, String(value));
  assert.ok(ok, `Field not found: ${selector}`);
}

async function setByAria(page, ariaLabel, value) {
  const sel = `[aria-label="${ariaLabel}"]`;
  await setReactValue(page, sel, value);
}

async function setByLabelText(page, labelText, value) {
  await page.waitForFunction((txt) => [...document.querySelectorAll('label')].some(l => l.textContent.trim().startsWith(txt)), { timeout: 8000 }, labelText);
  const ok = await page.evaluate((txt, val) => {
    const label = [...document.querySelectorAll('label')].find(l => l.textContent.trim().startsWith(txt));
    const el = label?.querySelector('input, textarea, select') || (label?.htmlFor ? document.getElementById(label.htmlFor) : null);
    if (!el) return false;
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, val);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    return true;
  }, labelText, String(value));
  assert.ok(ok, `Labelled field not found: ${labelText}`);
}

async function clickButton(page, exactText) {
  await page.waitForFunction((txt) => [...document.querySelectorAll('button')].some(b => b.textContent.trim() === txt && !b.disabled), { timeout: 8000 }, exactText);
  const clicked = await page.evaluate((txt) => {
    const btn = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === txt && !b.disabled);
    if (btn) btn.click();
    return Boolean(btn);
  }, exactText);
  assert.ok(clicked, `Button not found or disabled: ${exactText}`);
}

async function clickButtonStarts(page, prefix) {
  await page.waitForFunction((txt) => [...document.querySelectorAll('button')].some(b => b.textContent.trim().startsWith(txt) && !b.disabled), { timeout: 8000 }, prefix);
  const clicked = await page.evaluate((txt) => {
    const btn = [...document.querySelectorAll('button')].find(b => b.textContent.trim().startsWith(txt) && !b.disabled);
    if (btn) btn.click();
    return Boolean(btn);
  }, prefix);
  assert.ok(clicked, `Button not found or disabled: ${prefix}`);
}

async function clickAriaButton(page, ariaLabel) {
  const sel = `button[aria-label="${ariaLabel}"]`;
  await page.waitForFunction((s) => { const b = document.querySelector(s); return b && !b.disabled; }, { timeout: 8000 }, sel);
  await page.evaluate((s) => document.querySelector(s).click(), sel);
}

async function waitText(page, needle, timeout = 8000) {
  await page.waitForFunction((n) => document.body.innerText.replace(/\s+/g, ' ').includes(n.replace(/\s+/g, ' ')), { timeout }, needle)
    .catch(() => { throw new Error(`Text never appeared: "${needle}"`); });
}

async function checkViewport(page, label) {
  const res = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  assert.equal(res.overflowX, false, `${label}: horizontal overflow ${res.scrollW} > ${res.innerW}`);
}

const results = [];
const pageErrors = [];
const consoleErrors = [];

const step = async (name, fn) => {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (err) {
    results.push({ name, ok: false, error: err.message });
    console.log(`FAIL  ${name}\n      ${err.message}\n      ${(err.stack || '').split('\n').slice(1, 4).join(' | ')}`);
  }
};

await new Promise(resolve => server.listen(PORT, '127.0.0.1', resolve));
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox'] });

try {
  const context = await browser.createBrowserContext();
  const hqPage = await context.newPage();
  const kolPage = await context.newPage();
  await hqPage.setViewport({ width: 1440, height: 900 });
  await kolPage.setViewport({ width: 390, height: 844 });

  for (const [who, p] of [['HQ', hqPage], ['KOL', kolPage]]) {
    p.on('pageerror', e => pageErrors.push(`${who}: ${e.message}`));
    p.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(`${who}: ${msg.text()}`); });
  }

  const CAMP_TITLE = 'E2E Campaign Liquid Mint Des 2026';

  // 1. Admin creates campaign + configures Matrix Budget
  await step('1. HQ creates campaign & configures Matrix Budget (Deal Awal/Final, Piutang, 60% Cineva)', async () => {
    await hqPage.goto(`${ORIGIN}/hots/cineva-preview.html#/hq/campaigns`, { waitUntil: 'networkidle0' });
    await waitText(hqPage, 'Campaign operations');
    await clickButton(hqPage, 'Buat campaign');
    await setByLabelText(hqPage, 'Nama campaign', CAMP_TITLE);
    await setByLabelText(hqPage, 'Brand campaign', 'Mint Vape Labs');
    await setByLabelText(hqPage, 'Brief campaign', 'Review rasa Mint Vape Labs di TikTok & IG Reels.');
    await setByLabelText(hqPage, 'Objective campaign', 'Awareness produk Desember 2026');
    await setByLabelText(hqPage, 'Target audience', 'Vaper aktif 18+');
    await setByLabelText(hqPage, 'Key messaging', 'Segar, ramah cartridge, anti gosong.');
    await setByLabelText(hqPage, 'Nama batch pertama', 'Batch E2E 1');
    await setByLabelText(hqPage, 'Deadline draft', wibDateOffset(5));
    await setByLabelText(hqPage, 'Biaya per SOW', '175000');
    await setByLabelText(hqPage, 'Syarat usia minimum', '18');
    await setByLabelText(hqPage, 'ACC storyline', 'yes');
    await clickButton(hqPage, 'Simpan campaign');
    await waitText(hqPage, CAMP_TITLE);

    // Budget
    await clickButton(hqPage, 'Atur budget');
    await setReactValue(hqPage, '#budget-talents', '10');
    await setReactValue(hqPage, '#budget-cap', '2150000');
    await setReactValue(hqPage, '#budget-planned', '175000');
    await setReactValue(hqPage, '#budget-final-talents', '8');
    await setReactValue(hqPage, '#budget-product-receivable', '100000');
    await setReactValue(hqPage, '#budget-cineva-share', '60');
    await clickButton(hqPage, 'Simpan budget');
    await waitText(hqPage, 'Deal Awal');
    await waitText(hqPage, 'Realisasi Final');
    await checkViewport(hqPage, 'HQ Ringkasan');
  });

  // 2. Admin adds product + Multi-Platform Assignment + Finance fee
  await step('2. HQ adds product, Multi-Platform Assignment (TikTok + IG), and Finance nominal', async () => {
    await clickButton(hqPage, 'Pendaftar & Setup');
    await hqPage.evaluate(() => {
      const sum = [...document.querySelectorAll('summary')].find(s => s.textContent.includes('Produk & milestone'));
      if (sum) sum.click();
    });
    await setByLabelText(hqPage, 'Nama produk', 'Liquid Test Mint');
    await setByLabelText(hqPage, 'Varian produk', 'Saltnic 30ml');
    await setByLabelText(hqPage, 'Harga acuan produk', '110000');
    await clickButton(hqPage, 'Tambah produk');
    await waitText(hqPage, 'Liquid Test Mint');

    await clickButton(hqPage, 'Tambah talent assignment');
    await setByLabelText(hqPage, 'Batch assignment', 'batch-1');
    await setByLabelText(hqPage, 'Identitas Creator', 'creator-1');
    await setByLabelText(hqPage, 'Nama talent', 'KOL E2E Tester');
    await setByLabelText(hqPage, 'Platform utama', 'TikTok');
    await setByLabelText(hqPage, 'Akun sosial utama', '@kol_tt_e2e');
    await setByLabelText(hqPage, 'Tanggal snapshot akun', wibDateOffset(-1));
    await setByLabelText(hqPage, 'Output 1 (SOW utama)', '1x TikTok Video E2E');
    await setByLabelText(hqPage, 'Tujuan output 1', 'creator');
    await setByLabelText(hqPage, 'Deadline output 1', wibDateOffset(5));
    await setByLabelText(hqPage, 'Output 2', '1x IG Reels E2E');
    await setByLabelText(hqPage, 'Platform output 2', 'Instagram');
    await setByLabelText(hqPage, 'Akun sosial 2', '@kol_ig_e2e');
    await setByLabelText(hqPage, 'Tujuan output 2', 'creator');
    await setByLabelText(hqPage, 'Deadline output 2', wibDateOffset(6));
    await clickButton(hqPage, 'Simpan assignment');

    await clickButtonStarts(hqPage, 'Talent & QC');
    await waitText(hqPage, 'KOL E2E Tester');
    await setByAria(hqPage, 'feeAmount', '175000');
    await setByAria(hqPage, 'marketingAmount', '30000');
    await setByAria(hqPage, 'productBenefitAmount', '110000');
    await clickButton(hqPage, 'Simpan nominal talent');
    await waitText(hqPage, 'Rp 175.000');
  });

  // 3. KOL Mobile 390px: select campaign, address, choose product BEFORE receipt, submit storyline
  await step('3. KOL (390px Mobile) saves address, selects product, confirms receipt & submits storyline', async () => {
    await kolPage.goto(`${ORIGIN}/hots/cineva-preview.html#/creator/campaigns`, { waitUntil: 'networkidle0' });
    await waitText(kolPage, 'Kelola brief');
    await setByAria(kolPage, 'Pilih campaign', await kolPage.evaluate((title) => {
      const sel = document.querySelector('select[aria-label="Pilih campaign"]');
      const opt = [...(sel?.options || [])].find(o => o.textContent.includes(title));
      return opt ? opt.value : '';
    }, CAMP_TITLE));
    await clickButtonStarts(kolPage, 'Talent & QC');
    await waitText(kolPage, 'KOL E2E Tester');
    await checkViewport(kolPage, 'KOL 390px Talent & QC');

    await setByAria(kolPage, 'Nama penerima', 'KOL E2E Tester');
    await setByAria(kolPage, 'Telepon penerima', '081234567890');
    await setByAria(kolPage, 'Alamat lengkap', 'Jl. Merdeka No. 10, Bandung');
    await clickButton(kolPage, 'Simpan alamat');
    await waitText(kolPage, 'Jl. Merdeka No. 10, Bandung');

    const prodVal = await kolPage.evaluate(() => {
      const sel = document.querySelector('select[aria-label="Pilihan produk KOL E2E Tester"]');
      return sel?.options[1]?.value || '';
    });
    assert.ok(prodVal, 'Product option missing');
    await setByAria(kolPage, 'Pilihan produk KOL E2E Tester', prodVal);
    await waitText(kolPage, 'Liquid Test Mint · Saltnic 30ml');

    await clickButton(kolPage, 'Produk sudah saya terima');
    await waitText(kolPage, 'Diterima');

    await setByAria(kolPage, 'Storyline', 'Scene 1: unboxing Mint Vape Labs, tunjukkan kemasan & CTA vapestore.');
    await clickButton(kolPage, 'Setor storyline');
    await waitText(kolPage, 'Versi 1');
  });

  // 4. Admin approves storyline
  await step('4. HQ approves KOL storyline', async () => {
    await hqPage.reload({ waitUntil: 'networkidle0' });
    await clickButton(hqPage, CAMP_TITLE);
    await clickButtonStarts(hqPage, 'Talent & QC');
    await clickButton(hqPage, 'ACC');
    await waitText(hqPage, 'KOL Manager: ACC');
  });

  // 5. KOL submits Draft v1 for both TikTok & Instagram
  await step('5. KOL submits multi-platform drafts (TikTok + Instagram)', async () => {
    await kolPage.reload({ waitUntil: 'networkidle0' });
    await setByAria(kolPage, 'Pilih campaign', await kolPage.evaluate((title) => {
      const sel = document.querySelector('select[aria-label="Pilih campaign"]');
      const opt = [...(sel?.options || [])].find(o => o.textContent.includes(title));
      return opt ? opt.value : '';
    }, CAMP_TITLE));
    await clickButtonStarts(kolPage, 'Talent & QC');

    await setByAria(kolPage, 'URL draft 1x TikTok Video E2E', 'https://example.test/tt-v1');
    await clickAriaButton(kolPage, 'Kirim draft 1x TikTok Video E2E');
    await setByAria(kolPage, 'URL draft 1x IG Reels E2E', 'https://example.test/ig-v1');
    await clickAriaButton(kolPage, 'Kirim draft 1x IG Reels E2E');
    await waitText(kolPage, 'Menunggu QC · Draft versi 1');
  });

  // 6. HQ requests revision on TikTok, approves IG Reels
  await step('6. HQ requests revision on TikTok & dual-approves IG Reels', async () => {
    await hqPage.reload({ waitUntil: 'networkidle0' });
    await clickButton(hqPage, CAMP_TITLE);
    await clickButtonStarts(hqPage, 'Talent & QC');

    await setByAria(hqPage, 'Catatan QC 1x TikTok Video E2E', 'Perjelas label harga di detik akhir.');
    await clickAriaButton(hqPage, 'Minta revisi 1x TikTok Video E2E');
    await waitText(hqPage, 'Perlu revisi · Draft versi 1');

    // Dual approval for IG Reels
    await hqPage.evaluate(() => {
      for (const label of ['persetujuan client 1x IG Reels E2E', 'kesepakatan owner Cineva 1x IG Reels E2E']) {
        const cb = document.querySelector(`input[type="checkbox"][aria-label="${label}"]`);
        if (cb && !cb.checked) cb.click();
      }
    });
    await clickAriaButton(hqPage, 'Setujui QC 1x IG Reels E2E');
    await waitText(hqPage, 'QC disetujui · Draft versi 1');
  });

  // 7. KOL submits Draft v2 for TikTok -> HQ approves
  await step('7. KOL submits TikTok Draft v2 & HQ approves QC', async () => {
    await kolPage.reload({ waitUntil: 'networkidle0' });
    await setByAria(kolPage, 'Pilih campaign', await kolPage.evaluate((title) => {
      const sel = document.querySelector('select[aria-label="Pilih campaign"]');
      const opt = [...(sel?.options || [])].find(o => o.textContent.includes(title));
      return opt ? opt.value : '';
    }, CAMP_TITLE));
    await clickButtonStarts(kolPage, 'Talent & QC');
    await waitText(kolPage, 'Perjelas label harga di detik akhir.');

    await setByAria(kolPage, 'URL draft 1x TikTok Video E2E', 'https://example.test/tt-v2');
    await clickAriaButton(kolPage, 'Kirim draft 1x TikTok Video E2E');
    await waitText(kolPage, 'Menunggu QC · Draft versi 2');

    await hqPage.reload({ waitUntil: 'networkidle0' });
    await clickButton(hqPage, CAMP_TITLE);
    await clickButtonStarts(hqPage, 'Talent & QC');
    await hqPage.evaluate(() => {
      for (const label of ['persetujuan client 1x TikTok Video E2E', 'kesepakatan owner Cineva 1x TikTok Video E2E']) {
        const cb = document.querySelector(`input[type="checkbox"][aria-label="${label}"]`);
        if (cb && !cb.checked) cb.click();
      }
    });
    await clickAriaButton(hqPage, 'Setujui QC 1x TikTok Video E2E');
    await waitText(hqPage, 'QC disetujui · Draft versi 2');
  });

  // 8. KOL records Posting + Insight H+7 (using postedAt 8 days ago so H+7 is due today) + Requests Payout
  await step('8. KOL records Posting, Insight H+7 & requests payout', async () => {
    await kolPage.reload({ waitUntil: 'networkidle0' });
    await setByAria(kolPage, 'Pilih campaign', await kolPage.evaluate((title) => {
      const sel = document.querySelector('select[aria-label="Pilih campaign"]');
      const opt = [...(sel?.options || [])].find(o => o.textContent.includes(title));
      return opt ? opt.value : '';
    }, CAMP_TITLE));
    await clickButtonStarts(kolPage, 'Talent & QC');

    const postDate = wibDateOffset(0);
    await setByAria(kolPage, 'URL posting 1x TikTok Video E2E', 'https://vt.tiktok.com/e2e-tt');
    await setByAria(kolPage, 'Tanggal posting 1x TikTok Video E2E', postDate);
    await clickAriaButton(kolPage, 'Simpan posting 1x TikTok Video E2E');
    await waitText(kolPage, 'Buka posting');

    await setByAria(kolPage, 'URL posting 1x IG Reels E2E', 'https://instagram.com/reel/e2e-ig');
    await setByAria(kolPage, 'Tanggal posting 1x IG Reels E2E', postDate);
    await clickAriaButton(kolPage, 'Simpan posting 1x IG Reels E2E');

    // Record Insights for both deliverables
    for (const deliv of ['1x TikTok Video E2E', '1x IG Reels E2E']) {
      await setByAria(kolPage, `Likes ${deliv}`, '120');
      await setByAria(kolPage, `Comments ${deliv}`, '15');
      await setByAria(kolPage, `Shares ${deliv}`, '8');
      await setByAria(kolPage, `Saves ${deliv}`, '20');
      await setByAria(kolPage, `Reposts ${deliv}`, '2');
      await setByAria(kolPage, `Views ${deliv}`, '2500');
      await kolPage.evaluate((title) => {
        const card = [...document.querySelectorAll('[data-testid="campaign-insight"]')].find(c => c.textContent.includes(title));
        const btn = [...(card?.querySelectorAll('button') || [])].find(b => b.textContent.trim() === 'Simpan snapshot insight');
        if (btn) btn.click();
      }, deliv);
    }

    await clickButton(kolPage, 'Ajukan payout');
    await waitText(kolPage, 'Diajukan — belum dibayar');
  });

  // 9. HQ pays KOL & verifies Lunas
  await step('9. HQ records payout Rp 175.000 & verifies Lunas', async () => {
    await hqPage.reload({ waitUntil: 'networkidle0' });
    await clickButton(hqPage, CAMP_TITLE);
    await clickButtonStarts(hqPage, 'Talent & QC');
    await waitText(hqPage, 'Diajukan — belum dibayar');
    await setByAria(hqPage, 'Nominal payout', '175000');
    await setByAria(hqPage, 'Bukti payout', 'TRF-E2E-20261207');
    await clickButton(hqPage, 'Catat payout');
    await waitText(hqPage, 'Lunas');
    await waitText(hqPage, 'TRF-E2E-20261207');
  });

  // 10. HQ Content Planner Dual Mode, Worksheet Export & Rekap 2026
  await step('10. HQ verifies Content Planner Editor mode, Worksheet Export & Rekap 2026', async () => {
    await clickButton(hqPage, 'Content Planner');
    await clickButton(hqPage, 'Mode Produksi Editor');
    await waitText(hqPage, 'Shotlist');
    await waitText(hqPage, 'E-Link');

    await clickButton(hqPage, 'Export Worksheet ▾');
    await waitText(hqPage, 'Unduh Worksheet (.xlsx)');
    await waitText(hqPage, 'Salin Format Google Docs');

    await hqPage.evaluate(() => {
      const sum = [...document.querySelectorAll('summary')].find(s => s.textContent.includes('Rekap 2026'));
      if (sum) sum.click();
    });
    await waitText(hqPage, CAMP_TITLE);
    await checkViewport(hqPage, 'HQ Final');
  });

  console.log('\n=== SUMMARY ===');
  console.log('Passed:', results.filter(r => r.ok).length, '/', results.length);
  console.log('Page errors:', pageErrors);
  console.log('Console errors:', consoleErrors);
  if (results.some(r => !r.ok) || pageErrors.length || consoleErrors.length) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  server.close();
}
