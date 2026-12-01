/**
 * Repeatable browser e2e for the KOL pilot: admin and two KOL accounts against the real router and the
 * disposable MySQL. Loopback only. It resets the dev database, starts the API harness and a static server for a
 * frontend build made with VITE_API_URL=http://127.0.0.1:3470, drives Chrome, and cleans up.
 *
 *   1) (once per UI change) from 1.Frontend/HOTS:
 *      VITE_API_URL=http://127.0.0.1:3470 npx vite build --outDir <dist> --emptyOutDir
 *   2) CINEVA_E2E_DIST=<dist> node 3.Knowledge/scripts/kol_pilot_2026_12_01/e2e_ui.cjs
 * Optional: CINEVA_CHROME=<path to chrome.exe or msedge.exe>.
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const api = path.resolve(__dirname, '../../../2.Backend/Integrated-API');
const puppeteer = require(path.join(api, 'node_modules', 'puppeteer-core'));
const { reset, DB, cfg } = require('./dev_db.cjs');
const mysql2 = require(path.join(api, 'node_modules', 'mysql2', 'promise'));
// The product counts days in WIB (UTC+7); between 00:00 and 07:00 WIB the UTC date is still yesterday, so dates the app compares with "today" use this.
const wibDay = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
const dayOffset = days => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
// React controlled date inputs need the native setter plus an input event; typing digits depends on the browser locale.
const setDate = (page, id, value) => page.evaluate((selector, next) => { const el = document.querySelector(selector); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, next); el.dispatchEvent(new Event('input', { bubbles: true })); }, `#${id}`, value);

const API = 'http://127.0.0.1:3470', WEB_PORT = 8080;
const dist = process.env.CINEVA_E2E_DIST;
const chrome = process.env.CINEVA_CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
if (!dist || !fs.existsSync(path.join(dist, 'index.html'))) throw new Error('Set CINEVA_E2E_DIST to a frontend build made with VITE_API_URL=http://127.0.0.1:3470');
if (!chrome) throw new Error('No Chrome/Edge found; set CINEVA_CHROME');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon' };
const web = http.createServer((req, res) => {
  const clean = decodeURIComponent(req.url.split('?')[0]).replace(/^\/hots\/?/, '');
  const file = path.join(dist, path.normalize(clean).replace(/^(\.\.[\\/])+/, ''));
  const target = clean && fs.existsSync(file) && fs.statSync(file).isFile() ? file : path.join(dist, 'index.html');
  res.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream' });
  fs.createReadStream(target).pipe(res);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
let browserRef;
const step = async (name, fn) => {
  try { await fn(); results.push([name, true]); console.log(`PASS  ${name}`); }
  catch (error) {
    results.push([name, false, error.message]);
    console.log(`FAIL  ${name}\n      ${error.message.split('\n')[0]}`);
    if (process.env.CINEVA_E2E_DEBUG && browserRef) {
      console.log(`      at ${(error.stack.split('\n').find(line => line.includes('e2e_ui.cjs')) || '').trim()}`);
      for (const page of await browserRef.pages()) console.log(`      [${page.url().replace(/^.*\/hots/, '')}] ${(await text(page).catch(() => '')).replace(/\s+/g, ' ').slice(0, 260)}`);
    }
  }
};
const token = async user => (await (await fetch(`${API}/dev/token?user=${user}`)).json()).token;

async function open(browser, user, viewport, url) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const t = await token(user);
  await page.evaluateOnNewDocument(value => { localStorage.setItem('hots_tokek', value); localStorage.setItem('isAuthenticated', 'true'); }, t);
  page.errors = [];
  page.on('pageerror', error => page.errors.push(error.message));
  await page.goto(`http://127.0.0.1:${WEB_PORT}/hots${url}`, { waitUntil: 'domcontentloaded' });
  return page;
}
const text = page => page.evaluate(() => document.querySelector('main')?.innerText ?? '');
// Case-insensitive: headings are uppercased by CSS and innerText reflects that.
const waitText = async (page, needle, timeout = 8000) => { await page.bringToFront(); return page.waitForFunction(value => (document.querySelector('main')?.innerText ?? '').toLowerCase().includes(value.toLowerCase()), { timeout, polling: 100 }, needle)
  .catch(() => { throw new Error(`text never appeared: "${needle}"`); }); };
const clickText = async (page, label, selector = 'button, a') => {
  await page.bringToFront();
  const ok = await page.evaluate((needle, sel) => { const el = [...document.querySelectorAll(sel)].find(node => node.textContent.trim() === needle && !node.disabled); if (el) el.click(); return Boolean(el); }, label, selector);
  assert.ok(ok, `control not found or disabled: ${label}`);
};
const type = async (page, id, value) => { await page.click(`#${id}`); await page.keyboard.down('Control'); await page.keyboard.press('A'); await page.keyboard.up('Control'); await page.type(`#${id}`, value); };
// Campaign Operations preview (local dummy repository, shared by the HQ and Creator routes through localStorage).
const setField = (page, selector, value) => page.evaluate((sel, next) => {
  const el = document.querySelector(sel);
  if (!el) throw new Error(`field not found: ${sel}`);
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, next);
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
}, selector, value);
const clickStarts = async (page, prefix) => {
  const ok = await page.evaluate(needle => { const el = [...document.querySelectorAll('button')].find(node => node.textContent.trim().startsWith(needle) && !node.disabled); if (el) el.click(); return Boolean(el); }, prefix);
  assert.ok(ok, `button not found or disabled: ${prefix}`);
};
const tick = (page, label) => page.evaluate(needle => { const el = document.querySelector(`input[type=checkbox][aria-label="${needle}"]`); if (!el) throw new Error(`checkbox not found: ${needle}`); if (!el.checked) el.click(); }, label);
// Whitespace is normalised on both sides: Intl formats Rupiah with a non-breaking space.
const bodyHas = (page, needle, timeout = 8000) => page.waitForFunction(value => document.body.innerText.replace(/\s+/g, ' ').includes(value.replace(/\s+/g, ' ')), { timeout, polling: 100 }, needle);
const articleText = (page, label) => page.evaluate(sel => document.querySelector(sel)?.innerText ?? '', `article[aria-label="${label}"]`);
const preview = (page, hash) => page.goto(`http://127.0.0.1:${WEB_PORT}/hots/cineva-preview.html#${hash}`, { waitUntil: 'domcontentloaded' });
const firstReelsTitle = page => page.evaluate(() => { const el = [...document.querySelectorAll('button')].find(node => node.textContent.trim().startsWith('Kirim draft 1x Reels')); return el ? el.textContent.trim().slice('Kirim draft '.length) : ''; });
const setByLabel = (page, labelText, value) => page.evaluate((needle, next) => {
  const label = [...document.querySelectorAll('label')].find(node => node.textContent.trim().startsWith(needle));
  const el = label?.querySelector('input, textarea');
  if (!el) throw new Error(`labelled field not found: ${needle}`);
  Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set.call(el, next);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}, labelText, value);
const tickByLabel = (page, labelText) => page.evaluate(needle => { const label = [...document.querySelectorAll('label')].find(node => node.textContent.trim().startsWith(needle)); if (!label) throw new Error(`checkbox label not found: ${needle}`); const box = label.querySelector('input'); if (!box.checked) box.click(); }, labelText);
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const tabs = page => page.evaluate(() => [...new Set([...document.querySelectorAll('nav[aria-label="Menu utama"] a')].map(a => a.textContent.trim()))]);

(async () => {
  await reset();
  const server = spawn(process.execPath, ['--experimental-strip-types', '--no-warnings', path.join(__dirname, 'e2e_server.cjs')], { stdio: 'ignore' });
  await new Promise(resolve => web.listen(WEB_PORT, '127.0.0.1', resolve));
  for (let i = 0; i < 30; i++) { try { await fetch(`${API}/auth/ping`); break; } catch { await sleep(300); } }
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox'] });
  browserRef = browser;
  const desktop = { width: 1280, height: 800 }, phone = { width: 375, height: 812 }, narrow = { width: 320, height: 640 };
  try {
    let kol;
    await step('KOL: empty catalog is explained and the Admin menu is hidden', async () => {
      kol = await open(browser, 9, phone, '/kol/jobs');
      await waitText(kol, 'Belum ada job yang dibuka');
      assert.deepEqual(await tabs(kol), ['Cari Job', 'Job Saya']);
    });

    const admin = await open(browser, 8, desktop, '/kol/admin');
    await step('Admin: desk lists the draft job and shows the Admin menu', async () => {
      await waitText(admin, 'Visit Cimol Bandung');
      assert.ok((await tabs(admin)).includes('Admin'));
      await clickText(admin, 'Visit Cimol Bandung', 'h3');
      await waitText(admin, 'Belum ada pelamar');
    });
    await step('Admin: empty brief is rejected with a message per field', async () => {
      await clickText(admin, 'Terbitkan');
      await waitText(admin, 'SOW wajib diisi.');
      const body = await text(admin);
      for (const message of ['Isi minimal satu deliverable', 'Fee wajib angka rupiah']) assert.ok(body.includes(message), message);
    });
    await step('Admin: valid brief publishes revision 1 and the panel moves to revision 2', async () => {
      await type(admin, 'brief-sow', '1x video visit ke outlet Cimol Bandung');
      await type(admin, 'deliverable-0-title', 'Reels TikTok owning');
      await clickText(admin, 'Tambah deliverable');
      await type(admin, 'deliverable-1-title', 'Checkout produk (dibayar brand)');
      await admin.click('#deliverable-1-title ~ div input[type=checkbox]');
      await type(admin, 'brief-fee', '350000');
      await type(admin, 'brief-niches', 'Foodies, Lifestyle');
      await type(admin, 'brief-minFollowers', '1000');
      await clickText(admin, 'Tambah pertanyaan');
      await type(admin, 'question-0-label', 'Hari kunjungan');
      await admin.select('#question-0-type', 'select');
      await type(admin, 'question-0-options', 'Sabtu');
      await clickText(admin, 'Terbitkan');
      await waitText(admin, 'pilihan butuh minimal dua opsi');
      await type(admin, 'question-0-options', 'Sabtu, Minggu');
      await clickText(admin, 'Tambah pertanyaan');
      await type(admin, 'question-1-label', 'Jumlah orang');
      await admin.select('#question-1-type', 'number');
      await clickText(admin, 'Terbitkan');
      await waitText(admin, 'Rencana deliverable'); // titles without deadlines are a plain list, which the bridge refuses in words
      await setDate(admin, 'deliverable-0-deadline', dayOffset(10));
      await clickText(admin, 'Terbitkan');
      await waitText(admin, 'Isi tenggat untuk semua deliverable');
      await setDate(admin, 'deliverable-1-deadline', dayOffset(10));
      await clickText(admin, 'Terbitkan');
      await waitText(admin, 'Job terbit (revisi brief 1).');
      await waitText(admin, 'Terbitkan revisi brief 2');
      assert.equal(await admin.$eval('#brief-sow', el => el.value), '', 'form is reset after publishing');
      assert.equal((await admin.$$('[id^="question-"]')).length, 0, 'questions are cleared after publishing');
    });

    await step('KOL (phone): catalog card shows fee, platform, niche; filters narrow the list', async () => {
      await kol.reload({ waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Rp350.000');
      const body = await text(kol);
      for (const part of ['Visit Cimol Bandung', 'TikTok', 'Foodies', 'Lifestyle']) assert.ok(body.includes(part), part);
      await clickText(kol, 'Foodies', 'button');
      await kol.waitForFunction(() => location.search.includes('niche=Foodies'), { polling: 100 });
      await clickText(kol, 'Instagram', 'button');
      if (process.env.CINEVA_E2E_DEBUG) { await sleep(1500); console.log(`      [debug] after Instagram: ${kol.url()} | ${(await text(kol)).replace(/\s+/g, ' ').slice(0, 200)}`); }
      await waitText(kol, 'Tidak ada job yang cocok dengan filter.');
      const url = kol.url();
      assert.ok(url.includes('niche=Foodies') && url.includes('platform=Instagram'), `both filters kept: ${url}`);
      await clickText(kol, 'Reset filter');
      await waitText(kol, 'Rp350.000');
      assert.ok(!kol.url().includes('niche='), 'reset clears the URL filters');
    });
    await step('KOL (phone): text search is debounced into the URL and filters server-side', async () => {
      await kol.type('#catalog-q', 'zzz-tidak-ada');
      await waitText(kol, 'Tidak ada job yang cocok dengan filter.');
      assert.match(kol.url(), /q=zzz-tidak-ada/);
      await kol.click('#catalog-q', { clickCount: 3 });
      await kol.keyboard.press('Backspace');
      await waitText(kol, 'Rp350.000');
    });
    await step('KOL (phone): detail shows the brief and apply asks for confirmation first', async () => {
      await clickText(kol, 'Visit Cimol Bandung', 'h3');
      await waitText(kol, 'DELIVERABLE'); // section headings are uppercased by CSS, and innerText reflects that
      const body = await text(kol);
      for (const part of ['Rp350.000', 'Reels TikTok owning', 'tenggat', 'output brand, tanpa posting']) assert.ok(body.includes(part), part);
      await clickText(kol, 'Ajukan lamaran');
      await kol.waitForSelector('[role=dialog]');
      await clickText(kol, 'Batal');
      assert.equal((await kol.$$('[role=dialog]')).length, 0);
    });
    await step('KOL (phone): confirmed application is recorded and cannot be repeated', async () => {
      await clickText(kol, 'Ajukan lamaran');
      await waitText(kol, 'Akun yang dipakai: TikTok @kol_satu');
      await waitText(kol, '12.000 pengikut');
      await clickText(kol, 'Kirim lamaran');
      await waitText(kol, 'Wajib diisi.');
      assert.equal(await kol.evaluate(() => document.activeElement?.id), 'answer-hari_kunjungan', 'focus moves to the first invalid field');
      await kol.select('#answer-hari_kunjungan', 'Sabtu');
      await type(kol, 'answer-jumlah_orang', 'abc');
      await clickText(kol, 'Kirim lamaran');
      await waitText(kol, 'Isi dengan angka.');
      await type(kol, 'answer-jumlah_orang', '2');
      await clickText(kol, 'Kirim lamaran');
      await waitText(kol, 'Lamaran terkirim.');
      await waitText(kol, 'Menunggu keputusan PIC');
      assert.ok((await text(kol)).includes('sudah tercatat'));
      assert.equal(await kol.evaluate(() => [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Ajukan lamaran')), false);
    });
    await step('KOL (phone): Job Saya lists the application under Lamaran', async () => {
      await clickText(kol, 'Job Saya', 'a');
      await waitText(kol, 'Menunggu keputusan PIC');
      assert.ok((await text(kol)).includes('Visit Cimol Bandung'));
    });

    const kol2 = await open(browser, 10, phone, '/kol/jobs/1');
    await step('Second KOL: a brief republished mid-form is caught, then the KOL applies on the new revision', async () => {
      await waitText(kol2, 'Ajukan lamaran');
      await clickText(kol2, 'Ajukan lamaran');
      await waitText(kol2, 'Akun yang dipakai: TikTok @kol_dua');
      const republished = await fetch(`${API}/hots_jobmarketplace/publish-job`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token(8)}` },
        body: JSON.stringify({ job_id: 1, brief: { sow: '1x video visit ke outlet Cimol Bandung', deliverables: ['Reels TikTok owning', 'Checkout produk (dibayar brand)'], deliverable_plan: [{ title: 'Reels TikTok owning', deadline: dayOffset(10), output_owner: 'creator' }, { title: 'Checkout produk (dibayar brand)', deadline: dayOffset(10), output_owner: 'brand' }], fee_idr: 350000, niches: ['Foodies', 'Lifestyle'],
          form: [{ key: 'hari_kunjungan', label: 'Hari kunjungan', type: 'select', required: true, options: ['Sabtu', 'Minggu'] }, { key: 'jumlah_orang', label: 'Jumlah orang', type: 'number', required: true }], requirements: { min_followers: 1000 } } }),
      });
      assert.equal(republished.status, 200);
      await kol2.select('#answer-hari_kunjungan', 'Minggu');
      await type(kol2, 'answer-jumlah_orang', '1');
      await clickText(kol2, 'Kirim lamaran');
      await waitText(kol2, 'Brief job ini sudah diperbarui');
      await waitText(kol2, 'Ajukan lamaran');
      await clickText(kol2, 'Ajukan lamaran');
      await kol2.select('#answer-hari_kunjungan', 'Minggu');
      await type(kol2, 'answer-jumlah_orang', '1');
      await clickText(kol2, 'Kirim lamaran');
      await waitText(kol2, 'Lamaran terkirim.');
    });

    await step('Admin: confirms the first applicant, the second sees a full quota', async () => {
      await admin.reload({ waitUntil: 'domcontentloaded' });
      await waitText(admin, 'Visit Cimol Bandung');
      await clickText(admin, 'Visit Cimol Bandung', 'h3');
      await waitText(admin, 'KOL Dua');
      const queue = (await text(admin)).replace(/\s+/g, ' '); // dt/dd pairs render with tabs or line breaks between them
      for (const part of ['TikTok @kol_satu · 12.000 pengikut', 'Hari kunjungan: Sabtu', 'Jumlah orang: 2', 'TikTok @kol_dua · 3.000 pengikut', 'Hari kunjungan: Minggu']) assert.ok(queue.includes(part), part);
      await clickText(admin, 'Konfirmasi slot');
      await waitText(admin, 'Slot KOL Satu dikonfirmasi.');
      await waitText(admin, 'Kuota penuh.');
      assert.equal(await admin.evaluate(() => [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Konfirmasi slot')), false);
    });
    await step('Bridge: the confirmed slot is a Campaign Operations assignment with the agreed fee and deliverables', async () => {
      const db = await mysql2.createConnection({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, database: DB });
      try {
        const [campaigns] = await db.query('SELECT campaign_id, title, owner_user_id FROM t_cineva_campaign');
        assert.deepEqual(campaigns.map(row => [row.campaign_id, row.title, row.owner_user_id]), [['job-1', 'Visit Cimol Bandung', 8]]);
        const [assignments] = await db.query('SELECT assignment_id, creator_name, fee_amount FROM t_cineva_assignment');
        assert.equal(assignments.length, 1, 'only the confirmed KOL, not the pending one');
        assert.deepEqual([assignments[0].creator_name, Number(assignments[0].fee_amount)], ['KOL Satu', 350000]);
        const [items] = await db.query('SELECT title, posting_required, output_owner FROM t_cineva_deliverable ORDER BY deliverable_id');
        assert.deepEqual(items.map(row => [row.title, row.posting_required, row.output_owner]), [['Reels TikTok owning', 1, 'creator'], ['Checkout produk (dibayar brand)', 0, 'brand']]);
      } finally { await db.end(); }
    });
    await step('Admin: rejecting needs a reason, then the reason is sent to the KOL', async () => {
      await clickText(admin, 'Tolak');
      const narrowAdmin = await open(browser, 8, narrow, '/kol/admin'); // the same form on a 320px phone must not overflow
      await waitText(narrowAdmin, 'Visit Cimol Bandung');
      await clickText(narrowAdmin, 'Visit Cimol Bandung', 'h3');
      await waitText(narrowAdmin, 'KOL Dua');
      await clickText(narrowAdmin, 'Tolak');
      await waitText(narrowAdmin, 'Alasan penolakan (dibaca KOL)');
      assert.ok((await overflow(narrowAdmin)) <= 0, `rejection form overflows by ${await overflow(narrowAdmin)}px at 320px`);
      await narrowAdmin.close();
      await admin.bringToFront();
      await clickText(admin, 'Kirim penolakan');
      await waitText(admin, 'Tulis alasan penolakan agar KOL tahu langkah selanjutnya.');
      await type(admin, 'reject-reason', 'Niche belum sesuai dengan brief.');
      await clickText(admin, 'Kirim penolakan');
      await waitText(admin, 'Lamaran KOL Dua ditolak. Alasan terkirim ke KOL.');
      assert.equal(await admin.evaluate(() => [...document.querySelectorAll('button')].some(b => ['Tolak', 'Kirim penolakan'].includes(b.textContent.trim()))), false, 'no action left on a decided application');
    });
    await step('KOL (second): sees the reason in Job Saya and on the job, and cannot apply again', async () => {
      await kol2.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/mine?group=selesai`, { waitUntil: 'domcontentloaded' });
      await waitText(kol2, 'Alasan dari PIC: Niche belum sesuai dengan brief.');
      await waitText(kol2, 'Tidak dilanjutkan');
      await kol2.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/jobs/1`, { waitUntil: 'domcontentloaded' });
      await waitText(kol2, 'Alasan dari PIC: Niche belum sesuai dengan brief.');
      await waitText(kol2, 'tidak dilanjutkan. Satu kreator hanya dapat melamar satu kali per job.');
      assert.equal(await kol2.evaluate(() => [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Ajukan lamaran')), false);
    });
    await step('KOL: the confirmed slot appears under Aktif; the rejected KOL has nothing pending', async () => {
      await kol.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/mine?group=aktif`, { waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Slot dikonfirmasi');
      await kol2.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/mine`, { waitUntil: 'domcontentloaded' });
      await waitText(kol2, 'Belum ada lamaran yang menunggu keputusan.');
    });
    // ---- Live work flow for the confirmed KOL: draft link -> admin review -> posting -> insight -> payout (Campaign Operations API, real database) ----
    const live = { reviewPage: null };
    await step('KOL (live): opens the confirmed slot, the brand part needs nothing, payout is closed', async () => {
      await kol.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/mine?group=aktif`, { waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Slot dikonfirmasi');
      await kol.evaluate(() => [...document.querySelectorAll('a')].find(node => node.textContent.includes('Visit Cimol Bandung')).click());
      await waitText(kol, 'Pekerjaan saya');
      await waitText(kol, 'Reels TikTok owning');
      const view = (await text(kol)).replace(/\s+/g, ' ');
      for (const part of ['Disiapkan brand', 'Kirim draft', 'Rp 350.000', '○ Semua posting wajib sudah tayang']) assert.ok(view.includes(part), part);
      assert.equal(await kol.evaluate(() => [...document.querySelectorAll('button')].find(node => node.textContent.trim() === 'Ajukan pencairan')?.disabled), true, 'payout is closed before the work is done');
    });
    await step('KOL (live): sends the draft link and waits for review', async () => {
      await setField(kol, '#url-pickup-1-d1', 'https://drive.example.test/kol-satu/draft-1');
      await clickText(kol, 'Kirim draft');
      await waitText(kol, 'Draft terkirim. Menunggu review admin.');
      assert.ok((await text(kol)).includes('Menunggu review admin'));
    });
    await step('Admin (live): reviews the link and asks for a revision; the KOL sees the note and resends', async () => {
      live.reviewPage = await open(browser, 8, desktop, '/kol/admin/review');
      const review = live.reviewPage;
      await waitText(review, 'KOL Satu');
      await waitText(review, 'drive.example.test/kol-satu/draft-1');
      assert.equal(await review.evaluate(() => [...document.querySelectorAll('button')].find(node => node.textContent.trim() === 'Minta revisi')?.disabled), true, 'a revision needs a note');
      await setByLabel(review, 'Catatan review', 'Tambahkan info menu baru dan perbaiki audio.');
      await clickText(review, 'Minta revisi');
      await waitText(review, 'Permintaan revisi terkirim ke KOL.');
      await kol.reload({ waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Catatan revisi: Tambahkan info menu baru dan perbaiki audio.');
      await setField(kol, '#url-pickup-1-d1', 'https://drive.example.test/kol-satu/draft-2');
      await clickText(kol, 'Kirim revisi');
      await waitText(kol, 'Draft terkirim. Menunggu review admin.');
    });
    await step('Admin (live): approving needs both the client and the owner', async () => {
      const review = live.reviewPage;
      await review.reload({ waitUntil: 'domcontentloaded' });
      await waitText(review, 'Draft v2');
      assert.equal(await review.evaluate(() => [...document.querySelectorAll('button')].find(node => node.textContent.trim() === 'Setujui draft')?.disabled), true, 'closed until both approvals are ticked');
      await tickByLabel(review, 'Persetujuan client');
      assert.equal(await review.evaluate(() => [...document.querySelectorAll('button')].find(node => node.textContent.trim() === 'Setujui draft')?.disabled), true, 'one approval is not enough');
      await tickByLabel(review, 'Kesepakatan owner Cineva');
      await clickText(review, 'Setujui draft');
      await waitText(review, 'Draft disetujui.');
    });
    await step('KOL (live): records the posting link and insight, then asks for the payout', async () => {
      await kol.reload({ waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Link posting');
      await setField(kol, '#post-pickup-1-d1', 'https://www.example.test/reel/kol-satu');
      await clickText(kol, 'Simpan posting');
      await waitText(kol, 'Posting tercatat.');
      await waitText(kol, 'Insight (isi angka');
      for (const [label, value] of [['Likes', '120'], ['Comments', '12'], ['Shares', '3'], ['Saves', '8'], ['Reposts', '0'], ['Views', '2.400']]) await setByLabel(kol, label, value);
      await setByLabel(kol, 'Likes', '1x');
      await waitText(kol, 'Angka tidak terbaca: Likes');
      assert.equal(await kol.evaluate(() => [...document.querySelectorAll('button')].find(node => node.textContent.trim() === 'Simpan insight')?.disabled), true);
      await setByLabel(kol, 'Likes', '120');
      await clickText(kol, 'Simpan insight');
      await waitText(kol, 'Insight tersimpan.');
      await waitText(kol, 'ER views 5.96%');
      await clickText(kol, 'Ajukan pencairan');
      await waitText(kol, 'Pencairan diajukan. Finance akan memprosesnya.');
    });
    await step('Admin (live): records the payout with a proof reference; the KOL sees the fee paid, another KOL cannot open the slot', async () => {
      const review = live.reviewPage;
      await review.reload({ waitUntil: 'domcontentloaded' });
      await waitText(review, 'Catat pencairan (Finance)');
      await setByLabel(review, 'Referensi bukti transfer', 'TRX-E2E-KOL-1');
      await clickText(review, 'Catat pencairan');
      await waitText(review, 'Pencairan KOL Satu tercatat.');
      await waitText(review, 'Lunas');
      await kol.reload({ waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Fee sudah dibayar penuh.');
      assert.ok((await text(kol)).includes('TRX-E2E-KOL-1'));
      await kol2.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/mine/1`, { waitUntil: 'domcontentloaded' });
      await waitText(kol2, 'Assignment tidak ditemukan.');
      assert.ok(!(await text(kol2)).includes('KOL Satu'), 'no data of another KOL leaks');
      assert.deepEqual(live.reviewPage.errors, []);
      await live.reviewPage.close();
    });
    await step('Live stage plan, extension & ICS calendar: Admin sets stage plan, extends, exports .ics; KOL sees live stages & exports .ics', async () => {
      const review = await open(browser, 8, desktop, '/kol/admin/review');
      await waitText(review, 'Kalender tahap & perpanjangan');
      await clickText(review, 'Simpan kalender tahap');
      await waitText(review, 'Kalender tahap campaign tersimpan.');
      await waitText(review, 'Perpanjangan tersisa: 4 hari, 2 pengajuan');
      await setByLabel(review, 'Alasan perpanjangan', 'Keterlambatan pengiriman kurir');
      await setByLabel(review, 'Bukti perpanjangan (teks)', 'Resi ekspedisi terlampir');
      await clickText(review, 'Simpan perpanjangan');
      await waitText(review, 'Perpanjangan waktu tahap tercatat.');
      await waitText(review, '(+1 hari)');
      await clickText(review, 'Unduh Jadwal Review (.ics)');
      await waitText(review, 'Jadwal review (.ics) diunduh.');
      await kol.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/mine/1`, { waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Kalender tahap campaign');
      await waitText(kol, '(+1 hari)');
      await clickText(kol, 'Simpan ke Kalender (.ics)');
      await waitText(kol, 'File kalender (.ics) diunduh.');
      assert.deepEqual(review.errors, []);
      await review.close();
    });
    await step('Live late submission: past-deadline draft is blocked, KOL requests approval, Admin approves, KOL submits draft', async () => {
      const created = await fetch(`${API}/api/cineva/v1/assignments/pickup-1/deliverables`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token(8)}` },
        body: JSON.stringify({ title: 'Reels Tambahan Telat', platform: 'TikTok', postingRequired: true, outputOwner: 'creator', deadline: dayOffset(-2) }),
      });
      assert.equal(created.status, 200, 'admin adds a past-deadline deliverable via live API');
      const lateItem = (await created.json()).data;
      await kol.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/mine/1`, { waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Reels Tambahan Telat');
      await waitText(kol, 'sudah lewat. Ajukan izin submit terlambat');
      await setField(kol, `#url-${lateItem.id}`, 'https://drive.example.test/kol-satu/late-blocked');
      await clickText(kol, 'Kirim draft');
      await waitText(kol, 'Batas waktu draft sudah lewat. Ajukan submit terlambat.');
      await setField(kol, `#late-reason-${lateItem.id}`, 'Sakit demam, ada surat dokter.');
      await clickText(kol, 'Ajukan submit terlambat');
      await waitText(kol, 'Pengajuan izin submit terlambat terkirim. Menunggu keputusan admin.');
      await waitText(kol, 'Menunggu keputusan admin');
      const review = await open(browser, 8, desktop, '/kol/admin/review');
      await waitText(review, 'Alasan KOL: Sakit demam, ada surat dokter.');
      await clickText(review, 'Setujui izin terlambat');
      await waitText(review, 'Izin submit terlambat disetujui.');
      await review.close();
      await kol.reload({ waitUntil: 'domcontentloaded' });
      await waitText(kol, 'Izin terlambat disetujui');
      await setField(kol, `#url-${lateItem.id}`, 'https://drive.example.test/kol-satu/late-approved');
      await clickText(kol, 'Kirim draft');
      await waitText(kol, 'Draft terkirim. Menunggu review admin.');
    });
    await step('KOL: a token claiming a company the account has no program access to is refused in words', async () => {
      // User 11 belongs to company 6; the token claims company 5. The server re-reads membership, so the claim fails.
      const outsider = await open(browser, 11, phone, '/kol/jobs');
      await waitText(outsider, 'Akses program untuk company ini tidak ditemukan.');
      assert.ok(!(await text(outsider)).includes('Visit Cimol Bandung'), 'no job data leaks');
      assert.deepEqual(await tabs(outsider), ['Cari Job', 'Job Saya']);
      await outsider.close();
    });
    await step('Eligibility: a KOL without a verified account or with too few followers is told why', async () => {
      const noAccount = await open(browser, 12, phone, '/kol/jobs/1');
      await waitText(noAccount, 'Akun TikTok Anda belum terverifikasi.');
      assert.equal(await noAccount.evaluate(() => [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Ajukan lamaran')), false);
      const few = await open(browser, 13, phone, '/kol/jobs/1');
      await waitText(few, 'Pengikut TikTok minimal 1.000; akun Anda 150.');
      assert.equal(await few.evaluate(() => [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Ajukan lamaran')), false);
      await noAccount.close(); await few.close();
    });
    await step('Brand assessment report: goals, statistics, charts, and no layout overflow on a phone', async () => {
      const page = await browser.newPage();
      page.errors = [];
      page.on('pageerror', error => page.errors.push(error.message));
      await page.setViewport({ width: 320, height: 640 });
      await page.goto(`http://127.0.0.1:${WEB_PORT}/hots/cineva-preview.html#/hq/assessment`, { waitUntil: 'domcontentloaded' });
      await waitText(page, 'Pencapaian tujuan', 15000);
      const body = (await text(page)).replace(/\s+/g, ' ');
      for (const part of ['Mendekati target', 'Belum tercapai', 'Tercapai', 'Statistik deskriptif', 'Simpangan baku', 'Sebaran ER per post', 'ER per kreator', 'Kategori engagement', 'Pratinjau HQ dengan data contoh']) assert.ok(body.toLowerCase().includes(part.toLowerCase()), part);
      assert.equal((await page.$$('[role=progressbar]')).length, 4, 'one progress bar per goal');
      assert.ok((await page.$$('svg.recharts-surface')).length >= 2, 'both charts render');
      assert.equal(await page.evaluate(() => [...document.querySelectorAll('[role=progressbar]')].every(el => el.getAttribute('aria-valuenow') !== null)), true);
      assert.ok(!body.includes('NaN') && !body.includes('Infinity') && !body.includes('undefined'), 'no broken numbers');
      const tableWidth = await page.evaluate(() => { const wrap = document.querySelector('table')?.parentElement; return wrap ? wrap.scrollWidth - wrap.clientWidth : -1; });
      assert.ok(tableWidth >= 0, 'the statistics table scrolls inside its own container');
      assert.deepEqual(page.errors, []);
      await page.close();
    });
    await step('Campaign budget: HQ sets a ceiling and sees the remainder; the creator never sees the budget', async () => {
      const page = await browser.newPage();
      page.errors = [];
      page.on('pageerror', error => page.errors.push(error.message));
      await page.setViewport({ width: 1280, height: 900 });
      await page.goto(`http://127.0.0.1:${WEB_PORT}/hots/cineva-preview.html#/hq/campaigns`, { waitUntil: 'domcontentloaded' });
      await waitText(page, 'Budget campaign', 15000);
      await clickText(page, 'Atur budget');
      await type(page, 'budget-talents', '0');
      await type(page, 'budget-cap', '25.000.000');
      await clickText(page, 'Simpan budget');
      await waitText(page, 'Jumlah talent target harus 1 sampai 1000.');
      await type(page, 'budget-talents', '20');
      await type(page, 'budget-planned', '1.200.000');
      await clickText(page, 'Simpan budget');
      await waitText(page, 'Plafon (batas keras)');
      const body = (await text(page)).replace(/\s+/g, ' ');
      for (const part of ['Di bawah plafon', 'Rp25.000.000', '8 dari 20 (12 slot terbuka)', 'belum ditetapkan tarifnya', 'Proyeksi bila memakai alokasi awal: Rp9.600.000', 'Rp24.000.000', 'bukan laba bersih']) assert.ok(body.includes(part), part);
      assert.equal(await page.$eval('[role=progressbar][aria-label="Pemakaian plafon budget"]', el => el.getAttribute('aria-valuenow')), '0');
      await page.goto(`http://127.0.0.1:${WEB_PORT}/hots/cineva-preview.html#/creator/campaigns`, { waitUntil: 'domcontentloaded' });
      await waitText(page, 'Milestone campaign', 15000);
      const creatorView = (await text(page)).replace(/\s+/g, ' ');
      for (const part of ['Budget campaign', 'Plafon', 'Margin']) assert.ok(!creatorView.includes(part), `the creator sees "${part}"`);
      assert.deepEqual(page.errors, []);
      await page.close();
    });
    // ---- Work report, link review, and payout in the Campaign Operations UI (stage lock -> reopen -> draft -> QC -> posting -> insight -> payout) ----
    const flow = { title: '', page: null };
    await step('Stage lock: a creator cannot send a draft after the stage closed, and is told whom to ask', async () => {
      const page = flow.page = await browser.newPage();
      page.errors = [];
      page.on('pageerror', error => page.errors.push(error.message));
      await page.setViewport({ width: 1280, height: 1600 });
      await preview(page, '/creator/campaigns');
      await waitText(page, 'Deliverable & QC', 15000);
      flow.title = await firstReelsTitle(page);
      assert.ok(flow.title.startsWith('1x Reels'), 'a postable deliverable is listed');
      await setField(page, `input[aria-label="URL draft ${flow.title}"]`, 'https://drive.example.test/kol/draft-1');
      await clickStarts(page, 'Kirim draft 1x Reels');
      await bodyHas(page, 'sudah ditutup');
      assert.ok((await page.evaluate(() => document.body.innerText)).includes('Hubungi PIC campaign untuk membuka ulang'));
      assert.ok((await articleText(page, `Eksekusi ${flow.title}`)).includes('Belum dikirim'), 'nothing was recorded');
    });
    await step('HQ (PIC): reopens the closed stages with a reason and client approval, and sets the talent fee', async () => {
      const page = flow.page;
      await preview(page, '/hq/campaigns');
      await waitText(page, 'Buka ulang tahap', 15000);
      for (const label of ['Drafting', 'Posting', 'Insight H+7']) {
        await page.evaluate(wanted => { const select = document.querySelector('select[aria-label="Tahap dibuka ulang"]'); const option = [...select.options].find(item => item.text.startsWith(wanted)); if (!option) throw new Error(`no stage ${wanted}`); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, option.value); select.dispatchEvent(new Event('change', { bubbles: true })); }, label);
        await setField(page, 'input[aria-label="Batas buka ulang"]', dayOffset(3));
        await setField(page, 'textarea[aria-label="Alasan buka ulang"]', 'Kreator terlambat karena sakit, ada surat dokter');
        await tick(page, 'Disetujui klien');
        await clickText(page, 'Buka ulang');
        await sleep(300);
      }
      await page.evaluate(() => { const label = [...document.querySelectorAll('label')].find(node => node.textContent.trim().startsWith('Fee cash Creator')); const el = label.querySelector('input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '100000'); el.dispatchEvent(new Event('input', { bubbles: true })); });
      await clickStarts(page, 'Simpan nominal talent');
      await bodyHas(page, 'Rp 100.000');
    });
    await step('Creator: sends the draft link; HQ asks for a revision with a note; the creator sees it and resends', async () => {
      const page = flow.page, title = flow.title;
      await preview(page, '/creator/campaigns');
      await waitText(page, 'Deliverable & QC', 15000);
      await setField(page, `input[aria-label="URL draft ${title}"]`, 'https://drive.example.test/kol/draft-1');
      await clickStarts(page, 'Kirim draft 1x Reels');
      await page.waitForFunction(sel => !(document.querySelector(sel)?.innerText ?? 'Belum dikirim').includes('Belum dikirim'), { timeout: 8000, polling: 100 }, `article[aria-label="Eksekusi ${title}"]`);
      await preview(page, '/hq/campaigns');
      await waitText(page, 'Deliverable & QC', 15000);
      await setField(page, `textarea[aria-label="Catatan QC ${title}"]`, 'Tambahkan info menu baru dan perbaiki audio.');
      await clickStarts(page, `Minta revisi ${title}`);
      await preview(page, '/creator/campaigns');
      await waitText(page, 'Deliverable & QC', 15000);
      await bodyHas(page, 'Tambahkan info menu baru dan perbaiki audio.');
      await setField(page, `input[aria-label="URL draft ${title}"]`, 'https://drive.example.test/kol/draft-2');
      await clickStarts(page, 'Kirim draft 1x Reels');
    });
    await step('HQ: approving the link needs both the client and the owner, then the creator can post', async () => {
      const page = flow.page, title = flow.title;
      await preview(page, '/hq/campaigns');
      await waitText(page, 'Deliverable & QC', 15000);
      const disabledBefore = await page.evaluate(label => [...document.querySelectorAll('button')].find(node => node.textContent.trim() === label)?.disabled, `Setujui QC ${title}`);
      assert.equal(disabledBefore, true, 'approval is closed until both approvals are ticked');
      await tick(page, `persetujuan client ${title}`);
      await tick(page, `kesepakatan owner Cineva ${title}`);
      await clickStarts(page, `Setujui QC ${title}`);
      await preview(page, '/creator/campaigns');
      await waitText(page, 'Deliverable & QC', 15000);
      await page.waitForSelector(`input[aria-label="URL posting ${title}"]`, { timeout: 8000 });
    });
    await step('Creator: records the posting link and insight, then asks for the payout', async () => {
      const page = flow.page, title = flow.title;
      await setField(page, `input[aria-label="URL posting ${title}"]`, 'https://www.example.test/reel/kol-1');
      await setField(page, `input[aria-label="Tanggal posting ${title}"]`, wibDay());
      await clickStarts(page, `Simpan posting ${title}`);
      await page.waitForSelector(`input[aria-label="Likes ${title}"]`, { timeout: 8000 });
      for (const [name, value] of [['Likes', '120'], ['Comments', '12'], ['Shares', '3'], ['Saves', '8'], ['Reposts', '0'], ['Views', '2400']]) await setField(page, `input[aria-label="${name} ${title}"]`, value);
      await clickStarts(page, 'Simpan snapshot insight');
      await bodyHas(page, 'ER views');
      await clickStarts(page, 'Ajukan payout').catch(async error => { throw new Error(`${error.message}; gate: ${await page.evaluate(() => { const t = document.body.innerText, i = t.indexOf('Syarat pengajuan payout'); return t.slice(i, i + 330).split(String.fromCharCode(10)).join(' | '); })}`); });
      await page.waitForFunction(() => !([...document.querySelectorAll('button')].some(node => node.textContent.trim() === 'Ajukan payout')), { timeout: 8000, polling: 100 });
    });
    await step('HQ (Finance): records the payout with a proof reference, and the creator sees it paid', async () => {
      const page = flow.page;
      await preview(page, '/hq/campaigns');
      await waitText(page, 'Catat payout', 15000);
      await setField(page, 'input[aria-label="Nominal payout"]', '100000');
      await setField(page, 'input[aria-label="Tanggal payout"]', wibDay());
      await setField(page, 'input[aria-label="Bukti payout"]', 'TRX-E2E-0001');
      await clickText(page, 'Catat payout');
      await preview(page, '/creator/campaigns');
      await waitText(page, 'Cash sudah dibayar', 15000);
      await bodyHas(page, 'Rp 100.000');
      assert.deepEqual(page.errors, []);
      await page.close();
    });
    await step('Error state: an invalid session is explained with a retry action', async () => {
      const page = await browser.newPage();
      await page.setViewport(phone);
      await page.evaluateOnNewDocument(() => { localStorage.setItem('hots_tokek', 'not-a-real-token'); localStorage.setItem('isAuthenticated', 'true'); });
      await page.goto(`http://127.0.0.1:${WEB_PORT}/hots/kol/jobs`, { waitUntil: 'domcontentloaded' });
      await waitText(page, 'Sesi berakhir. Masuk kembali untuk melanjutkan.');
      assert.ok((await text(page)).includes('Coba lagi'));
      assert.ok(!(await text(page)).includes('Visit Cimol Bandung'), 'no data without a valid session');
      await page.close();
    });
    await step('Accessibility basics: one h1, named controls, labelled fields, main landmark, live status', async () => {
      const probe = () => ({
        h1: document.querySelectorAll('h1').length,
        main: document.querySelectorAll('main').length,
        unnamed: [...document.querySelectorAll('button, a, input, textarea, select')].filter(el => el.offsetParent !== null && !(el.getAttribute('aria-label') || el.textContent.trim() || el.labels?.[0]?.textContent.trim() || el.getAttribute('placeholder'))).length,
        unlabelled: [...document.querySelectorAll('input, textarea, select')].filter(el => el.offsetParent !== null && !(el.getAttribute('aria-label') || el.labels?.[0]?.textContent.trim())).length,
        navs: [...document.querySelectorAll('nav')].filter(n => !n.getAttribute('aria-label')).length,
      });
      for (const [user, route, wait] of [[9, '/kol/jobs', 'Rp350.000'], [9, '/kol/jobs/1', 'DELIVERABLE'], [9, '/kol/mine', 'Job Saya'], [8, '/kol/admin', 'Visit Cimol Bandung']]) {
        const page = await open(browser, user, phone, route);
        await waitText(page, wait);
        const found = await page.evaluate(probe);
        assert.deepEqual(found, { h1: 1, main: 1, unnamed: 0, unlabelled: 0, navs: 0 }, `${route}: ${JSON.stringify(found)}`);
        await page.close();
      }
      const builder = await open(browser, 8, phone, '/kol/admin');
      await waitText(builder, 'Visit Cimol Bandung');
      await clickText(builder, 'Visit Cimol Bandung', 'h3');
      await waitText(builder, 'Terbitkan revisi brief');
      await clickText(builder, 'Tambah pertanyaan');
      await builder.select('#question-0-type', 'select');
      const open_ = await builder.evaluate(probe);
      assert.deepEqual(open_, { h1: 1, main: 1, unnamed: 0, unlabelled: 0, navs: 0 }, `question builder: ${JSON.stringify(open_)}`);
      await builder.close();
    });
    await step('Layout: no horizontal scroll at 320px on catalog, detail, Job Saya, admin', async () => {
      const page = await open(browser, 9, narrow, '/kol/jobs');
      for (const route of ['/kol/jobs', '/kol/jobs/1', '/kol/mine']) {
        await page.goto(`http://127.0.0.1:${WEB_PORT}/hots${route}`, { waitUntil: 'domcontentloaded' });
        await sleep(300);
        assert.ok((await overflow(page)) <= 0, `${route} overflows by ${await overflow(page)}px`);
      }
      const adminNarrow = await open(browser, 8, narrow, '/kol/admin');
      await waitText(adminNarrow, 'Visit Cimol Bandung');
      assert.ok((await overflow(adminNarrow)) <= 0, `admin overflows by ${await overflow(adminNarrow)}px`);
      await clickText(adminNarrow, 'Visit Cimol Bandung', 'h3');
      await waitText(adminNarrow, 'Terbitkan revisi brief');
      await clickText(adminNarrow, 'Tambah pertanyaan');
      await adminNarrow.select('#question-0-type', 'select');
      assert.ok((await overflow(adminNarrow)) <= 0, `admin with the question builder overflows by ${await overflow(adminNarrow)}px`);
    });
    await step('Touch targets: primary controls are at least 44px high on the phone layout', async () => {
      const page = await open(browser, 9, phone, '/kol/jobs');
      await waitText(page, 'Rp350.000');
      const small = await page.evaluate(() => [...document.querySelectorAll('button, a, input')].filter(el => el.offsetParent !== null && el.getBoundingClientRect().height < 44 && !el.closest('li')).map(el => `${el.tagName}:${(el.textContent || el.id).trim().slice(0, 20)}:${Math.round(el.getBoundingClientRect().height)}`));
      assert.deepEqual(small, []);
    });
    await step('No uncaught script errors on any page', async () => {
      const all = (await browser.pages()).flatMap(page => page.errors ?? []);
      assert.deepEqual(all, []);
    });
  } finally {
    await browser.close();
    web.close();
    server.kill();
  }
  const failed = results.filter(r => !r[1]);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  process.exitCode = failed.length ? 1 : 0;
})().catch(error => { console.error(error); process.exitCode = 1; });
