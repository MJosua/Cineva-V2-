/** @purpose Unit and HTTP route tests for Matrix 2026 budget calculator, import parser, worksheet reports, and HQ-only routes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import express from 'express';
import { calculateMatrixBudget, BudgetValidationError } from '../budgetCalculator.mjs';
import {
  MAX_MATRIX_ROWS,
  WORKSHEET_REPORT_TYPES,
  maskMatrixRecord,
  parseMatrixImportPayload,
  buildWorksheetReport,
} from '../matrixSync.mjs';
import { createService } from '../service.mjs';

const require = createRequire(import.meta.url);
const { createCampaignRouter } = require('../routes.js');

// ---------- 1. budgetCalculator.mjs ----------
test('calculateMatrixBudget matches exact IC 100 Matrix 2026 numbers', () => {
  const result = calculateMatrixBudget({
    targetTalents: 25,
    finalTalents: 23,
    feePerTalent: 100_000,
    handleFeePerTalent: 40_000,
    productReceivable: 220_000,
    cinevaSharePercent: 60,
  });

  assert.deepEqual(result.dealAwal, {
    talents: 25,
    budgetAll: 2_500_000,
    handleFee: 1_000_000,
    total: 3_500_000,
  });

  assert.deepEqual(result.finalRealisasi, {
    talents: 23,
    budgetAll: 2_300_000,
    handleFee: 920_000,
    productReceivable: 220_000,
    total: 3_440_000,
    cinevaSharePercent: 60,
    cinevaShare: 552_000,
    partnerShare: 368_000,
  });
  assert.equal(result.finalRealisasi.cinevaShare + result.finalRealisasi.partnerShare, result.finalRealisasi.handleFee);
});

test('calculateMatrixBudget matches exact Djiwa Ice Matrix 2026 numbers', () => {
  const result = calculateMatrixBudget({
    targetTalents: 20,
    finalTalents: 19,
    feePerTalent: 100_000,
    handleFeePerTalent: 40_000,
    productReceivable: 0,
  });

  assert.deepEqual(result.dealAwal, {
    talents: 20,
    budgetAll: 2_000_000,
    handleFee: 800_000,
    total: 2_800_000,
  });

  assert.deepEqual(result.finalRealisasi, {
    talents: 19,
    budgetAll: 1_900_000,
    handleFee: 760_000,
    productReceivable: 0,
    total: 2_660_000,
    cinevaSharePercent: 60,
    cinevaShare: 456_000,
    partnerShare: 304_000,
  });
});

test('calculateMatrixBudget supports handlingPercent mode and validates boundaries', () => {
  const pct = calculateMatrixBudget({
    targetTalents: 10,
    finalTalents: 10,
    feePerTalent: 150_000,
    handlingPercent: 25,
    cinevaSharePercent: 60,
  });
  assert.equal(pct.dealAwal.budgetAll, 1_500_000);
  assert.equal(pct.dealAwal.handleFee, 375_000);
  assert.equal(pct.dealAwal.total, 1_875_000);
  assert.equal(pct.finalRealisasi.cinevaShare, 225_000);
  assert.equal(pct.finalRealisasi.partnerShare, 150_000);

  assert.throws(() => calculateMatrixBudget({ targetTalents: 0, feePerTalent: 100_000 }), BudgetValidationError);
  assert.throws(() => calculateMatrixBudget({ targetTalents: 1001, feePerTalent: 100_000 }), BudgetValidationError);
  assert.throws(() => calculateMatrixBudget({ targetTalents: 10, feePerTalent: -1 }), BudgetValidationError);
  assert.throws(() => calculateMatrixBudget({ targetTalents: 10, feePerTalent: 100_000.5 }), BudgetValidationError);
  assert.throws(() => calculateMatrixBudget({ targetTalents: 10, feePerTalent: 100_000, cinevaSharePercent: 101 }), BudgetValidationError);
  assert.throws(() => calculateMatrixBudget({ targetTalents: 10, feePerTalent: 100_000, cinevaSharePercent: -5 }), BudgetValidationError);
  assert.throws(
    () => calculateMatrixBudget({ targetTalents: 10, feePerTalent: 100_000, handleFeePerTalent: 40_000, handlingPercent: 25 }),
    BudgetValidationError
  );
});

// ---------- 2. matrixSync.mjs parser ----------
test('parseMatrixImportPayload rejects >100 KOL rows or >100 ER rows', () => {
  const tooManyKol = Array.from({ length: MAX_MATRIX_ROWS + 1 }, (_, i) => ({
    creatorName: `Creator ${i + 1}`,
    handle: `@creator${i + 1}`,
    platform: 'Instagram',
  }));
  const kolPlan = parseMatrixImportPayload({
    campaign: { title: 'IC 100', brand: 'Simply Juun' },
    kolRows: tooManyKol,
  });
  assert.equal(kolPlan.ok, false);
  assert.equal(kolPlan.errors.some(e => e.code === 'ROW_LIMIT_EXCEEDED' && e.path === 'kolRows'), true);

  const tooManyEr = Array.from({ length: MAX_MATRIX_ROWS + 1 }, (_, i) => ({
    handle: `@creator${i + 1}`,
    followers: 10000,
    likes: 500,
  }));
  const erPlan = parseMatrixImportPayload({
    campaign: { title: 'IC 100', brand: 'Simply Juun' },
    kolRows: [],
    erRows: tooManyEr,
  });
  assert.equal(erPlan.ok, false);
  assert.equal(erPlan.errors.some(e => e.code === 'ROW_LIMIT_EXCEEDED' && e.path === 'erRows'), true);
});

test('parseMatrixImportPayload accepts valid Matrix 2026 preview, computes budget & ER, and strips PII', () => {
  const plan = parseMatrixImportPayload({
    campaign: {
      title: 'IC 100 Campaign',
      brand: 'Simply Juun',
      period: '2026-Q1',
      pic: 'Melin',
    },
    budget: {
      targetTalents: 25,
      finalTalents: 23,
      feePerTalent: 100_000,
      handleFeePerTalent: 40_000,
      productReceivable: 220_000,
      cinevaSharePercent: 60,
    },
    kolRows: [
      {
        'Nama KOL': 'Nadia Putri',
        Akun: '@nadiaputri',
        Platform: 'Instagram',
        Followers: '45.000',
        Batch: 'Batch 1',
        Deliverable: 'Reels Unboxing',
        Deadline: '2026-12-15',
        'Link Post': 'https://instagram.com/reel/ic100-1',
        'Tanggal Posting': '2026-12-16',
        'Fee KOL': 100_000,
        'Handle Fee': 40_000,
        phone: '08123456789',
        no_rekening: '1234567890',
      },
    ],
    erRows: [
      {
        handle: '@nadiaputri',
        platform: 'Instagram',
        capturedAt: '2026-12-20',
        followers: 45_000,
        views: 12_000,
        likes: 900,
        comments: 45,
        shares: 30,
        saves: 125,
      },
    ],
  });

  assert.equal(plan.ok, true);
  assert.equal(plan.campaign.title, 'IC 100 Campaign');
  assert.equal(plan.budgetSummary.dealAwal.total, 3_500_000);
  assert.equal(plan.budgetSummary.finalRealisasi.cinevaShare, 552_000);
  assert.equal(plan.kolRows.length, 1);
  assert.equal(plan.kolRows[0].followers, 45_000);
  assert.equal(plan.kolRows[0].feeAmount, 100_000);
  assert.equal(plan.piiStrippedCount, 1);
  assert.equal('phone' in plan.kolRows[0], false);
  assert.equal('no_rekening' in plan.kolRows[0], false);
  assert.equal(plan.erRows.length, 1);
  assert.equal(plan.erRows[0].totalEngagement, 1100);
  assert.equal(plan.erRows[0].erPercent, 2.44);
});

// ---------- 3. matrixSync.mjs worksheet reports ----------
test('buildWorksheetReport generates all 5 report types with headers, rows, TSV, and CSV', () => {
  const sampleData = {
    campaign: {
      id: 'camp-ic100',
      title: 'IC 100',
      brand: 'Simply Juun',
      batches: [{ id: 'b-1', name: 'Batch 1' }],
      products: [{ id: 'p-1', name: 'Serum Glow', variant: '30ml' }],
    },
    budget: {
      targetTalents: 25,
      finalTalents: 23,
      feePerTalent: 100_000,
      handleFeePerTalent: 40_000,
      productReceivable: 220_000,
      cinevaSharePercent: 60,
    },
    assignments: [
      {
        id: 'assign-1',
        batchId: 'b-1',
        productId: 'p-1',
        creatorName: 'Nadia Putri',
        fulfillment: 'received',
        feeAmount: 100_000,
        marketingAmount: 40_000,
        productBenefitAmount: 50_000,
        payoutRequestId: 'req-1',
        paid: 100_000,
        payouts: [{ id: 'pay-1', amount: 100_000, paidAt: '2026-12-20', evidence: 'BCA-REF-001' }],
        paymentGate: { open: true, missing: [] },
        socialProfiles: [{ platform: 'Instagram', handle: '@nadiaputri', followers: 45_000 }],
        deliverables: [
          {
            id: 'deliv-1',
            title: 'Reels "Unboxing", v1',
            platform: 'Instagram',
            deadline: '2026-12-15',
            status: 'approved',
            drafts: [{ version: 2, url: 'https://drive.example.test/draft-2' }],
            posting: { url: 'https://instagram.com/reel/ic100', postedAt: '2026-12-16' },
            lateRequests: [{ status: 'approved' }],
          },
        ],
        insights: [
          {
            deliverableId: 'deliv-1',
            capturedAt: '2026-12-19',
            metrics: { views: 12_000, likes: 900, comments: 45, shares: 30, saves: 125, reposts: 0 },
          },
        ],
        ratings: [
          {
            scores: { c1: 5, c2: 4 },
            continueCooperation: 'yes',
            comment: 'Konten rapi\tdan tepat waktu',
          },
        ],
      },
    ],
  };

  assert.deepEqual([...WORKSHEET_REPORT_TYPES], ['matrix', 'progress_konten', 'assessment', 'rekap_2026', 'payment']);

  for (const type of WORKSHEET_REPORT_TYPES) {
    const report = buildWorksheetReport(type, sampleData);
    assert.equal(report.type, type);
    assert.ok(report.sheetName.length > 0);
    assert.ok(report.headers.length >= 12);
    assert.equal(report.rows.length, 1);
    assert.equal(report.rows[0].length, report.headers.length);
    assert.ok(report.tsv.includes(report.headers.join('\t')));
    assert.ok(report.csv.includes(report.headers[0]));
  }

  const matrixReport = buildWorksheetReport('matrix', sampleData);
  // RFC 4180 CSV escaping for quotes & commas inside deliverable title
  assert.ok(matrixReport.csv.includes('"Reels ""Unboxing"", v1"'));

  const assessmentReport = buildWorksheetReport('assessment', sampleData);
  // Tab characters inside PIC comment are sanitized in TSV so column alignment is preserved
  const tsvLines = assessmentReport.tsv.split('\n');
  assert.equal(tsvLines[1].split('\t').length, assessmentReport.headers.length);
  assert.equal(assessmentReport.rows[0][8], 2.44);
  assert.equal(assessmentReport.rows[0][9], 4.5);

  const rekapReport = buildWorksheetReport('rekap_2026', sampleData);
  assert.equal(rekapReport.rows[0][10], 3_500_000); // Total Deal Awal
  assert.equal(rekapReport.rows[0][14], 3_440_000); // Total Final
  assert.equal(rekapReport.rows[0][15], 552_000);   // Share Cineva 60%
  assert.equal(rekapReport.rows[0][16], 368_000);   // Share Partner 40%

  assert.throws(() => buildWorksheetReport('unknown_type', sampleData), err => err.code === 'INVALID_REPORT_TYPE' && err.status === 400);
});

// ---------- 4. HTTP routes & service integration ----------
test('HTTP routes enforce HQ-only fail-closed auth, dryRun import-matrix, transaction commit, and worksheet export formats', async () => {
  const events = [];
  let committed = 0;
  let rolledBack = 0;

  const mockConn = {
    async beginTransaction() {},
    async commit() { committed += 1; },
    async rollback() { rolledBack += 1; },
    release() {},
    async query(sql) {
      const s = String(sql);
      if (s.includes('SET time_zone')) return [[]];
      if (s.includes('SELECT COUNT(*) AS total FROM t_cineva_campaign')) return [[{ total: 1 }]];
      if (s.includes('SELECT c.campaign_id AS id, c.title, c.brand')) {
        return [[{ id: 'camp-1', title: 'IC 100', brand: 'Simply Juun', revision: 0, createdAt: '2026-12-01T00:00:00.000Z' }]];
      }
      if (s.includes('FROM t_cineva_campaign WHERE')) {
        return [[{ id: 'camp-1', ownerUserId: 10, title: 'IC 100', brand: 'Simply Juun', brief: 'Brief', objective: 'Obj', audience: 'Aud', messaging: 'Msg', revision: 0, stageTemplateId: null, stageStartDate: null }]];
      }
      if (s.includes('FROM t_cineva_campaign_milestone')) return [[]];
      if (s.includes('FROM t_cineva_campaign_batch')) return [[{ id: 'b-1', name: 'Batch 1' }]];
      if (s.includes('FROM t_cineva_campaign_product')) return [[{ id: 'p-1', name: 'Serum', variant: '30ml', referenceValue: 50000 }]];
      if (s.includes('FROM t_cineva_stage_holiday')) return [[]];
      if (s.includes('FROM t_cineva_stage_extension')) return [[]];
      if (s.includes('SELECT a.assignment_id AS id FROM t_cineva_assignment')) return [[{ id: 'assign-1' }]];
      if (s.includes('FROM t_cineva_assignment a JOIN t_cineva_campaign')) {
        return [[{ id: 'assign-1', campaignId: 'camp-1', batchId: 'b-1', creatorUserId: 20, creatorName: 'Nadia', productId: 'p-1', fulfillment: 'received', feeAmount: 100_000, marketingAmount: 40_000, productBenefitAmount: 50_000, payoutRequestId: 'req-1', payoutRequestedBy: '20', payoutProcessing: 0 }]];
      }
      if (s.includes('FROM t_cineva_deliverable WHERE assignment_id')) {
        return [[{ id: 'deliv-1', title: 'Reels IC 100', platform: 'Instagram', postingRequired: 1, deadline: '2026-12-15', outputOwner: 'creator' }]];
      }
      if (s.includes('FROM t_cineva_delivery_draft')) return [[{ version: 1, url: 'https://drive.example.test/d1', note: 'v1', submittedAt: '2026-12-10T00:00:00.000Z' }]];
      if (s.includes('FROM t_cineva_delivery_review')) return [[{ id: 1, draftVersion: 1, decision: 'approved', note: 'OK', reviewedAt: '2026-12-11T00:00:00.000Z', actor: '10', approvals: 'client,owner' }]];
      if (s.includes('FROM t_cineva_delivery_posting')) return [[{ url: 'https://instagram.com/reel/ic100', postedAt: '2026-12-16' }]];
      if (s.includes('FROM t_cineva_late_submission')) return [[]];
      if (s.includes('FROM t_cineva_payout')) return [[{ id: 'pay-1', amount: 100_000, paidAt: '2026-12-20', evidence: 'BCA-001' }]];
      if (s.includes('SELECT d.deliverable_id AS id, (SELECT COUNT(*)')) return [[{ id: 'deliv-1', insights: 1 }]];
      if (s.includes('FROM t_cineva_insight_snapshot')) return [[{ id: 'ins-1', deliverableId: 'deliv-1', capturedAt: '2026-12-19', likes: 900, comments: 45, shares: 30, saves: 125, reposts: 0, views: 12_000 }]];
      if (s.includes('FROM t_cineva_social_profile')) return [[{ platform: 'Instagram', handle: '@nadia', followers: 45_000, capturedAt: '2026-12-01' }]];
      if (s.includes('FROM t_cineva_assignment_rating')) return [[]];
      if (s.includes('INSERT INTO t_cineva_campaign')) return [{ affectedRows: 1 }];
      if (s.includes('INSERT INTO t_cineva_campaign_batch')) return [{ affectedRows: 1 }];
      return [[]];
    },
  };

  const mockPool = { async getConnection() { return mockConn; } };
  const svc = createService({
    pool: mockPool,
    clock: () => new Date('2026-12-20T00:00:00Z'),
    events: { emit: (name, data) => events.push({ name, data }) },
  });

  const principals = {
    hq: { userId: 10, programId: 1, companyId: 1, product: 'hq' },
    creator: { userId: 20, programId: 1, companyId: 1, product: 'creator' },
    brand: { userId: 30, programId: 1, companyId: 1, product: 'brand' },
  };
  const runtime = {
    service: svc,
    authorize: async req => {
      const p = principals[req.get('x-test-principal')];
      if (!p) throw Object.assign(new Error('unauthenticated'), { code: 'UNAUTHENTICATED', status: 401 });
      return p;
    },
  };

  const app = express();
  app.use(express.json());
  app.use('/api/cineva/v1', createCampaignRouter({ Router: express.Router, runtime }));
  const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/cineva/v1`;

  try {
    // 1. Fail-closed auth checks
    assert.equal((await fetch(`${baseUrl}/reports/worksheet/matrix?campaignId=camp-1`)).status, 401);
    assert.equal((await fetch(`${baseUrl}/reports/worksheet/matrix?campaignId=camp-1`, { headers: { 'x-test-principal': 'creator' } })).status, 403);
    assert.equal((await fetch(`${baseUrl}/reports/worksheet/matrix?campaignId=camp-1`, { headers: { 'x-test-principal': 'brand' } })).status, 403);

    const creatorImport = await fetch(`${baseUrl}/campaigns/import-matrix`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'creator' },
      body: JSON.stringify({ campaign: { title: 'Test', brand: 'Brand' }, kolRows: [] }),
    });
    assert.equal(creatorImport.status, 403);

    const brandImport = await fetch(`${baseUrl}/campaigns/import-matrix`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'brand' },
      body: JSON.stringify({ campaign: { title: 'Test', brand: 'Brand' }, kolRows: [] }),
    });
    assert.equal(brandImport.status, 403);

    // 2. POST /campaigns/import-matrix (default dryRun: true)
    const dryRes = await fetch(`${baseUrl}/campaigns/import-matrix`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'hq' },
      body: JSON.stringify({
        campaign: { title: 'IC 100', brand: 'Simply Juun' },
        budget: { targetTalents: 25, finalTalents: 23, feePerTalent: 100_000, handleFeePerTalent: 40_000, productReceivable: 220_000 },
        kolRows: [{ creatorName: 'Nadia', handle: '@nadia', platform: 'Instagram', feeAmount: 100_000 }],
      }),
    });
    assert.equal(dryRes.status, 200);
    const dryJson = await dryRes.json();
    assert.equal(dryJson.success, true);
    assert.equal(dryJson.data.dryRun, true);
    assert.equal(dryJson.data.applied.campaignCreated, false);
    assert.equal(dryJson.data.plan.budgetSummary.finalRealisasi.cinevaShare, 552_000);
    assert.equal(committed, 0);

    // 3. POST /campaigns/import-matrix rejects >100 rows with 422
    const overLimitRes = await fetch(`${baseUrl}/campaigns/import-matrix`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'hq' },
      body: JSON.stringify({
        campaign: { title: 'Too Big', brand: 'Brand' },
        kolRows: Array.from({ length: 101 }, (_, i) => ({ creatorName: `K${i}`, platform: 'Instagram' })),
      }),
    });
    assert.equal(overLimitRes.status, 422);

    // 4. POST /campaigns/import-matrix with dryRun: false commits in transaction
    const applyRes = await fetch(`${baseUrl}/campaigns/import-matrix`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'hq' },
      body: JSON.stringify({
        dryRun: false,
        campaign: { title: 'Djiwa Ice 2026', brand: 'Djiwa' },
        kolRows: [{ creatorName: 'Raka', handle: '@raka', platform: 'TikTok', batch: 'Batch 1' }],
      }),
    });
    assert.equal(applyRes.status, 200);
    const applyJson = await applyRes.json();
    assert.equal(applyJson.data.dryRun, false);
    assert.equal(applyJson.data.applied.campaignCreated, true);
    assert.equal(applyJson.data.applied.batchesCreated, 1);
    assert.equal(committed, 1);
    assert.equal(rolledBack, 0);
    assert.equal(events.some(e => e.data.kind === 'matrix_import'), true);

    // 5. GET /reports/worksheet/:type in json, csv, tsv formats
    const jsonReportRes = await fetch(`${baseUrl}/reports/worksheet/matrix?campaignId=camp-1&limit=250`, {
      headers: { 'x-test-principal': 'hq' },
    });
    assert.equal(jsonReportRes.status, 200);
    const jsonReport = await jsonReportRes.json();
    assert.equal(jsonReport.success, true);
    assert.equal(jsonReport.data.type, 'matrix');
    assert.equal(jsonReport.data.page.limit, 100); // capped <= 100
    assert.equal(jsonReport.data.rows.length, 1);

    const csvReportRes = await fetch(`${baseUrl}/reports/worksheet/payment?campaignId=camp-1&format=csv`, {
      headers: { 'x-test-principal': 'hq' },
    });
    assert.equal(csvReportRes.status, 200);
    assert.ok(csvReportRes.headers.get('content-type').includes('text/csv'));
    const csvText = await csvReportRes.text();
    assert.ok(csvText.includes('Payment') || csvText.includes('Fee KOL (IDR)'));

    const tsvReportRes = await fetch(`${baseUrl}/reports/worksheet/rekap_2026?format=tsv`, {
      headers: { 'x-test-principal': 'hq' },
    });
    assert.equal(tsvReportRes.status, 200);
    assert.ok(tsvReportRes.headers.get('content-type').includes('text/tab-separated-values'));
    const tsvText = await tsvReportRes.text();
    assert.ok(tsvText.includes('Campaign ID\tCampaign\tBrand'));

    // 6. Invalid worksheet type -> 400
    const badTypeRes = await fetch(`${baseUrl}/reports/worksheet/invalid_sheet?campaignId=camp-1`, {
      headers: { 'x-test-principal': 'hq' },
    });
    assert.equal(badTypeRes.status, 400);
  } finally {
    server.close();
  }
});

// ---------- 5. @hots/data-security masking ----------
test('@hots/data-security masks KOL PII and secret tokens when includePii !== true', () => {
  const sensitiveRecord = {
    creatorName: 'Nadia Putri',
    whatsapp: '081234567890',
    fullAddress: 'Jl. Sudirman No. 10, Jakarta',
    recipientName: 'Nadia P.',
    token: 'tok_live_secret_123',
    password: 'super-secret-password',
    authorization: 'Bearer jwt-secret-xyz',
  };

  const masked = maskMatrixRecord(sensitiveRecord);
  assert.equal(masked.creatorName, 'Nadia Putri');
  assert.equal(masked.whatsapp, '***');
  assert.equal(masked.fullAddress, '***');
  assert.equal(masked.recipientName, '***');
  assert.equal(masked.token, '***');
  assert.equal(masked.password, '***');
  assert.equal(masked.authorization, '***');

  const unmasked = maskMatrixRecord(sensitiveRecord, { includePii: true });
  assert.equal(unmasked.whatsapp, '081234567890');
  assert.equal(unmasked.fullAddress, 'Jl. Sudirman No. 10, Jakarta');

  const plan = parseMatrixImportPayload({
    campaign: {
      title: 'IC 100',
      brand: 'Simply Juun',
      brief: JSON.stringify({ note: 'Campaign brief', token: 'tok_123', whatsapp: '0812999' }),
    },
    kolRows: [
      {
        creatorName: 'Nadia Putri',
        handle: '@nadiaputri',
        whatsapp: '081234567890',
        fullAddress: 'Jl. Sudirman No. 10',
        recipientName: 'Nadia P.',
        token: 'tok_live_abc',
        password: 'pw_1',
        authorization: 'Bearer abc',
        notes: JSON.stringify({ info: 'ok', password: 'secret', fullAddress: 'Secret St' }),
      },
    ],
  });

  assert.equal(plan.ok, true);
  assert.equal(plan.piiStrippedCount, 1);
  assert.equal('whatsapp' in plan.kolRows[0], false);
  assert.equal('fullAddress' in plan.kolRows[0], false);
  assert.equal('recipientName' in plan.kolRows[0], false);
  assert.equal('token' in plan.kolRows[0], false);
  assert.equal('password' in plan.kolRows[0], false);
  assert.equal('authorization' in plan.kolRows[0], false);
  assert.equal(JSON.parse(plan.campaign.brief).token, '***');
  assert.equal(JSON.parse(plan.campaign.brief).whatsapp, '***');
  assert.equal(JSON.parse(plan.kolRows[0].notes).password, '***');
  assert.equal(JSON.parse(plan.kolRows[0].notes).fullAddress, '***');

  const report = buildWorksheetReport('assessment', {
    campaign: { title: 'IC 100', brand: 'Simply Juun' },
    assignments: [
      {
        creatorName: 'Nadia Putri',
        whatsapp: '081234567890',
        fullAddress: 'Jl. Sudirman No. 10',
        recipientName: 'Nadia P.',
        socialProfiles: [{ platform: 'Instagram', handle: '@nadiaputri', followers: 10000 }],
        insights: [],
        ratings: [
          {
            scores: { c1: 5 },
            continueCooperation: 'yes',
            comment: JSON.stringify({ review: 'Bagus', authorization: 'Bearer 123', whatsapp: '081234' }),
          },
        ],
      },
    ],
  });

  const parsedComment = JSON.parse(report.rows[0][11]);
  assert.equal(parsedComment.review, 'Bagus');
  assert.equal(parsedComment.authorization, '***');
  assert.equal(parsedComment.whatsapp, '***');
});
