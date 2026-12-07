/**
 * Cineva Content Planner — Google Apps Script Sync & CMS Template
 * Matches Cineva backend contract:
 *   GET  /api/cineva/v1/campaigns/:id/content-planner/export
 *   POST /api/cineva/v1/campaigns/:id/content-planner/import
 *   GET  /api/cineva/v1/reports/worksheet/matrix
 *   GET  /api/cineva/v1/reports/worksheet/progress_konten
 *
 * Script Properties required (set via menu "+ Content App > Pengaturan Koneksi"):
 *   - CINEVA_API_BASE_URL (e.g. https://api.example.com/api/cineva/v1)
 *   - CINEVA_CAMPAIGN_ID  (UUID of target campaign)
 *   - CINEVA_API_TOKEN    (Bearer token)
 */

const PLANNER_SHEET_NAME = 'Rencana Konten';
const SETUP_SHEET_NAME = 'SETUP';
const MATRIX_SHEET_NAME = 'Matrix Campaign';
const PROGRESS_SHEET_NAME = 'Progress Konten';

const PLANNER_HEADERS = [
  'Deliverable ID',
  'Assignment ID',
  'Tanggal Posting',
  'Waktu Posting',
  'Akun',
  'Sosial Media',
  'Tipe Konten',
  'Format Konten',
  'Judul Konten',
  'PIC',
  'Referensi',
  'Content Pillar',
  'Goals',
  'Brief Content',
  'Link Desain',
  'Link Post',
  'Hook',
  'Caption',
  'Status',
  'Views',
  'Likes',
  'Comments',
  'Shares',
  'Saves',
  'Reposts',
  'Reach',
];

const MASTER_OPTIONS = {
  socialPlatforms: ['Instagram', 'TikTok', 'Facebook', 'Threads', 'YouTube', 'Twitter / X', 'LinkedIn'],
  contentTypes: ['Edukasi', 'Inspirasi', 'Promosi', 'Hiburan', 'Berita', 'Interaksi'],
  contentFormats: ['Carousel', 'Story', 'Single Image', 'Video Panjang', 'Teks / Thread', 'Reels / Shorts'],
  contentPillars: ['Product Knowledge', 'Behind The Scene', 'Tips & Trik', 'Quiz / Giveaway', 'Testimoni'],
  contentGoals: ['Awareness', 'Engagement', 'Leads', 'Traffic', 'Conversion'],
  editorialStatuses: ['Ide', 'Draft', 'Review Desain', 'Disetujui', 'Revisi', 'Siap Posting', 'Posted'],
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('+ Content App')
    .addItem('Setup / Refresh Dropdowns', 'setupPlannerAndDropdowns')
    .addItem('Buka Content Management System', 'openCmsSidebar')
    .addSeparator()
    .addItem('Pull dari Cineva API', 'pullFromCineva')
    .addItem('Pull Matrix Campaign (3-Blok)', 'pullMatrixCampaign')
    .addItem('Pull Progress Konten Editor', 'pullProgressKontenEditor')
    .addItem('Push ke Cineva API (Dry Run)', 'pushToCinevaDryRun')
    .addItem('Push ke Cineva API (Apply)', 'pushToCinevaApply')
    .addSeparator()
    .addItem('Pengaturan Koneksi', 'configureConnectionPrompt')
    .addToUi();
}

function getConnectionConfig_() {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = (props.getProperty('CINEVA_API_BASE_URL') || '').replace(/\/+$/, '');
  const campaignId = (props.getProperty('CINEVA_CAMPAIGN_ID') || '').trim();
  const token = (props.getProperty('CINEVA_API_TOKEN') || '').trim();
  if (!baseUrl || !campaignId) {
    throw new Error('Konfigurasi Cineva API belum diisi. Buka "+ Content App > Pengaturan Koneksi".');
  }
  return { baseUrl, campaignId, token };
}

function configureConnectionPrompt() {
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();
  const baseRes = ui.prompt('Cineva API Base URL', 'Contoh: https://api.cineva.id/api/cineva/v1', ui.ButtonSet.OK_CANCEL);
  if (baseRes.getSelectedButton() !== ui.Button.OK) return;
  const campRes = ui.prompt('Cineva Campaign ID', 'Masukkan UUID Campaign:', ui.ButtonSet.OK_CANCEL);
  if (campRes.getSelectedButton() !== ui.Button.OK) return;
  const tokRes = ui.prompt('Bearer Token (Opsional untuk dev)', 'Masukkan API Bearer Token:', ui.ButtonSet.OK_CANCEL);
  if (tokRes.getSelectedButton() !== ui.Button.OK) return;

  props.setProperties({
    CINEVA_API_BASE_URL: baseRes.getResponseText().trim(),
    CINEVA_CAMPAIGN_ID: campRes.getResponseText().trim(),
    CINEVA_API_TOKEN: tokRes.getResponseText().trim(),
  });
  ui.alert('Konfigurasi Cineva API tersimpan.');
}

/** Ensures SETUP and Rencana Konten sheets exist and applies master data validations. */
function setupPlannerAndDropdowns() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let setupSheet = ss.getSheetByName(SETUP_SHEET_NAME);
  if (!setupSheet) setupSheet = ss.insertSheet(SETUP_SHEET_NAME);
  setupSheet.clearContents();

  const setupColumns = [
    { header: 'Sosial Media', values: MASTER_OPTIONS.socialPlatforms, targetCol: 6 },
    { header: 'Tipe Konten', values: MASTER_OPTIONS.contentTypes, targetCol: 7 },
    { header: 'Format Konten', values: MASTER_OPTIONS.contentFormats, targetCol: 8 },
    { header: 'Content Pillar', values: MASTER_OPTIONS.contentPillars, targetCol: 12 },
    { header: 'Goals', values: MASTER_OPTIONS.contentGoals, targetCol: 13 },
    { header: 'Status', values: MASTER_OPTIONS.editorialStatuses, targetCol: 19 },
  ];

  const maxRows = Math.max.apply(null, setupColumns.map(c => c.values.length)) + 1;
  const matrix = Array.from({ length: maxRows }, () => Array(setupColumns.length).fill(''));
  setupColumns.forEach((col, idx) => {
    matrix[0][idx] = col.header;
    col.values.forEach((val, rIdx) => {
      matrix[rIdx + 1][idx] = val;
    });
  });
  setupSheet.getRange(1, 1, maxRows, setupColumns.length).setValues(matrix);
  setupSheet.getRange(1, 1, 1, setupColumns.length).setFontWeight('bold');

  let planner = ss.getSheetByName(PLANNER_SHEET_NAME);
  if (!planner) planner = ss.insertSheet(PLANNER_SHEET_NAME);
  if (planner.getLastRow() === 0) {
    planner.getRange(1, 1, 1, PLANNER_HEADERS.length).setValues([PLANNER_HEADERS]);
    planner.getRange(1, 1, 1, PLANNER_HEADERS.length).setFontWeight('bold');
    planner.setFrozenRows(1);
  }

  const applyRows = Math.max(planner.getMaxRows() - 1, 100);
  setupColumns.forEach((col, idx) => {
    const sourceRange = setupSheet.getRange(2, idx + 1, col.values.length, 1);
    const rule = SpreadsheetApp.newDataValidation().requireValueInRange(sourceRange, true).setAllowInvalid(false).build();
    planner.getRange(2, col.targetCol, applyRows, 1).setDataValidation(rule);
  });

  SpreadsheetApp.getUi().alert('Sheet SETUP & dropdown Rencana Konten berhasil diperbarui.');
}

function cinevaFetch_(path, method, payload) {
  const cfg = getConnectionConfig_();
  const headers = { 'Content-Type': 'application/json' };
  if (cfg.token) headers.Authorization = 'Bearer ' + cfg.token;
  const res = UrlFetchApp.fetch(cfg.baseUrl + path, {
    method: method || 'get',
    headers: headers,
    payload: payload ? JSON.stringify(payload) : undefined,
    muteHttpExceptions: true,
  });
  const code = res.getResponseCode();
  const body = JSON.parse(res.getContentText() || '{}');
  if (code < 200 || code >= 300 || body.success === false) {
    throw new Error('Cineva API Error (' + code + '): ' + (body.error && body.error.message ? body.error.message : res.getContentText()));
  }
  return body.data;
}

/** Pulls rows from Cineva backend into Rencana Konten sheet. */
function pullFromCineva() {
  const cfg = getConnectionConfig_();
  const data = cinevaFetch_('/campaigns/' + encodeURIComponent(cfg.campaignId) + '/content-planner/export?limit=100&offset=0', 'get');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(PLANNER_SHEET_NAME) || ss.insertSheet(PLANNER_SHEET_NAME);
  sheet.clearContents();

  const headers = data.headers && data.headers.length ? data.headers : PLANNER_HEADERS;
  const rows = (data.rows || []).map(row => [
    row.deliverableId || '',
    row.assignmentId || '',
    row.publishDate || '',
    row.publishTime || '',
    row.account || '',
    row.platform || '',
    row.contentType || '',
    row.format || '',
    row.title || '',
    row.pic || '',
    row.referenceUrl || '',
    row.contentPillar || '',
    row.goal || '',
    row.briefLink || '',
    row.designLink || '',
    row.postLink || '',
    row.hook || '',
    row.caption || '',
    row.status || 'Draft',
    row.views === null || row.views === undefined ? '' : row.views,
    row.likes === null || row.likes === undefined ? '' : row.likes,
    row.comments === null || row.comments === undefined ? '' : row.comments,
    row.shares === null || row.shares === undefined ? '' : row.shares,
    row.saves === null || row.saves === undefined ? '' : row.saves,
    row.reposts === null || row.reposts === undefined ? '' : row.reposts,
    row.reach === null || row.reach === undefined ? '' : row.reach,
  ]);

  const values = [headers].concat(rows);
  sheet.getRange(1, 1, values.length, headers.length).setValues(values);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  SpreadsheetApp.getUi().alert('Pull selesai: ' + rows.length + ' baris dimuat dari campaign "' + (data.title || cfg.campaignId) + '".');
}

function normalizeWorksheetGrid_(data) {
  let rawGrid = [];
  if (Array.isArray(data)) {
    rawGrid = data;
  } else if (data && Array.isArray(data.aoa)) {
    rawGrid = data.aoa;
  } else if (data && Array.isArray(data.rows)) {
    const headers = Array.isArray(data.headers) ? data.headers : [];
    const mappedRows = data.rows.map(item => {
      if (Array.isArray(item)) return item;
      if (headers.length) return headers.map(h => (item[h] === null || item[h] === undefined ? '' : item[h]));
      return Object.keys(item).map(k => (item[k] === null || item[k] === undefined ? '' : item[k]));
    });
    rawGrid = headers.length ? [headers].concat(mappedRows) : mappedRows;
  }
  if (!rawGrid.length) return [];
  const maxCols = Math.max.apply(
    null,
    rawGrid.map(row => (Array.isArray(row) ? row.length : 1)),
  );
  return rawGrid.map(row => {
    const arr = Array.isArray(row) ? row.slice() : [row];
    while (arr.length < maxCols) arr.push('');
    return arr.map(cell => (cell === null || cell === undefined ? '' : cell));
  });
}

function writeWorksheetGrid_(sheetName, grid) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sheet.clearContents();
  if (!grid.length) return 0;
  sheet.getRange(1, 1, grid.length, grid[0].length).setValues(grid);
  sheet.getRange(1, 1, 1, grid[0].length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  return grid.length;
}

/** Pulls 3-block Matrix Campaign worksheet from /api/cineva/v1/reports/worksheet/matrix. */
function pullMatrixCampaign() {
  const cfg = getConnectionConfig_();
  const data = cinevaFetch_('/reports/worksheet/matrix?campaignId=' + encodeURIComponent(cfg.campaignId), 'get');
  const grid = normalizeWorksheetGrid_(data);
  const count = writeWorksheetGrid_(MATRIX_SHEET_NAME, grid);
  SpreadsheetApp.getUi().alert('Pull Matrix Campaign (3-Blok) selesai: ' + count + ' baris ditulis ke sheet "' + MATRIX_SHEET_NAME + '".');
}

/** Pulls Editor Content Progress worksheet from /api/cineva/v1/reports/worksheet/progress_konten. */
function pullProgressKontenEditor() {
  const cfg = getConnectionConfig_();
  const data = cinevaFetch_('/reports/worksheet/progress_konten?campaignId=' + encodeURIComponent(cfg.campaignId), 'get');
  const grid = normalizeWorksheetGrid_(data);
  const count = writeWorksheetGrid_(PROGRESS_SHEET_NAME, grid);
  SpreadsheetApp.getUi().alert('Pull Progress Konten Editor selesai: ' + count + ' baris ditulis ke sheet "' + PROGRESS_SHEET_NAME + '".');
}

function pushToCinevaDryRun() {
  pushToCineva_(true);
}

function pushToCinevaApply() {
  pushToCineva_(false);
}

function pushToCineva_(dryRun) {
  const cfg = getConnectionConfig_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(PLANNER_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) {
    SpreadsheetApp.getUi().alert('Tidak ada data pada sheet "' + PLANNER_SHEET_NAME + '".');
    return;
  }
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const line = values[i];
    if (line.every(cell => cell === '' || cell === null)) continue;
    const obj = {};
    headers.forEach((h, idx) => {
      if (!h) return;
      const val = line[idx];
      obj[h] = val instanceof Date ? Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd') : val;
    });
    rows.push(obj);
  }

  const res = cinevaFetch_('/campaigns/' + encodeURIComponent(cfg.campaignId) + '/content-planner/import', 'post', {
    dryRun: Boolean(dryRun),
    rows: rows.slice(0, 100),
  });
  const s = res.plan && res.plan.summary ? res.plan.summary : {};
  const msg = (dryRun ? '[DRY RUN] ' : '[APPLIED] ') +
    'Matched: ' + (s.matchedCount || 0) +
    ', Create: ' + (s.createCount || 0) +
    ', Postings: ' + (s.postingCount || 0) +
    ', Insights: ' + (s.insightCount || 0) +
    ', Unmatched: ' + (s.unmatchedCount || 0);
  SpreadsheetApp.getUi().alert(msg);
}

/** Opens the Content Management System sidebar for the currently selected row. */
function openCmsSidebar() {
  const html = HtmlService.createHtmlOutput(buildCmsHtml_())
    .setTitle('Content Management System')
    .setWidth(380);
  SpreadsheetApp.getUi().showSidebar(html);
}

function getMasterOptions() {
  return MASTER_OPTIONS;
}

function getSelectedRowForCms() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLANNER_SHEET_NAME);
  if (!sheet) return null;
  const rowIdx = Math.max(sheet.getActiveCell().getRow(), 2);
  if (rowIdx > sheet.getLastRow()) return { rowIndex: rowIdx, values: {} };
  const headers = sheet.getRange(1, 1, 1, PLANNER_HEADERS.length).getValues()[0];
  const rowVals = sheet.getRange(rowIdx, 1, 1, PLANNER_HEADERS.length).getValues()[0];
  const data = {};
  headers.forEach((h, idx) => {
    const val = rowVals[idx];
    data[h] = val instanceof Date ? Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd') : val;
  });
  return { rowIndex: rowIdx, values: data };
}

function saveCmsRow(payload) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLANNER_SHEET_NAME);
  if (!sheet) throw new Error('Sheet "' + PLANNER_SHEET_NAME + '" tidak ditemukan.');
  const rowIdx = Number(payload.rowIndex) || Math.max(sheet.getActiveCell().getRow(), 2);
  const headers = sheet.getRange(1, 1, 1, PLANNER_HEADERS.length).getValues()[0];
  const current = sheet.getRange(rowIdx, 1, 1, PLANNER_HEADERS.length).getValues()[0];
  const updated = headers.map((h, idx) => (Object.prototype.hasOwnProperty.call(payload.values, h) ? payload.values[h] : current[idx]));
  sheet.getRange(rowIdx, 1, 1, PLANNER_HEADERS.length).setValues([updated]);
  return { ok: true, rowIndex: rowIdx };
}

function buildCmsHtml_() {
  return [
    '<!DOCTYPE html><html><head><base target="_top"><style>',
    'body{font-family:Inter,Arial,sans-serif;padding:12px;color:#3d2b1f;background:#faf7f2;}',
    'label{display:block;font-size:11px;font-weight:600;margin-top:8px;color:#6e4f3a;}',
    'input,select,textarea{width:100%;box-sizing:border-box;padding:6px 8px;margin-top:3px;border:1px solid #d6c7b2;border-radius:6px;font-size:12px;background:#fff;}',
    'button{margin-top:12px;padding:8px 12px;border:0;border-radius:6px;background:#6e4f3a;color:#fff;font-weight:600;cursor:pointer;width:100%;}',
    '.muted{font-size:11px;color:#7a6a58;}',
    '</style></head><body>',
    '<h3 style="margin:0 0 4px;">Content Management System</h3>',
    '<div id="rowInfo" class="muted">Memuat baris aktif...</div>',
    '<label>Judul Konten</label><input id="f_title">',
    '<label>Sosial Media</label><select id="f_platform"></select>',
    '<label>Tipe Konten</label><select id="f_type"></select>',
    '<label>Format Konten</label><select id="f_format"></select>',
    '<label>Content Pillar</label><select id="f_pillar"></select>',
    '<label>Goals</label><select id="f_goal"></select>',
    '<label>Status</label><select id="f_status"></select>',
    '<label>Hook</label><textarea id="f_hook" rows="2"></textarea>',
    '<label>Caption</label><textarea id="f_caption" rows="4"></textarea>',
    '<label>Link Desain</label><input id="f_design">',
    '<label>Link Post</label><input id="f_post">',
    '<button onclick="saveRow()">Simpan ke Sheet</button>',
    '<script>',
    'let activeRowIndex = 2;',
    'function fillSelect(id, opts, val){const el=document.getElementById(id);el.innerHTML="<option value=\\"\\">-</option>"+opts.map(o=>"<option>"+o+"</option>").join("");el.value=val||"";}',
    'google.script.run.withSuccessHandler(function(opts){',
    '  google.script.run.withSuccessHandler(function(res){',
    '    if(!res) return; activeRowIndex = res.rowIndex; const v = res.values || {};',
    '    document.getElementById("rowInfo").textContent = "Baris #" + activeRowIndex;',
    '    document.getElementById("f_title").value = v["Judul Konten"] || "";',
    '    fillSelect("f_platform", opts.socialPlatforms, v["Sosial Media"]);',
    '    fillSelect("f_type", opts.contentTypes, v["Tipe Konten"]);',
    '    fillSelect("f_format", opts.contentFormats, v["Format Konten"]);',
    '    fillSelect("f_pillar", opts.contentPillars, v["Content Pillar"]);',
    '    fillSelect("f_goal", opts.contentGoals, v["Goals"]);',
    '    fillSelect("f_status", opts.editorialStatuses, v["Status"]);',
    '    document.getElementById("f_hook").value = v["Hook"] || "";',
    '    document.getElementById("f_caption").value = v["Caption"] || "";',
    '    document.getElementById("f_design").value = v["Link Desain"] || "";',
    '    document.getElementById("f_post").value = v["Link Post"] || "";',
    '  }).getSelectedRowForCms();',
    '}).getMasterOptions();',
    'function saveRow(){',
    '  google.script.run.withSuccessHandler(function(){document.getElementById("rowInfo").textContent="Tersimpan di baris #"+activeRowIndex;}).saveCmsRow({',
    '    rowIndex: activeRowIndex,',
    '    values: {',
    '      "Judul Konten": document.getElementById("f_title").value,',
    '      "Sosial Media": document.getElementById("f_platform").value,',
    '      "Tipe Konten": document.getElementById("f_type").value,',
    '      "Format Konten": document.getElementById("f_format").value,',
    '      "Content Pillar": document.getElementById("f_pillar").value,',
    '      "Goals": document.getElementById("f_goal").value,',
    '      "Status": document.getElementById("f_status").value,',
    '      "Hook": document.getElementById("f_hook").value,',
    '      "Caption": document.getElementById("f_caption").value,',
    '      "Link Desain": document.getElementById("f_design").value,',
    '      "Link Post": document.getElementById("f_post").value',
    '    }',
    '  });',
    '}',
    '</script></body></html>',
  ].join('');
}
