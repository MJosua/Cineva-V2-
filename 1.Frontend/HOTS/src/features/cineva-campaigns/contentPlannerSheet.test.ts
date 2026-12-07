import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTENT_FORMATS,
  CONTENT_GOALS,
  CONTENT_PILLARS,
  CONTENT_TYPES,
  EDITORIAL_STATUSES,
  SOCIAL_PLATFORMS,
  fromContentPlannerRows,
  mapEditorialToQcStatus,
  mapQcToEditorialStatus,
  parseContentPlannerCsv,
  toContentPlannerCsv,
  toContentPlannerRows,
  toContentPlannerTsv,
  type ContentPlannerRow,
} from './contentPlannerSheet.ts';
import type { Campaign } from './model';
import { campaignSeed } from './seed.ts';

function sampleCampaign(): Campaign {
  return {
    id: 'camp-1',
    ownerId: 'hq-1',
    title: 'Launch Campaign',
    brand: 'Cineva Brand',
    brief: 'Brief lengkap',
    objective: 'Awareness',
    audience: 'Gen Z',
    messaging: 'Fresh & authentic',
    milestones: [{ id: 'm1', title: 'Posting', deadline: '2026-11-15' }],
    batches: [{ id: 'b1', name: 'Batch 1' }],
    products: [{ id: 'p1', name: 'Produk A', variant: 'Original', referenceValue: 100000 }],
    assignments: [
      {
        id: 'a1',
        batchId: 'b1',
        creatorId: 'creator-1',
        creatorName: 'Rina',
        socialProfiles: [
          { platform: 'TikTok', handle: '@rina_tt', followers: 50000, capturedAt: '2026-11-01' },
          { platform: 'Instagram', handle: '@rina_ig', followers: 32000, capturedAt: '2026-11-01' },
        ],
        deliverables: [
          {
            id: 'd1',
            title: 'Reels Review Produk A',
            platform: 'Instagram',
            postingRequired: true,
            deadline: '2026-11-15',
            editorialMeta: {
              publishTime: '18:30',
              contentType: 'Edukasi',
              format: 'Reels / Shorts',
              contentPillar: 'Product Knowledge',
              goal: 'Awareness',
              hook: 'Ternyata ini rahasia hematnya!',
              caption: 'Coba sekarang,\nlink di bio!',
              referenceUrl: 'https://example.test/ref1',
              briefLink: 'https://example.test/brief1',
              reach: 9500,
            },
          },
          {
            id: 'd2',
            title: 'TikTok Behind The Scene',
            platform: 'TikTok',
            postingRequired: true,
            deadline: '2026-11-16',
          },
        ],
        execution: {
          revision: 3,
          product: { choice: 'selected', productId: 'p1', name: 'Produk A', variant: 'Original', fulfillment: 'received' },
          deliverables: {
            d1: {
              status: 'approved',
              drafts: [
                { version: 1, url: 'https://example.test/draft-v1', note: 'v1', submittedAt: '2026-11-10T10:00:00Z' },
                { version: 2, url: 'https://example.test/draft-v2', note: 'v2', submittedAt: '2026-11-11T10:00:00Z' },
              ],
              reviews: [
                { draftVersion: 2, decision: 'approved', note: 'OK', reviewedAt: '2026-11-12T10:00:00Z', actor: 'hq-1', approvals: ['client', 'owner'] },
              ],
              posting: { url: 'https://instagram.com/reel/abc', postedAt: '2026-11-15' },
            },
            d2: {
              status: 'submitted',
              drafts: [{ version: 1, url: 'https://example.test/tt-draft', note: '', submittedAt: '2026-11-12T08:00:00Z' }],
              reviews: [],
            },
          },
        },
      },
    ],
  };
}

test('Master option constants match Content Planner Sheet + CMS definitions', () => {
  assert.deepEqual(CONTENT_TYPES, ['Edukasi', 'Inspirasi', 'Promosi', 'Hiburan', 'Berita', 'Interaksi']);
  assert.deepEqual(CONTENT_FORMATS, ['Carousel', 'Story', 'Single Image', 'Video Panjang', 'Teks / Thread', 'Reels / Shorts']);
  assert.deepEqual(CONTENT_PILLARS, ['Product Knowledge', 'Behind The Scene', 'Tips & Trik', 'Quiz / Giveaway', 'Testimoni']);
  assert.deepEqual(CONTENT_GOALS, ['Awareness', 'Engagement', 'Leads', 'Traffic', 'Conversion']);
  assert.deepEqual(EDITORIAL_STATUSES, ['Ide', 'Draft', 'Review Desain', 'Disetujui', 'Revisi', 'Siap Posting', 'Posted']);
  assert.deepEqual(SOCIAL_PLATFORMS, ['Instagram', 'TikTok', 'Facebook', 'Threads', 'YouTube', 'Twitter / X', 'LinkedIn']);
});

test('Status mapping between QualityStatus and EditorialStatus is consistent', () => {
  assert.equal(mapQcToEditorialStatus('not_submitted', false, false), 'Ide');
  assert.equal(mapQcToEditorialStatus('not_submitted', false, true), 'Draft');
  assert.equal(mapQcToEditorialStatus('submitted'), 'Review Desain');
  assert.equal(mapQcToEditorialStatus('revision_requested'), 'Revisi');
  assert.equal(mapQcToEditorialStatus('approved', false), 'Siap Posting');
  assert.equal(mapQcToEditorialStatus('approved', true), 'Posted');

  assert.equal(mapEditorialToQcStatus('Ide'), 'not_submitted');
  assert.equal(mapEditorialToQcStatus('Draft'), 'not_submitted');
  assert.equal(mapEditorialToQcStatus('Review Desain'), 'submitted');
  assert.equal(mapEditorialToQcStatus('Revisi'), 'revision_requested');
  assert.equal(mapEditorialToQcStatus('Disetujui'), 'approved');
  assert.equal(mapEditorialToQcStatus('Siap Posting'), 'approved');
  assert.equal(mapEditorialToQcStatus('Posted'), 'approved');
  assert.equal(mapEditorialToQcStatus('unknown-status'), 'not_submitted');
});

test('toContentPlannerRows maps campaign, execution, editorialMeta, and insights', () => {
  const campaign = sampleCampaign();

  const rows = toContentPlannerRows(campaign, {
    'a1:d1': { views: 12000, likes: 850, comments: 45, shares: 30, saves: 120, reposts: 10 },
    d2: { views: 500 },
  });

  assert.equal(rows.length, 2);

  assert.equal(rows[0].publishDate, '2026-11-15');
  assert.equal(rows[0].publishTime, '18:30');
  assert.equal(rows[0].account, '@rina_ig');
  assert.equal(rows[0].platform, 'Instagram');
  assert.equal(rows[0].contentType, 'Edukasi');
  assert.equal(rows[0].format, 'Reels / Shorts');
  assert.equal(rows[0].title, 'Reels Review Produk A');
  assert.equal(rows[0].pic, 'Rina');
  assert.equal(rows[0].referenceUrl, 'https://example.test/ref1');
  assert.equal(rows[0].contentPillar, 'Product Knowledge');
  assert.equal(rows[0].goal, 'Awareness');
  assert.equal(rows[0].briefLink, 'https://example.test/brief1');
  assert.equal(rows[0].designLink, 'https://example.test/draft-v2');
  assert.equal(rows[0].postLink, 'https://instagram.com/reel/abc');
  assert.equal(rows[0].hook, 'Ternyata ini rahasia hematnya!');
  assert.equal(rows[0].caption, 'Coba sekarang,\nlink di bio!');
  assert.equal(rows[0].status, 'Posted');
  assert.equal(rows[0].views, 12000);
  assert.equal(rows[0].likes, 850);
  assert.equal(rows[0].comments, 45);
  assert.equal(rows[0].shares, 30);
  assert.equal(rows[0].saves, 120);
  assert.equal(rows[0].reposts, 10);
  assert.equal(rows[0].reach, 9500);

  assert.equal(rows[1].account, '@rina_tt');
  assert.equal(rows[1].status, 'Review Desain');
  assert.equal(rows[1].designLink, 'https://example.test/tt-draft');
  assert.equal(rows[1].postLink, '');
  assert.equal(rows[1].views, 500);
  assert.equal(rows[1].likes, null);
});

test('toContentPlannerRows works cleanly on campaignSeed fixtures', () => {
  const seeds = campaignSeed();
  const rows = toContentPlannerRows(seeds[0]);
  assert.ok(rows.length > 0);
  assert.equal(rows[0].status, 'Ide');
});

test('CSV and TSV export + parseContentPlannerCsv round-trip preserves quotes, newlines, and metrics', () => {
  const rows = toContentPlannerRows(sampleCampaign(), {
    'a1:d1': { views: 12000, likes: 850, comments: 45, shares: 30, saves: 120, reposts: 10, reach: 15000 },
  });

  const csv = toContentPlannerCsv(rows);
  const parsedCsv = parseContentPlannerCsv('\uFEFF' + csv);
  assert.equal(parsedCsv.length, 2);
  assert.equal(parsedCsv[0].caption, 'Coba sekarang,\nlink di bio!');
  assert.equal(parsedCsv[0].views, 12000);
  assert.equal(parsedCsv[0].reach, 15000);
  assert.equal(parsedCsv[1].views, null);
  assert.equal(parsedCsv[1].status, 'Review Desain');

  const tsv = toContentPlannerTsv(rows);
  const parsedTsv = parseContentPlannerCsv(tsv);
  assert.equal(parsedTsv.length, 2);
  assert.equal(parsedTsv[0].title, 'Reels Review Produk A');
  assert.equal(parsedTsv[0].caption, 'Coba sekarang,\nlink di bio!');
  assert.equal(parsedTsv[0].likes, 850);
});

test('parseContentPlannerCsv handles camelCase headers and empty inputs', () => {
  assert.deepEqual(parseContentPlannerCsv(''), []);
  assert.deepEqual(parseContentPlannerCsv('Tanggal Posting,Judul Konten'), []);

  const camelCsv = [
    'publishDate,platform,title,pic,status,views',
    '2026-12-01,TikTok,"Tips, Trik & ""Review""",Budi,Disetujui,2500',
  ].join('\n');

  const parsed = parseContentPlannerCsv(camelCsv);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, 'Tips, Trik & "Review"');
  assert.equal(parsed[0].status, 'Disetujui');
  assert.equal(parsed[0].views, 2500);
  assert.equal(parsed[0].likes, null);
});

test('fromContentPlannerRows converts rows back into structured editorialMeta and metrics', () => {
  const rows: ContentPlannerRow[] = toContentPlannerRows(sampleCampaign(), {
    'a1:d1': { views: 5000, likes: 200, comments: 15, shares: 5, saves: 40, reposts: 2, reach: 6200 },
  });

  const items = fromContentPlannerRows(rows);
  assert.equal(items.length, 2);
  assert.equal(items[0].assignmentId, 'a1');
  assert.equal(items[0].deliverableId, 'd1');
  assert.equal(items[0].qcStatus, 'approved');
  assert.equal(items[0].editorialMeta.contentType, 'Edukasi');
  assert.equal(items[0].editorialMeta.format, 'Reels / Shorts');
  assert.equal(items[0].editorialMeta.contentPillar, 'Product Knowledge');
  assert.equal(items[0].editorialMeta.goal, 'Awareness');
  assert.equal(items[0].editorialMeta.reach, 6200);
  assert.equal(items[0].metrics.views, 5000);
  assert.equal(items[1].qcStatus, 'submitted');
});
