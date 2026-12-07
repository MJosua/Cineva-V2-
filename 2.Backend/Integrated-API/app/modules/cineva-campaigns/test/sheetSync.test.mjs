/** @purpose Unit and HTTP route tests for Cineva Content Planner sheet sync (sheetSync.mjs, service.mjs, routes.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import express from 'express';
import {
  CONTENT_TYPES,
  CONTENT_FORMATS,
  CONTENT_PILLARS,
  CONTENT_GOALS,
  EDITORIAL_STATUSES,
  SOCIAL_PLATFORMS,
  SHEET_HEADERS,
  mapQcToEditorialStatus,
  mapEditorialToQcStatus,
  campaignToContentPlannerRows,
  normalizeContentPlannerRow,
  toSheetMatrix,
  fromSheetMatrix,
  buildSheetImportPlan,
} from '../sheetSync.mjs';
import { createService } from '../service.mjs';

const require = createRequire(import.meta.url);
const { createCampaignRouter } = require('../routes.js');

const sampleCampaign = {
  id: 'camp-1',
  ownerUserId: 10,
  title: 'Launch Produk Q4',
  brand: 'Cineva Skin',
  brief: 'https://docs.example.test/brief-q4',
};

const sampleAssignments = [
  {
    id: 'assign-1',
    campaignId: 'camp-1',
    creatorUserId: 20,
    creatorName: 'Nadia Putri',
    socialProfiles: [{ platform: 'Instagram', handle: '@nadiaputri', followers: 45000, capturedAt: '2026-11-01' }],
    deliverables: [
      {
        id: 'deliv-1',
        title: 'Reels Unboxing',
        platform: 'Instagram',
        postingRequired: true,
        deadline: '2026-11-15',
        outputOwner: 'creator',
        status: 'approved',
        drafts: [{ version: 1, url: 'https://drive.example.test/design-1', note: 'v1' }],
        posting: { url: 'https://instagram.com/reel/abc', postedAt: '2026-11-16' },
      },
      {
        id: 'deliv-2',
        title: 'Story Teaser',
        platform: 'Instagram',
        postingRequired: true,
        deadline: '2026-11-18',
        outputOwner: 'creator',
        status: 'submitted',
        drafts: [{ version: 1, url: 'https://drive.example.test/design-2', note: 'v1' }],
        posting: null,
      },
    ],
    insights: [
      {
        id: 'ins-1',
        deliverableId: 'deliv-1',
        capturedAt: '2026-11-20',
        metrics: { views: 12000, likes: 850, comments: 45, shares: 30, saves: 120, reposts: 5 },
      },
    ],
  },
];

test('master options and QC <-> editorial status mapping match sheet contract', () => {
  assert.equal(CONTENT_TYPES.includes('Edukasi'), true);
  assert.equal(CONTENT_FORMATS.includes('Reels / Shorts'), true);
  assert.equal(CONTENT_PILLARS.includes('Product Knowledge'), true);
  assert.equal(CONTENT_GOALS.includes('Awareness'), true);
  assert.equal(EDITORIAL_STATUSES.includes('Review Desain'), true);
  assert.equal(SOCIAL_PLATFORMS.includes('Instagram'), true);

  assert.equal(mapQcToEditorialStatus('approved', true), 'Posted');
  assert.equal(mapQcToEditorialStatus('approved', false), 'Disetujui');
  assert.equal(mapQcToEditorialStatus('submitted', false), 'Review Desain');
  assert.equal(mapQcToEditorialStatus('revision_requested', false), 'Revisi');
  assert.equal(mapQcToEditorialStatus('not_submitted', false), 'Draft');

  assert.equal(mapEditorialToQcStatus('Posted'), 'approved');
  assert.equal(mapEditorialToQcStatus('Siap Posting'), 'approved');
  assert.equal(mapEditorialToQcStatus('Disetujui'), 'approved');
  assert.equal(mapEditorialToQcStatus('Review Desain'), 'submitted');
  assert.equal(mapEditorialToQcStatus('Revisi'), 'revision_requested');
  assert.equal(mapEditorialToQcStatus('Ide'), 'not_submitted');
});

test('campaignToContentPlannerRows and matrix round-trip preserve fields and metrics', () => {
  const rows = campaignToContentPlannerRows(sampleCampaign, sampleAssignments, {
    editorialMetaByDeliverable: {
      'deliv-1': {
        publishTime: '19:00',
        contentType: 'Promosi',
        format: 'Reels / Shorts',
        contentPillar: 'Product Knowledge',
        goal: 'Conversion',
        hook: 'Jangan skip sebelum lihat teksturnya!',
        caption: 'Link di bio.',
        referenceUrl: 'https://tiktok.com/@ref/1',
        reach: 9800,
      },
    },
  });

  assert.equal(rows.length, 2);
  assert.deepEqual(
    [rows[0].deliverableId, rows[0].account, rows[0].status, rows[0].views, rows[0].reach, rows[0].briefLink],
    ['deliv-1', '@nadiaputri', 'Posted', 12000, 9800, 'https://docs.example.test/brief-q4']
  );
  assert.equal(rows[1].status, 'Review Desain');

  const matrix = toSheetMatrix(rows);
  assert.equal(matrix.length, 3);
  assert.deepEqual(matrix[0], [...SHEET_HEADERS]);
  const parsed = fromSheetMatrix(matrix);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0].hook, 'Jangan skip sebelum lihat teksturnya!');
  assert.equal(parsed.rows[0].views, 12000);
});

test('normalizeContentPlannerRow validates dates and URLs and accepts Indonesian headers', () => {
  const valid = normalizeContentPlannerRow({
    'Tanggal Posting': '2026-11-21',
    'Sosial Media': 'TikTok',
    'Judul Konten': 'Tutorial 30 Detik',
    'Link Post': 'https://tiktok.com/@brand/video/1',
    Views: '1,500',
    Likes: 120,
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.row.views, 1500);
  assert.equal(valid.row.likes, 120);

  const badUrl = normalizeContentPlannerRow({
    title: 'Bad URL',
    platform: 'Instagram',
    publishDate: '2026-11-21',
    postLink: 'javascript:alert(1)',
  });
  assert.equal(badUrl.ok, false);

  const badDate = normalizeContentPlannerRow({
    title: 'Bad Date',
    platform: 'Instagram',
    publishDate: '2026-02-30',
  });
  assert.equal(badDate.ok, false);
});

test('buildSheetImportPlan matches existing deliverables, respects QC gate, and plans new deliverables', () => {
  const plan = buildSheetImportPlan(
    [
      {
        ...sampleAssignments[0],
        deliverables: [
          { ...sampleAssignments[0].deliverables[0], posting: null, status: 'approved' },
          sampleAssignments[0].deliverables[1],
        ],
      },
    ],
    [
      {
        deliverableId: 'deliv-1',
        publishDate: '2026-11-16',
        platform: 'Instagram',
        title: 'Reels Unboxing',
        postLink: 'https://instagram.com/reel/new-post',
        views: 5000,
        likes: 200,
      },
      {
        deliverableId: 'deliv-2',
        publishDate: '2026-11-18',
        platform: 'Instagram',
        title: 'Story Teaser',
        postLink: 'https://instagram.com/stories/blocked',
      },
      {
        assignmentId: 'assign-1',
        publishDate: '2026-11-25',
        platform: 'TikTok',
        title: 'TikTok Review',
        status: 'Ide',
      },
    ],
    { defaultCapturedAt: '2026-11-20' }
  );

  assert.equal(plan.summary.matchedCount, 2);
  assert.equal(plan.summary.postingCount, 1);
  assert.equal(plan.summary.insightCount, 1);
  assert.equal(plan.summary.createCount, 1);
  assert.equal(plan.summary.unmatchedCount, 1); // deliv-2 postLink blocked because status is 'submitted', not 'approved'
  assert.equal(plan.postingsToRecord[0].deliverableId, 'deliv-1');
  assert.equal(plan.insightsToRecord[0].capturedAt, '2026-11-20');
  assert.equal(plan.deliverablesToCreate[0].title, 'TikTok Review');
});

test('HTTP routes and service export/import endpoints enforce auth, limits, and transaction rollback', async () => {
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
      if (s.includes('FROM t_cineva_campaign WHERE')) {
        return [[{ id: 'camp-1', ownerUserId: 10, title: 'Launch Q4', brand: 'Cineva', brief: 'Brief', objective: 'Obj', audience: 'Aud', messaging: 'Msg', revision: 0, stageTemplateId: null, stageStartDate: null }]];
      }
      if (s.includes('SELECT a.assignment_id AS id FROM t_cineva_assignment')) return [[{ id: 'assign-1' }]];
      if (s.includes('FROM t_cineva_assignment a JOIN t_cineva_campaign')) {
        return [[{ id: 'assign-1', campaignId: 'camp-1', batchId: 'b-1', creatorUserId: 20, creatorName: 'Nadia', productId: null, fulfillment: 'pending', feeAmount: 0, marketingAmount: 0, productBenefitAmount: 0, payoutRequestId: null, payoutRequestedBy: null, payoutProcessing: 0 }]];
      }
      if (s.includes('FROM t_cineva_deliverable WHERE assignment_id')) {
        return [[{ id: 'deliv-1', title: 'Reels Unboxing', platform: 'Instagram', postingRequired: 1, deadline: '2026-11-15', outputOwner: 'creator' }]];
      }
      if (s.includes('FROM t_cineva_delivery_draft')) return [[]];
      if (s.includes('FROM t_cineva_delivery_review')) return [[]];
      if (s.includes('FROM t_cineva_delivery_posting')) return [[]];
      if (s.includes('FROM t_cineva_insight_snapshot')) return [[]];
      if (s.includes('FROM t_cineva_social_profile')) return [[{ platform: 'Instagram', handle: '@nadia', followers: 1000, capturedAt: '2026-11-01' }]];
      if (s.includes('INSERT INTO t_cineva_deliverable')) return [{ affectedRows: 1 }];
      return [[]];
    },
  };

  const mockPool = { async getConnection() { return mockConn; } };
  const svc = createService({ pool: mockPool, clock: () => new Date('2026-11-20T00:00:00Z'), events: { emit: (name, data) => events.push({ name, data }) } });
  const principals = {
    hq: { userId: 10, programId: 1, companyId: 1, product: 'hq' },
    creator: { userId: 20, programId: 1, companyId: 1, product: 'creator' },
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
    const unauth = await fetch(`${baseUrl}/campaigns/camp-1/content-planner/export`);
    assert.equal(unauth.status, 401);

    const exported = await fetch(`${baseUrl}/campaigns/camp-1/content-planner/export`, { headers: { 'x-test-principal': 'hq' } });
    assert.equal(exported.status, 200);
    const exportJson = await exported.json();
    assert.equal(exportJson.success, true);
    assert.equal(exportJson.data.rows.length, 1);
    assert.equal(exportJson.data.rows[0].account, '@nadia');

    const forbidden = await fetch(`${baseUrl}/content-planner/import`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'creator' },
      body: JSON.stringify({ campaignId: 'camp-1', rows: [] }),
    });
    assert.equal(forbidden.status, 403);

    const dryRunRes = await fetch(`${baseUrl}/campaigns/camp-1/content-planner/import`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'hq' },
      body: JSON.stringify({
        dryRun: true,
        rows: [{ assignmentId: 'assign-1', title: 'New TikTok', platform: 'TikTok', publishDate: '2026-11-25' }],
      }),
    });
    assert.equal(dryRunRes.status, 200);
    const dryJson = await dryRunRes.json();
    assert.equal(dryJson.data.dryRun, true);
    assert.equal(dryJson.data.applied.deliverablesCreated, 0);
    assert.equal(dryJson.data.plan.summary.createCount, 1);

    const applyRes = await fetch(`${baseUrl}/campaigns/camp-1/content-planner/import`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'hq' },
      body: JSON.stringify({
        dryRun: false,
        rows: [{ assignmentId: 'assign-1', title: 'New TikTok', platform: 'TikTok', publishDate: '2026-11-25' }],
      }),
    });
    assert.equal(applyRes.status, 200);
    const applyJson = await applyRes.json();
    assert.equal(applyJson.data.applied.deliverablesCreated, 1);
    assert.ok(committed >= 2);
    assert.equal(rolledBack, 0);
    assert.equal(events.some(e => e.data.kind === 'sheet_sync'), true);

    const invalidRes = await fetch(`${baseUrl}/campaigns/camp-1/content-planner/import`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-principal': 'hq' },
      body: JSON.stringify({
        dryRun: false,
        rows: [{ title: '', platform: 'TikTok', publishDate: 'bad-date' }],
      }),
    });
    assert.equal(invalidRes.status, 422);
    assert.equal(rolledBack, 1);
  } finally {
    server.close();
  }
});
