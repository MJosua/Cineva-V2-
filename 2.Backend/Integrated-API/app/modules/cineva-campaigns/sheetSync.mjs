/** @purpose Pure conversion, validation, and sync-plan builder between Cineva campaign/deliverable data and the Google Sheets Content Planner (`Rencana Konten`) + Apps Script CMS contract. */

export const CONTENT_TYPES = Object.freeze(['Edukasi', 'Inspirasi', 'Promosi', 'Hiburan', 'Berita', 'Interaksi']);
export const CONTENT_FORMATS = Object.freeze(['Carousel', 'Story', 'Single Image', 'Video Panjang', 'Teks / Thread', 'Reels / Shorts']);
export const CONTENT_PILLARS = Object.freeze(['Product Knowledge', 'Behind The Scene', 'Tips & Trik', 'Quiz / Giveaway', 'Testimoni']);
export const CONTENT_GOALS = Object.freeze(['Awareness', 'Engagement', 'Leads', 'Traffic', 'Conversion']);
export const EDITORIAL_STATUSES = Object.freeze(['Ide', 'Draft', 'Review Desain', 'Disetujui', 'Revisi', 'Siap Posting', 'Posted']);
export const SOCIAL_PLATFORMS = Object.freeze(['Instagram', 'TikTok', 'Facebook', 'Threads', 'YouTube', 'Twitter / X', 'LinkedIn']);

export const SHEET_COLUMNS = Object.freeze([
  { key: 'deliverableId', header: 'Deliverable ID' },
  { key: 'assignmentId', header: 'Assignment ID' },
  { key: 'publishDate', header: 'Tanggal Posting' },
  { key: 'publishTime', header: 'Waktu Posting' },
  { key: 'account', header: 'Akun' },
  { key: 'platform', header: 'Sosial Media' },
  { key: 'contentType', header: 'Tipe Konten' },
  { key: 'format', header: 'Format Konten' },
  { key: 'title', header: 'Judul Konten' },
  { key: 'pic', header: 'PIC' },
  { key: 'referenceUrl', header: 'Referensi' },
  { key: 'contentPillar', header: 'Content Pillar' },
  { key: 'goal', header: 'Goals' },
  { key: 'briefLink', header: 'Brief Content' },
  { key: 'designLink', header: 'Link Desain' },
  { key: 'postLink', header: 'Link Post' },
  { key: 'hook', header: 'Hook' },
  { key: 'caption', header: 'Caption' },
  { key: 'status', header: 'Status' },
  { key: 'views', header: 'Views' },
  { key: 'likes', header: 'Likes' },
  { key: 'comments', header: 'Comments' },
  { key: 'shares', header: 'Shares' },
  { key: 'saves', header: 'Saves' },
  { key: 'reposts', header: 'Reposts' },
  { key: 'reach', header: 'Reach' },
]);

export const SHEET_HEADERS = Object.freeze(SHEET_COLUMNS.map(col => col.header));

const HEADER_TO_KEY = new Map(
  SHEET_COLUMNS.flatMap(col => [
    [col.key.toLowerCase(), col.key],
    [col.header.toLowerCase(), col.key],
  ])
);

const METRIC_KEYS = ['views', 'likes', 'comments', 'shares', 'saves', 'reposts', 'reach'];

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

const toNonNegIntOrNull = value => {
  if (value === null || value === undefined || value === '') return null;
  const num = typeof value === 'number' ? value : Number(String(value).replace(/,/g, '').trim());
  if (!Number.isSafeInteger(num) || num < 0) return null;
  return num;
};

const cleanStr = (value, max = 2000) => {
  if (value === null || value === undefined) return '';
  return String(value).trim().slice(0, max);
};

/** Maps Cineva QC delivery status + posting state to Google Sheet editorial status. */
export function mapQcToEditorialStatus(qcStatus, hasPosting = false) {
  if (hasPosting) return 'Posted';
  switch (qcStatus) {
    case 'approved':
      return 'Disetujui';
    case 'revision_requested':
      return 'Revisi';
    case 'submitted':
      return 'Review Desain';
    case 'not_submitted':
    default:
      return 'Draft';
  }
}

/** Maps Google Sheet editorial status back to Cineva QC status. */
export function mapEditorialToQcStatus(editorialStatus) {
  switch (String(editorialStatus || '').trim()) {
    case 'Posted':
    case 'Siap Posting':
    case 'Disetujui':
      return 'approved';
    case 'Revisi':
      return 'revision_requested';
    case 'Review Desain':
      return 'submitted';
    case 'Ide':
    case 'Draft':
    default:
      return 'not_submitted';
  }
}

function latestInsightByDeliverable(insights = []) {
  const map = new Map();
  for (const snap of insights) {
    const prev = map.get(snap.deliverableId);
    if (!prev || String(snap.capturedAt) >= String(prev.capturedAt)) {
      map.set(snap.deliverableId, snap);
    }
  }
  return map;
}

function accountHandleFor(assignment, platform) {
  const profiles = assignment.socialProfiles ?? [];
  const exact = profiles.find(p => String(p.platform).toLowerCase() === String(platform).toLowerCase());
  return exact?.handle ?? profiles[0]?.handle ?? assignment.creatorName ?? '';
}

/** Converts Cineva campaign + hydrated assignments into Content Planner sheet rows. */
export function campaignToContentPlannerRows(campaign, assignments = [], { editorialMetaByDeliverable = {} } = {}) {
  const rows = [];
  for (const assignment of assignments) {
    const insightMap = latestInsightByDeliverable(assignment.insights ?? []);
    for (const deliverable of assignment.deliverables ?? []) {
      const meta = editorialMetaByDeliverable[deliverable.id] ?? {};
      const insight = insightMap.get(deliverable.id);
      const metrics = insight?.metrics ?? {};
      const lastDraft = deliverable.drafts?.at?.(-1) ?? null;
      const posting = deliverable.posting ?? null;
      rows.push({
        deliverableId: deliverable.id,
        assignmentId: assignment.id,
        publishDate: posting?.postedAt ?? deliverable.deadline ?? '',
        publishTime: cleanStr(meta.publishTime, 10),
        account: cleanStr(accountHandleFor(assignment, deliverable.platform), 255),
        platform: cleanStr(deliverable.platform, 50),
        contentType: cleanStr(meta.contentType, 80),
        format: cleanStr(meta.format, 80),
        title: cleanStr(deliverable.title, 255),
        pic: cleanStr(assignment.creatorName, 255),
        referenceUrl: cleanStr(meta.referenceUrl, 2048),
        contentPillar: cleanStr(meta.contentPillar, 80),
        goal: cleanStr(meta.goal, 80),
        briefLink: cleanStr(meta.briefLink || (isSafeHttpUrl(campaign?.brief) ? campaign.brief : ''), 2048),
        designLink: cleanStr(lastDraft?.url, 2048),
        postLink: cleanStr(posting?.url, 2048),
        hook: cleanStr(meta.hook, 500),
        caption: cleanStr(meta.caption, 4000),
        status: mapQcToEditorialStatus(deliverable.status, Boolean(posting)),
        views: toNonNegIntOrNull(metrics.views),
        likes: toNonNegIntOrNull(metrics.likes),
        comments: toNonNegIntOrNull(metrics.comments),
        shares: toNonNegIntOrNull(metrics.shares),
        saves: toNonNegIntOrNull(metrics.saves),
        reposts: toNonNegIntOrNull(metrics.reposts),
        reach: toNonNegIntOrNull(meta.reach),
      });
    }
  }
  return rows;
}

/** Normalizes a raw row object (camelCase or Indonesian sheet headers) into a ContentPlannerRow. */
export function normalizeContentPlannerRow(rawRow) {
  if (!rawRow || typeof rawRow !== 'object' || Array.isArray(rawRow)) {
    return { ok: false, error: 'Baris harus berupa objek.' };
  }
  const mapped = {};
  for (const [k, v] of Object.entries(rawRow)) {
    const key = HEADER_TO_KEY.get(String(k).trim().toLowerCase());
    if (key) mapped[key] = v;
  }

  const title = cleanStr(mapped.title, 255);
  const platform = cleanStr(mapped.platform, 50);
  const publishDate = cleanStr(mapped.publishDate, 10);
  if (!title) return { ok: false, error: 'Judul Konten wajib diisi.' };
  if (!platform) return { ok: false, error: 'Sosial Media wajib diisi.' };
  if (publishDate && !isIsoDate(publishDate)) return { ok: false, error: `Tanggal Posting tidak valid (${publishDate}).` };

  const row = {
    deliverableId: cleanStr(mapped.deliverableId, 36),
    assignmentId: cleanStr(mapped.assignmentId, 36),
    publishDate,
    publishTime: cleanStr(mapped.publishTime, 10),
    account: cleanStr(mapped.account, 255),
    platform,
    contentType: cleanStr(mapped.contentType, 80),
    format: cleanStr(mapped.format, 80),
    title,
    pic: cleanStr(mapped.pic, 255),
    referenceUrl: cleanStr(mapped.referenceUrl, 2048),
    contentPillar: cleanStr(mapped.contentPillar, 80),
    goal: cleanStr(mapped.goal, 80),
    briefLink: cleanStr(mapped.briefLink, 2048),
    designLink: cleanStr(mapped.designLink, 2048),
    postLink: cleanStr(mapped.postLink, 2048),
    hook: cleanStr(mapped.hook, 500),
    caption: cleanStr(mapped.caption, 4000),
    status: cleanStr(mapped.status, 50) || 'Draft',
    views: toNonNegIntOrNull(mapped.views),
    likes: toNonNegIntOrNull(mapped.likes),
    comments: toNonNegIntOrNull(mapped.comments),
    shares: toNonNegIntOrNull(mapped.shares),
    saves: toNonNegIntOrNull(mapped.saves),
    reposts: toNonNegIntOrNull(mapped.reposts),
    reach: toNonNegIntOrNull(mapped.reach),
  };

  for (const urlField of ['referenceUrl', 'briefLink', 'designLink', 'postLink']) {
    if (row[urlField] && !isSafeHttpUrl(row[urlField])) {
      return { ok: false, error: `URL ${urlField} harus http/https yang valid.` };
    }
  }

  return { ok: true, row };
}

/** Converts ContentPlannerRow[] to a 2D matrix [SHEET_HEADERS, ...rows] for Google Apps Script. */
export function toSheetMatrix(rows = []) {
  return [
    [...SHEET_HEADERS],
    ...rows.map(row => SHEET_COLUMNS.map(col => (row[col.key] === null || row[col.key] === undefined ? '' : row[col.key]))),
  ];
}

/** Converts a 2D sheet matrix [headers, ...dataRows] into normalized ContentPlannerRow[]. */
export function fromSheetMatrix(matrix = []) {
  if (!Array.isArray(matrix) || matrix.length < 2) return { rows: [], errors: [] };
  const headers = matrix[0].map(h => String(h ?? '').trim());
  const rows = [];
  const errors = [];
  for (let i = 1; i < matrix.length; i++) {
    const line = matrix[i];
    if (!Array.isArray(line) || line.every(cell => cell === '' || cell === null || cell === undefined)) continue;
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      if (headers[c]) obj[headers[c]] = line[c];
    }
    const parsed = normalizeContentPlannerRow(obj);
    if (parsed.ok) rows.push(parsed.row);
    else errors.push({ rowIndex: i + 1, error: parsed.error });
  }
  return { rows, errors };
}

/**
 * Builds an idempotent, validation-checked sync plan from incoming sheet rows against existing assignments.
 * Respects Cineva's invariants: posting requires approved deliverable; insight requires live post and capturedAt >= postedAt.
 */
export function buildSheetImportPlan(assignments = [], incomingRows = [], { defaultCapturedAt } = {}) {
  const deliverableIndex = new Map();
  const assignmentIds = new Set();
  const fallbackIndex = new Map();

  for (const assignment of assignments) {
    assignmentIds.add(assignment.id);
    for (const d of assignment.deliverables ?? []) {
      deliverableIndex.set(d.id, { assignment, deliverable: d });
      const key = `${d.title.trim().toLowerCase()}|${d.platform.trim().toLowerCase()}|${d.deadline}`;
      fallbackIndex.set(key, { assignment, deliverable: d });
    }
  }

  const matched = [];
  const unmatched = [];
  const deliverablesToCreate = [];
  const postingsToRecord = [];
  const insightsToRecord = [];
  const editorialUpdates = [];
  const errors = [];

  for (let i = 0; i < incomingRows.length; i++) {
    const parsed = normalizeContentPlannerRow(incomingRows[i]);
    if (!parsed.ok) {
      errors.push({ rowIndex: i + 1, error: parsed.error });
      continue;
    }
    const row = parsed.row;
    const fallbackKey = `${row.title.toLowerCase()}|${row.platform.toLowerCase()}|${row.publishDate}`;
    const found = (row.deliverableId && deliverableIndex.get(row.deliverableId)) || fallbackIndex.get(fallbackKey) || null;

    if (!found) {
      if (row.assignmentId && assignmentIds.has(row.assignmentId) && row.publishDate) {
        deliverablesToCreate.push({
          assignmentId: row.assignmentId,
          title: row.title,
          platform: row.platform,
          postingRequired: true,
          deadline: row.publishDate,
          outputOwner: 'creator',
          editorialMeta: extractEditorialMeta(row),
        });
      } else {
        unmatched.push({ rowIndex: i + 1, title: row.title, reason: 'Deliverable atau Assignment ID tidak ditemukan pada campaign ini.' });
      }
      continue;
    }

    const { deliverable } = found;
    matched.push({ deliverableId: deliverable.id, title: row.title });
    editorialUpdates.push({ deliverableId: deliverable.id, editorialMeta: extractEditorialMeta(row) });

    if (row.postLink && !deliverable.posting) {
      if (deliverable.status === 'approved' && deliverable.postingRequired && row.publishDate) {
        postingsToRecord.push({ deliverableId: deliverable.id, url: row.postLink, postedAt: row.publishDate });
      } else {
        unmatched.push({
          rowIndex: i + 1,
          deliverableId: deliverable.id,
          title: row.title,
          reason: 'Link Post diabaikan karena deliverable belum berstatus approved QC.',
        });
      }
    }

    const hasMetric = METRIC_KEYS.some(k => k !== 'reach' && row[k] !== null);
    const effectivePostDate = deliverable.posting?.postedAt ?? (deliverable.status === 'approved' && row.postLink ? row.publishDate : null);
    if (hasMetric && effectivePostDate) {
      const capturedAt = defaultCapturedAt && defaultCapturedAt >= effectivePostDate ? defaultCapturedAt : effectivePostDate;
      insightsToRecord.push({
        deliverableId: deliverable.id,
        capturedAt,
        metrics: {
          views: row.views,
          likes: row.likes,
          comments: row.comments,
          shares: row.shares,
          saves: row.saves,
          reposts: row.reposts,
        },
      });
    }
  }

  return {
    matched,
    unmatched,
    deliverablesToCreate,
    postingsToRecord,
    insightsToRecord,
    editorialUpdates,
    errors,
    summary: {
      totalRows: incomingRows.length,
      matchedCount: matched.length,
      createCount: deliverablesToCreate.length,
      postingCount: postingsToRecord.length,
      insightCount: insightsToRecord.length,
      unmatchedCount: unmatched.length,
      errorCount: errors.length,
    },
  };
}

function extractEditorialMeta(row) {
  return {
    publishTime: row.publishTime,
    contentType: row.contentType,
    format: row.format,
    contentPillar: row.contentPillar,
    goal: row.goal,
    hook: row.hook,
    caption: row.caption,
    referenceUrl: row.referenceUrl,
    briefLink: row.briefLink,
    reach: row.reach,
  };
}

export const MASTER_OPTIONS = Object.freeze({
  contentTypes: CONTENT_TYPES,
  contentFormats: CONTENT_FORMATS,
  contentPillars: CONTENT_PILLARS,
  contentGoals: CONTENT_GOALS,
  editorialStatuses: EDITORIAL_STATUSES,
  socialPlatforms: SOCIAL_PLATFORMS,
});
