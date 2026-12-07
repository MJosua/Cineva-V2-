/** @purpose Pure Matrix 2026 import parser and worksheet report builders (matrix, progress_konten, assessment, rekap_2026, payment) for Google Sheets / Apps Script / Docs. */
import { createRequire } from 'node:module';
import { calculateMatrixBudget } from './budgetCalculator.mjs';

const require = createRequire(import.meta.url);
const { createDataSecurity } = require('../../../../packages/data-security');

const EXTRA_SENSITIVE_PATTERN =
  '(^|_)(whatsapp|wa|full_?address|recipient_?name|authorization|phone|no_?hp|address|alamat|bank_?account|no_?rek|no_?rekening|rekening|nik|ktp|email|mobile|birth|dob|passport|npwp|salary)($|_)';
const matrixSecurity = createDataSecurity({ extraPattern: EXTRA_SENSITIVE_PATTERN });

export function maskMatrixRecord(record, { includePii = false } = {}) {
  if (includePii === true) return record;
  return matrixSecurity.redact(record);
}

export const MAX_MATRIX_ROWS = 100;

export const WORKSHEET_REPORT_TYPES = Object.freeze([
  'matrix',
  'progress_konten',
  'assessment',
  'rekap_2026',
  'payment',
]);

const REPORT_META = Object.freeze({
  matrix: {
    sheetName: 'Matrix Campaign 2026',
    headers: [
      'No', 'Campaign', 'Brand', 'Batch', 'Nama KOL', 'Akun', 'Platform', 'Followers',
      'Produk', 'Fulfillment', 'Deliverable', 'Deadline', 'Status QC', 'Link Post',
      'Tgl Posting', 'Views', 'Likes', 'Comments', 'Shares', 'Saves',
      'Fee KOL (IDR)', 'Paid (IDR)', 'Sisa (IDR)', 'Status Payout',
    ],
  },
  progress_konten: {
    sheetName: 'Progress Konten',
    headers: [
      'No', 'Campaign', 'Brand', 'Nama KOL', 'Akun', 'Platform', 'Deliverable',
      'Deadline', 'Versi Draft', 'Link Draft', 'Status QC', 'Tgl Posting',
      'Link Post', 'Late Request',
    ],
  },
  assessment: {
    sheetName: 'Assessment KOL',
    headers: [
      'No', 'Campaign', 'Nama KOL', 'Akun', 'Platform', 'Followers',
      'Total Views', 'Total Engagement', 'ER (%)', 'Rata-rata Rating',
      'Lanjut Kerja Sama', 'Catatan PIC',
    ],
  },
  rekap_2026: {
    sheetName: 'Rekap Campaign 2026',
    headers: [
      'No', 'Campaign ID', 'Campaign', 'Brand', 'Target Talent', 'Final Talent',
      'Fee/Talent (IDR)', 'Handle Fee/Talent (IDR)', 'Budget Deal Awal (IDR)',
      'Handle Fee Deal Awal (IDR)', 'Total Deal Awal (IDR)', 'Budget Final (IDR)',
      'Handle Fee Final (IDR)', 'Piutang Produk (IDR)', 'Total Final (IDR)',
      'Share Cineva 60% (IDR)', 'Share Partner 40% (IDR)',
    ],
  },
  payment: {
    sheetName: 'Payment & Payout KOL',
    headers: [
      'No', 'Campaign', 'Brand', 'Nama KOL', 'Assignment ID', 'Fee KOL (IDR)',
      'Marketing (IDR)', 'Product Benefit (IDR)', 'Total Dibayar (IDR)',
      'Sisa Fee (IDR)', 'Status Gate', 'Payout Requested', 'Tgl Bayar Terakhir',
      'Bukti Transfer',
    ],
  },
});

const PII_KEYS = new Set([
  'phone', 'nohp', 'no_hp', 'whatsapp', 'wa', 'address', 'alamat',
  'bankaccount', 'bank_account', 'norek', 'no_rekening', 'rekening', 'nik', 'ktp',
]);

const isIsoDate = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const isSafeHttpUrl = value => {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname) && !url.username && !url.password && url.href.length <= 2048;
  } catch {
    return false;
  }
};

const cleanStr = (value, max = 255) => {
  if (value === null || value === undefined) return '';
  return String(value).trim().slice(0, max);
};

const toNonNegIntOrNull = value => {
  if (value === null || value === undefined || value === '') return null;
  const normalized = typeof value === 'number' ? value : Number(String(value).replace(/[.,\s]/g, '').trim());
  if (!Number.isSafeInteger(normalized) || normalized < 0) return Number.NaN;
  return normalized;
};

const pick = (obj, keys) => {
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== '') return obj[key];
  }
  return undefined;
};

const hasPiiKeys = obj =>
  Object.keys(obj).some(
    key => matrixSecurity.isSecret(key) || PII_KEYS.has(key.toLowerCase().replace(/\s+/g, ''))
  );

/**
 * Validates and normalizes a Matrix 2026 import payload (campaign header + KOL rows <= 100 + ER rows <= 100).
 * Pure function: does not perform any DB writes or assume unapproved DDL columns.
 */
export function parseMatrixImportPayload(payload, options = {}) {
  const includePii = options?.includePii === true;
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      ok: false,
      campaign: null,
      budgetSummary: null,
      kolRows: [],
      erRows: [],
      piiStrippedCount: 0,
      errors: [{ code: 'INVALID_PAYLOAD', path: 'payload', message: 'Payload matrix harus berupa objek.' }],
      summary: { kolCount: 0, erCount: 0, errorCount: 1, piiStrippedCount: 0 },
    };
  }

  const rawCampaignSource = payload.campaign && typeof payload.campaign === 'object' ? payload.campaign : payload;
  const rawCampaign = includePii ? rawCampaignSource : matrixSecurity.redact(rawCampaignSource);
  const title = cleanStr(pick(rawCampaign, ['title', 'campaignTitle', 'campaign', 'Nama Campaign']), 255);
  const brand = cleanStr(pick(rawCampaign, ['brand', 'brandName', 'Brand']), 255);
  if (!title) errors.push({ code: 'VALIDATION', path: 'campaign.title', message: 'Judul campaign wajib diisi.' });
  if (!brand) errors.push({ code: 'VALIDATION', path: 'campaign.brand', message: 'Nama brand wajib diisi.' });

  const campaign = {
    title,
    brand,
    brief: cleanStr(pick(rawCampaign, ['brief', 'Brief']), 5000) || `Matrix import: ${title}`,
    objective: cleanStr(pick(rawCampaign, ['objective', 'Objective']), 2000) || 'Brand awareness & KOL campaign',
    audience: cleanStr(pick(rawCampaign, ['audience', 'Audience']), 2000) || 'Target audience campaign',
    messaging: cleanStr(pick(rawCampaign, ['messaging', 'Key Messaging']), 2000) || 'Key messaging campaign',
    period: cleanStr(pick(rawCampaign, ['period', 'Periode', 'month', 'Bulan']), 50),
    pic: cleanStr(pick(rawCampaign, ['pic', 'PIC']), 100),
  };

  let budgetSummary = null;
  const rawBudget = payload.budget && typeof payload.budget === 'object' ? payload.budget : rawCampaign;
  const hasBudgetInput =
    rawBudget.targetTalents !== undefined ||
    rawBudget.feePerTalent !== undefined ||
    rawBudget.handleFeePerTalent !== undefined ||
    rawBudget.handlingPercent !== undefined;

  if (hasBudgetInput) {
    try {
      budgetSummary = calculateMatrixBudget({
        targetTalents: rawBudget.targetTalents,
        finalTalents: rawBudget.finalTalents,
        feePerTalent: rawBudget.feePerTalent,
        handleFeePerTalent: rawBudget.handleFeePerTalent,
        handlingPercent: rawBudget.handlingPercent,
        productReceivable: rawBudget.productReceivable ?? 0,
        cinevaSharePercent: rawBudget.cinevaSharePercent ?? 60,
      });
    } catch (err) {
      errors.push({
        code: err.code ?? 'BUDGET_VALIDATION',
        path: 'budget',
        message: err.message,
      });
    }
  }

  const rawKolRows = payload.kolRows ?? payload.rows ?? [];
  const rawErRows = payload.erRows ?? [];

  if (!Array.isArray(rawKolRows)) {
    errors.push({ code: 'VALIDATION', path: 'kolRows', message: 'kolRows harus berupa array.' });
  } else if (rawKolRows.length > MAX_MATRIX_ROWS) {
    errors.push({
      code: 'ROW_LIMIT_EXCEEDED',
      path: 'kolRows',
      message: `Maksimal ${MAX_MATRIX_ROWS} baris KOL per impor (diterima ${rawKolRows.length}).`,
    });
  }

  if (!Array.isArray(rawErRows)) {
    errors.push({ code: 'VALIDATION', path: 'erRows', message: 'erRows harus berupa array.' });
  } else if (rawErRows.length > MAX_MATRIX_ROWS) {
    errors.push({
      code: 'ROW_LIMIT_EXCEEDED',
      path: 'erRows',
      message: `Maksimal ${MAX_MATRIX_ROWS} baris ER per impor (diterima ${rawErRows.length}).`,
    });
  }

  const kolRows = [];
  const erRows = [];
  let piiStrippedCount = 0;

  if (Array.isArray(rawKolRows) && rawKolRows.length <= MAX_MATRIX_ROWS) {
    for (let i = 0; i < rawKolRows.length; i++) {
      const row = rawKolRows[i];
      const idx = i + 1;
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        errors.push({ code: 'VALIDATION', path: `kolRows[${i}]`, rowIndex: idx, message: 'Baris KOL harus berupa objek.' });
        continue;
      }
      if (hasPiiKeys(row)) piiStrippedCount += 1;
      const safeRow = includePii ? row : matrixSecurity.redact(row);

      const creatorName = cleanStr(pick(safeRow, ['creatorName', 'name', 'Nama KOL', 'namaKol']), 255);
      const handle = cleanStr(pick(safeRow, ['handle', 'username', 'account', 'Akun', 'Username']), 255);
      const platform = cleanStr(pick(safeRow, ['platform', 'Sosial Media', 'Platform']), 50) || 'Instagram';
      const deadline = cleanStr(pick(safeRow, ['deadline', 'Deadline']), 10);
      const postedAt = cleanStr(pick(safeRow, ['postedAt', 'Tgl Posting', 'Tanggal Posting']), 10);
      const draftUrl = cleanStr(pick(safeRow, ['draftUrl', 'Link Draft']), 2048);
      const postUrl = cleanStr(pick(safeRow, ['postUrl', 'Link Post']), 2048);

      if (!creatorName && !handle) {
        errors.push({ code: 'VALIDATION', path: `kolRows[${i}]`, rowIndex: idx, message: 'Nama KOL atau Akun wajib diisi.' });
        continue;
      }
      if (deadline && !isIsoDate(deadline)) {
        errors.push({ code: 'VALIDATION', path: `kolRows[${i}].deadline`, rowIndex: idx, message: `Deadline tidak valid (${deadline}).` });
        continue;
      }
      if (postedAt && !isIsoDate(postedAt)) {
        errors.push({ code: 'VALIDATION', path: `kolRows[${i}].postedAt`, rowIndex: idx, message: `Tanggal posting tidak valid (${postedAt}).` });
        continue;
      }
      if (draftUrl && !isSafeHttpUrl(draftUrl)) {
        errors.push({ code: 'VALIDATION', path: `kolRows[${i}].draftUrl`, rowIndex: idx, message: 'Link Draft harus URL http/https valid.' });
        continue;
      }
      if (postUrl && !isSafeHttpUrl(postUrl)) {
        errors.push({ code: 'VALIDATION', path: `kolRows[${i}].postUrl`, rowIndex: idx, message: 'Link Post harus URL http/https valid.' });
        continue;
      }

      const followers = toNonNegIntOrNull(pick(safeRow, ['followers', 'Followers']));
      const feeAmount = toNonNegIntOrNull(pick(safeRow, ['feeAmount', 'fee', 'Fee KOL', 'Fee KOL (IDR)']));
      const handleFeeAmount = toNonNegIntOrNull(pick(safeRow, ['handleFeeAmount', 'handleFee', 'Handle Fee']));

      if (Number.isNaN(followers) || Number.isNaN(feeAmount) || Number.isNaN(handleFeeAmount)) {
        errors.push({ code: 'VALIDATION', path: `kolRows[${i}]`, rowIndex: idx, message: 'Followers, Fee KOL, dan Handle Fee harus bilangan bulat non-negatif.' });
        continue;
      }

      kolRows.push({
        rowIndex: idx,
        creatorName: creatorName || handle,
        handle,
        platform,
        followers,
        tier: cleanStr(pick(safeRow, ['tier', 'grade', 'Grade', 'Tier']), 50),
        batch: cleanStr(pick(safeRow, ['batch', 'Batch']), 100) || 'Batch 1',
        productName: cleanStr(pick(safeRow, ['productName', 'product', 'Produk']), 255),
        fulfillment: cleanStr(pick(safeRow, ['fulfillment', 'Fulfillment', 'Status Pengiriman']), 50) || 'pending',
        deliverableTitle: cleanStr(pick(safeRow, ['deliverableTitle', 'deliverable', 'Deliverable']), 255),
        deadline,
        draftUrl,
        qcStatus: cleanStr(pick(safeRow, ['qcStatus', 'Status QC']), 50) || 'not_submitted',
        postUrl,
        postedAt,
        feeAmount: feeAmount ?? 0,
        handleFeeAmount: handleFeeAmount ?? 0,
        paymentStatus: cleanStr(pick(safeRow, ['paymentStatus', 'Status Payout', 'Status Pembayaran']), 50) || 'unpaid',
        notes: cleanStr(pick(safeRow, ['notes', 'Catatan']), 1000),
      });
    }
  }

  if (Array.isArray(rawErRows) && rawErRows.length <= MAX_MATRIX_ROWS) {
    for (let i = 0; i < rawErRows.length; i++) {
      const row = rawErRows[i];
      const idx = i + 1;
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        errors.push({ code: 'VALIDATION', path: `erRows[${i}]`, rowIndex: idx, message: 'Baris ER harus berupa objek.' });
        continue;
      }
      const handle = cleanStr(pick(row, ['handle', 'account', 'Akun', 'creatorName', 'Nama KOL']), 255);
      const platform = cleanStr(pick(row, ['platform', 'Platform']), 50) || 'Instagram';
      const capturedAt = cleanStr(pick(row, ['capturedAt', 'Tgl Snapshot', 'Tanggal']), 10);
      if (!handle) {
        errors.push({ code: 'VALIDATION', path: `erRows[${i}].handle`, rowIndex: idx, message: 'Akun/Handle pada baris ER wajib diisi.' });
        continue;
      }
      if (capturedAt && !isIsoDate(capturedAt)) {
        errors.push({ code: 'VALIDATION', path: `erRows[${i}].capturedAt`, rowIndex: idx, message: `Tanggal snapshot tidak valid (${capturedAt}).` });
        continue;
      }

      const followers = toNonNegIntOrNull(row.followers);
      const views = toNonNegIntOrNull(row.views);
      const likes = toNonNegIntOrNull(row.likes);
      const comments = toNonNegIntOrNull(row.comments);
      const shares = toNonNegIntOrNull(row.shares);
      const saves = toNonNegIntOrNull(row.saves);
      const reposts = toNonNegIntOrNull(row.reposts);

      if ([followers, views, likes, comments, shares, saves, reposts].some(Number.isNaN)) {
        errors.push({ code: 'VALIDATION', path: `erRows[${i}]`, rowIndex: idx, message: 'Metrik ER harus bilangan bulat non-negatif.' });
        continue;
      }

      const totalEngagement = (likes ?? 0) + (comments ?? 0) + (shares ?? 0) + (saves ?? 0) + (reposts ?? 0);
      const erPercent = followers && followers > 0 ? Number(((totalEngagement / followers) * 100).toFixed(2)) : null;

      erRows.push({
        rowIndex: idx,
        handle,
        platform,
        capturedAt,
        followers,
        views,
        likes,
        comments,
        shares,
        saves,
        reposts,
        totalEngagement,
        erPercent,
      });
    }
  }

  return {
    ok: errors.length === 0,
    campaign,
    budgetSummary,
    kolRows,
    erRows,
    piiStrippedCount,
    errors,
    summary: {
      kolCount: kolRows.length,
      erCount: erRows.length,
      errorCount: errors.length,
      piiStrippedCount,
    },
  };
}

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeTsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  return str.replace(/[\t\r\n]+/g, ' ');
}

export function formatMatrixCsv(headers, rows) {
  return [headers, ...rows].map(line => line.map(escapeCsvCell).join(',')).join('\r\n');
}

export function formatMatrixTsv(headers, rows) {
  return [headers, ...rows].map(line => line.map(escapeTsvCell).join('\t')).join('\n');
}

function latestInsightMap(insights = []) {
  const map = new Map();
  for (const snap of insights) {
    const prev = map.get(snap.deliverableId);
    if (!prev || String(snap.capturedAt) >= String(prev.capturedAt)) {
      map.set(snap.deliverableId, snap);
    }
  }
  return map;
}

function primaryProfile(assignment, platform) {
  const profiles = assignment.socialProfiles ?? [];
  const exact = platform ? profiles.find(p => String(p.platform).toLowerCase() === String(platform).toLowerCase()) : null;
  return exact ?? profiles[0] ?? null;
}

function buildMatrixRows(data) {
  const campaign = data.campaign ?? {};
  const batchById = new Map((campaign.batches ?? []).map(b => [b.id, b.name]));
  const productById = new Map((campaign.products ?? []).map(p => [p.id, p.variant ? `${p.name} (${p.variant})` : p.name]));
  const assignments = (data.assignments ?? []).slice(0, MAX_MATRIX_ROWS);
  const rows = [];
  let no = 1;

  for (const a of assignments) {
    const insightMap = latestInsightMap(a.insights ?? []);
    const paid = a.paid ?? (a.payouts ?? []).reduce((sum, item) => sum + (item.amount ?? 0), 0);
    const fee = a.feeAmount ?? 0;
    const remaining = Math.max(0, fee - paid);
    const payoutStatus = fee > 0 && remaining === 0 ? 'Paid' : paid > 0 ? 'Partial' : a.payoutRequestId ? 'Requested' : 'Unpaid';
    const deliverables = a.deliverables?.length ? a.deliverables : [null];

    for (const d of deliverables) {
      if (rows.length >= MAX_MATRIX_ROWS) break;
      const profile = primaryProfile(a, d?.platform);
      const metrics = d ? insightMap.get(d.id)?.metrics ?? {} : {};
      rows.push([
        no++,
        campaign.title ?? a.campaignTitle ?? '',
        campaign.brand ?? a.brand ?? '',
        batchById.get(a.batchId) ?? a.batchName ?? '',
        a.creatorName ?? '',
        profile?.handle ?? '',
        d?.platform ?? profile?.platform ?? '',
        profile?.followers ?? '',
        productById.get(a.productId) ?? a.productName ?? '',
        a.fulfillment ?? 'pending',
        d?.title ?? '',
        d?.deadline ?? '',
        d?.status ?? 'not_submitted',
        d?.posting?.url ?? '',
        d?.posting?.postedAt ?? '',
        metrics.views ?? '',
        metrics.likes ?? '',
        metrics.comments ?? '',
        metrics.shares ?? '',
        metrics.saves ?? '',
        fee,
        paid,
        remaining,
        payoutStatus,
      ]);
    }
  }
  return rows;
}

function buildProgressKontenRows(data) {
  const campaign = data.campaign ?? {};
  const assignments = (data.assignments ?? []).slice(0, MAX_MATRIX_ROWS);
  const rows = [];
  let no = 1;

  for (const a of assignments) {
    for (const d of a.deliverables ?? []) {
      if (rows.length >= MAX_MATRIX_ROWS) break;
      const profile = primaryProfile(a, d.platform);
      const lastDraft = d.drafts?.at?.(-1) ?? null;
      const latestLate = d.lateRequests?.[0]?.status ?? '';
      rows.push([
        no++,
        campaign.title ?? a.campaignTitle ?? '',
        campaign.brand ?? a.brand ?? '',
        a.creatorName ?? '',
        profile?.handle ?? '',
        d.platform ?? '',
        d.title ?? '',
        d.deadline ?? '',
        lastDraft?.version ?? '',
        lastDraft?.url ?? '',
        d.status ?? 'not_submitted',
        d.posting?.postedAt ?? '',
        d.posting?.url ?? '',
        latestLate,
      ]);
    }
  }
  return rows;
}

function buildAssessmentRows(data) {
  const campaign = data.campaign ?? {};
  const assignments = (data.assignments ?? []).slice(0, MAX_MATRIX_ROWS);
  const rows = [];
  let no = 1;

  for (const a of assignments) {
    const profile = primaryProfile(a);
    const insightMap = latestInsightMap(a.insights ?? []);
    let totalViews = 0;
    let totalEngagement = 0;
    for (const snap of insightMap.values()) {
      const m = snap.metrics ?? {};
      totalViews += m.views ?? 0;
      totalEngagement += (m.likes ?? 0) + (m.comments ?? 0) + (m.shares ?? 0) + (m.saves ?? 0) + (m.reposts ?? 0);
    }
    const followers = profile?.followers ?? 0;
    const erPercent = followers > 0 ? Number(((totalEngagement / followers) * 100).toFixed(2)) : '';

    const latestRating = a.ratings?.[0] ?? null;
    const scoreValues = latestRating?.scores ? Object.values(latestRating.scores) : [];
    const avgScore = scoreValues.length
      ? Number((scoreValues.reduce((sum, val) => sum + Number(val), 0) / scoreValues.length).toFixed(2))
      : '';

    rows.push([
      no++,
      campaign.title ?? a.campaignTitle ?? '',
      a.creatorName ?? '',
      profile?.handle ?? '',
      profile?.platform ?? '',
      profile?.followers ?? '',
      totalViews,
      totalEngagement,
      erPercent,
      avgScore,
      latestRating?.continueCooperation ?? '',
      latestRating?.comment ?? '',
    ]);
  }
  return rows;
}

function buildRekap2026Rows(data) {
  const entries = Array.isArray(data.campaigns)
    ? data.campaigns
    : data.campaign
      ? [{ ...data.campaign, budget: data.budget, assignments: data.assignments }]
      : [];

  return entries.slice(0, MAX_MATRIX_ROWS).map((entry, idx) => {
    const b = entry.budget ?? null;
    let calc = null;
    if (b?.dealAwal && b?.finalRealisasi) {
      calc = b;
    } else if (b && Number.isSafeInteger(b.targetTalents) && Number.isSafeInteger(b.feePerTalent)) {
      calc = calculateMatrixBudget(b);
    }

    const assignmentsCount = entry.assignments?.length ?? 0;
    const fallbackBudget = (entry.assignments ?? []).reduce((sum, a) => sum + (a.feeAmount ?? 0), 0);

    return [
      idx + 1,
      entry.id ?? '',
      entry.title ?? '',
      entry.brand ?? '',
      calc?.dealAwal.talents ?? assignmentsCount,
      calc?.finalRealisasi.talents ?? assignmentsCount,
      b?.feePerTalent ?? '',
      b?.handleFeePerTalent ?? '',
      calc?.dealAwal.budgetAll ?? fallbackBudget,
      calc?.dealAwal.handleFee ?? 0,
      calc?.dealAwal.total ?? fallbackBudget,
      calc?.finalRealisasi.budgetAll ?? fallbackBudget,
      calc?.finalRealisasi.handleFee ?? 0,
      calc?.finalRealisasi.productReceivable ?? 0,
      calc?.finalRealisasi.total ?? fallbackBudget,
      calc?.finalRealisasi.cinevaShare ?? 0,
      calc?.finalRealisasi.partnerShare ?? 0,
    ];
  });
}

function buildPaymentRows(data) {
  const campaign = data.campaign ?? {};
  const assignments = (data.assignments ?? []).slice(0, MAX_MATRIX_ROWS);
  return assignments.map((a, idx) => {
    const payouts = a.payouts ?? [];
    const paid = a.paid ?? payouts.reduce((sum, item) => sum + (item.amount ?? 0), 0);
    const fee = a.feeAmount ?? 0;
    const remaining = Math.max(0, fee - paid);
    const lastPayout = payouts.at(-1) ?? null;
    const gateStatus = a.paymentGate ? (a.paymentGate.open ? 'Open' : `Blocked: ${(a.paymentGate.missing ?? []).join(', ')}`) : '';

    return [
      idx + 1,
      campaign.title ?? a.campaignTitle ?? '',
      campaign.brand ?? a.brand ?? '',
      a.creatorName ?? '',
      a.id ?? '',
      fee,
      a.marketingAmount ?? 0,
      a.productBenefitAmount ?? 0,
      paid,
      remaining,
      gateStatus,
      a.payoutRequestId ? 'Yes' : 'No',
      lastPayout?.paidAt ?? '',
      lastPayout?.evidence ?? '',
    ];
  });
}

/**
 * Builds a structured worksheet report (`{ type, sheetName, headers, rows, tsv, csv }`)
 * ready for Google Sheets, Apps Script, or Google Docs export.
 */
export function buildWorksheetReport(type, data = {}, options = {}) {
  const meta = REPORT_META[type];
  if (!meta) {
    throw Object.assign(
      new Error(`Tipe laporan worksheet tidak valid: ${String(type)}. Gunakan salah satu dari: ${WORKSHEET_REPORT_TYPES.join(', ')}.`),
      { code: 'INVALID_REPORT_TYPE', status: 400 }
    );
  }

  const safeData = maskMatrixRecord(data, { includePii: options?.includePii === true });

  let rows;
  switch (type) {
    case 'matrix':
      rows = buildMatrixRows(safeData);
      break;
    case 'progress_konten':
      rows = buildProgressKontenRows(safeData);
      break;
    case 'assessment':
      rows = buildAssessmentRows(safeData);
      break;
    case 'rekap_2026':
      rows = buildRekap2026Rows(safeData);
      break;
    case 'payment':
      rows = buildPaymentRows(safeData);
      break;
  }

  const headers = [...meta.headers];
  return {
    type,
    sheetName: meta.sheetName,
    headers,
    rows,
    tsv: formatMatrixTsv(headers, rows),
    csv: formatMatrixCsv(headers, rows),
  };
}
