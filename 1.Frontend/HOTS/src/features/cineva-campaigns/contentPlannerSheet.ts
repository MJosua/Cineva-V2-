import type { QualityStatus } from './execution';
import type { Campaign } from './model';

export const CONTENT_TYPES = ['Edukasi', 'Inspirasi', 'Promosi', 'Hiburan', 'Berita', 'Interaksi'] as const;
export const CONTENT_FORMATS = ['Carousel', 'Story', 'Single Image', 'Video Panjang', 'Teks / Thread', 'Reels / Shorts'] as const;
export const CONTENT_PILLARS = ['Product Knowledge', 'Behind The Scene', 'Tips & Trik', 'Quiz / Giveaway', 'Testimoni'] as const;
export const CONTENT_GOALS = ['Awareness', 'Engagement', 'Leads', 'Traffic', 'Conversion'] as const;
export const EDITORIAL_STATUSES = ['Ide', 'Draft', 'Review Desain', 'Disetujui', 'Revisi', 'Siap Posting', 'Posted'] as const;
export const SOCIAL_PLATFORMS = ['Instagram', 'TikTok', 'Facebook', 'Threads', 'YouTube', 'Twitter / X', 'LinkedIn'] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];
export type ContentFormat = (typeof CONTENT_FORMATS)[number];
export type ContentPillar = (typeof CONTENT_PILLARS)[number];
export type ContentGoal = (typeof CONTENT_GOALS)[number];
export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number];
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export interface EditorialMeta {
  publishTime?: string;
  contentType?: ContentType | (string & {});
  format?: ContentFormat | (string & {});
  contentPillar?: ContentPillar | (string & {});
  goal?: ContentGoal | (string & {});
  hook?: string;
  caption?: string;
  referenceUrl?: string;
  briefLink?: string;
  reach?: number | null;
  batchName?: string;
  copywritingScript?: string;
  shotlist?: string;
  editorNote?: string;
  editorName?: string;
  revisionDeadline?: string;
  eLink?: string;
}

export interface ContentPlannerRow {
  publishDate: string;
  publishTime: string;
  account: string;
  platform: SocialPlatform | (string & {});
  contentType: ContentType | (string & {});
  format: ContentFormat | (string & {});
  title: string;
  pic: string;
  referenceUrl: string;
  contentPillar: ContentPillar | (string & {});
  goal: ContentGoal | (string & {});
  briefLink: string;
  designLink: string;
  postLink: string;
  hook: string;
  caption: string;
  status: EditorialStatus | (string & {});
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  reposts: number | null;
  reach: number | null;
  assignmentId?: string;
  deliverableId?: string;
  batchName?: string;
  copywritingScript?: string;
  shotlist?: string;
  editorNote?: string;
  editorName?: string;
  revisionDeadline?: string;
  eLink?: string;
}

export interface ContentPlannerImportItem {
  assignmentId?: string;
  deliverableId?: string;
  title: string;
  platform: string;
  deadline: string;
  pic: string;
  account: string;
  qcStatus: QualityStatus;
  editorialStatus: EditorialStatus | (string & {});
  designLink: string;
  postLink: string;
  editorialMeta: EditorialMeta;
  metrics: {
    views: number | null;
    likes: number | null;
    comments: number | null;
    shares: number | null;
    saves: number | null;
    reposts: number | null;
    reach: number | null;
  };
}

export type EditorProductionFieldKey =
  | 'batchName'
  | 'copywritingScript'
  | 'shotlist'
  | 'editorNote'
  | 'editorName'
  | 'revisionDeadline'
  | 'eLink';

export type ContentPlannerColumnKey = Exclude<
  keyof ContentPlannerRow,
  'assignmentId' | 'deliverableId' | EditorProductionFieldKey
>;

export const EDITOR_PROGRESS_HEADERS = [
  'Batch',
  'Format',
  'Hook / Cover',
  'Copywriting / Script',
  'Shotlist',
  'Note for Editor',
  'Editor',
  'DL Revision',
  'Status',
  'E-Link',
] as const;

export interface EditorProgressRow {
  assignmentId: string;
  deliverableId: string;
  title: string;
  creatorName: string;
  platform: string;
  batchName: string;
  format: string;
  hookCover: string;
  copywritingScript: string;
  shotlist: string;
  editorNote: string;
  editorName: string;
  revisionDeadline: string;
  status: EditorialStatus | (string & {});
  eLink: string;
}

export const CONTENT_PLANNER_COLUMNS: ReadonlyArray<{ key: ContentPlannerColumnKey; header: string }> = [
  { key: 'publishDate', header: 'Tanggal Posting' },
  { key: 'publishTime', header: 'Jam Posting' },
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
  { key: 'postLink', header: 'Link Posting' },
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
] as const;

const METRIC_KEYS = new Set<ContentPlannerColumnKey>(['views', 'likes', 'comments', 'shares', 'saves', 'reposts', 'reach']);

const HEADER_ALIASES: Record<string, ContentPlannerColumnKey> = (() => {
  const map: Record<string, ContentPlannerColumnKey> = {};
  for (const col of CONTENT_PLANNER_COLUMNS) {
    map[col.header.toLowerCase()] = col.key;
    map[col.key.toLowerCase()] = col.key;
  }
  return map;
})();

export function mapQcToEditorialStatus(status: QualityStatus, hasPosting = false, hasDrafts = false): EditorialStatus {
  if (hasPosting) return 'Posted';
  switch (status) {
    case 'approved':
      return 'Siap Posting';
    case 'revision_requested':
      return 'Revisi';
    case 'submitted':
      return 'Review Desain';
    case 'not_submitted':
    default:
      return hasDrafts ? 'Draft' : 'Ide';
  }
}

export function mapEditorialToQcStatus(status: EditorialStatus | string): QualityStatus {
  const normalized = status.trim().toLowerCase();
  if (normalized === 'posted' || normalized === 'siap posting' || normalized === 'disetujui') return 'approved';
  if (normalized === 'revisi') return 'revision_requested';
  if (normalized === 'review desain') return 'submitted';
  return 'not_submitted';
}

function metricValue(insights: Record<string, number | null> | undefined, key: string): number | null {
  const val = insights?.[key];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

export function toContentPlannerRows(
  campaign: Campaign,
  insightsByDeliverable?: Record<string, Record<string, number | null>>,
): ContentPlannerRow[] {
  const rows: ContentPlannerRow[] = [];

  for (const assignment of campaign.assignments) {
    for (const deliverable of assignment.deliverables) {
      const profile =
        assignment.socialProfiles.find(
          item => item.platform.trim().toLowerCase() === deliverable.platform.trim().toLowerCase(),
        ) ?? assignment.socialProfiles[0];

      const delivery = assignment.execution?.deliverables?.[deliverable.id];
      const latestDraft = delivery?.drafts?.length ? delivery.drafts[delivery.drafts.length - 1] : undefined;
      const designLink = latestDraft?.url ?? '';
      const postLink = delivery?.posting?.url ?? '';
      const publishDate = delivery?.posting?.postedAt ?? deliverable.deadline ?? '';
      const qcStatus: QualityStatus = delivery?.status ?? 'not_submitted';
      const status = mapQcToEditorialStatus(qcStatus, Boolean(postLink), Boolean(delivery?.drafts?.length));

      const insights =
        insightsByDeliverable?.[`${assignment.id}:${deliverable.id}`] ??
        insightsByDeliverable?.[deliverable.id];

      const meta = deliverable.editorialMeta ?? {};
      const batchLabel = campaign.batches.find(b => b.id === assignment.batchId)?.name ?? '';

      rows.push({
        publishDate,
        publishTime: meta.publishTime ?? '',
        account: profile?.handle ?? '',
        platform: deliverable.platform,
        contentType: meta.contentType ?? '',
        format: meta.format ?? '',
        title: deliverable.title,
        pic: assignment.creatorName,
        referenceUrl: meta.referenceUrl ?? '',
        contentPillar: meta.contentPillar ?? '',
        goal: meta.goal ?? '',
        briefLink: meta.briefLink ?? '',
        designLink,
        postLink,
        hook: meta.hook ?? '',
        caption: meta.caption ?? '',
        status,
        views: metricValue(insights, 'views'),
        likes: metricValue(insights, 'likes'),
        comments: metricValue(insights, 'comments'),
        shares: metricValue(insights, 'shares'),
        saves: metricValue(insights, 'saves'),
        reposts: metricValue(insights, 'reposts'),
        reach: metricValue(insights, 'reach') ?? (typeof meta.reach === 'number' && Number.isFinite(meta.reach) ? meta.reach : null),
        assignmentId: assignment.id,
        deliverableId: deliverable.id,
        ...(meta.batchName || batchLabel ? { batchName: meta.batchName ?? batchLabel } : {}),
        ...(meta.copywritingScript ? { copywritingScript: meta.copywritingScript } : {}),
        ...(meta.shotlist ? { shotlist: meta.shotlist } : {}),
        ...(meta.editorNote ? { editorNote: meta.editorNote } : {}),
        ...(meta.editorName ? { editorName: meta.editorName } : {}),
        ...(meta.revisionDeadline ? { revisionDeadline: meta.revisionDeadline } : {}),
        ...(meta.eLink ? { eLink: meta.eLink } : {}),
      });
    }
  }

  return rows;
}

export function fromContentPlannerRows(rows: ContentPlannerRow[]): ContentPlannerImportItem[] {
  return rows.map(row => {
    const editorialMeta: EditorialMeta = {};
    if (row.publishTime) editorialMeta.publishTime = row.publishTime;
    if (row.contentType) editorialMeta.contentType = row.contentType;
    if (row.format) editorialMeta.format = row.format;
    if (row.contentPillar) editorialMeta.contentPillar = row.contentPillar;
    if (row.goal) editorialMeta.goal = row.goal;
    if (row.hook) editorialMeta.hook = row.hook;
    if (row.caption) editorialMeta.caption = row.caption;
    if (row.referenceUrl) editorialMeta.referenceUrl = row.referenceUrl;
    if (row.briefLink) editorialMeta.briefLink = row.briefLink;
    if (row.reach !== null && row.reach !== undefined) editorialMeta.reach = row.reach;
    if (row.batchName) editorialMeta.batchName = row.batchName;
    if (row.copywritingScript) editorialMeta.copywritingScript = row.copywritingScript;
    if (row.shotlist) editorialMeta.shotlist = row.shotlist;
    if (row.editorNote) editorialMeta.editorNote = row.editorNote;
    if (row.editorName) editorialMeta.editorName = row.editorName;
    if (row.revisionDeadline) editorialMeta.revisionDeadline = row.revisionDeadline;
    if (row.eLink) editorialMeta.eLink = row.eLink;

    return {
      ...(row.assignmentId ? { assignmentId: row.assignmentId } : {}),
      ...(row.deliverableId ? { deliverableId: row.deliverableId } : {}),
      title: row.title,
      platform: row.platform,
      deadline: row.publishDate,
      pic: row.pic,
      account: row.account,
      qcStatus: mapEditorialToQcStatus(row.status),
      editorialStatus: row.status,
      designLink: row.designLink,
      postLink: row.postLink,
      editorialMeta,
      metrics: {
        views: row.views ?? null,
        likes: row.likes ?? null,
        comments: row.comments ?? null,
        shares: row.shares ?? null,
        saves: row.saves ?? null,
        reposts: row.reposts ?? null,
        reach: row.reach ?? null,
      },
    };
  });
}

function escapeDelimitedCell(value: string | number | null | undefined, delimiter: string): string {
  const str = value === null || value === undefined ? '' : String(value);
  const needsQuotes =
    str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r');
  if (!needsQuotes) return str;
  return `"${str.replace(/"/g, '""')}"`;
}

function serializeDelimited(rows: ContentPlannerRow[], delimiter: string): string {
  const headerLine = CONTENT_PLANNER_COLUMNS.map(col => escapeDelimitedCell(col.header, delimiter)).join(delimiter);
  const dataLines = rows.map(row =>
    CONTENT_PLANNER_COLUMNS.map(col => escapeDelimitedCell(row[col.key], delimiter)).join(delimiter),
  );
  return [headerLine, ...dataLines].join('\n');
}

export function toContentPlannerCsv(rows: ContentPlannerRow[]): string {
  return serializeDelimited(rows, ',');
}

export function toContentPlannerTsv(rows: ContentPlannerRow[]): string {
  return serializeDelimited(rows, '\t');
}

export function toEditorProgressRows(campaign: Campaign): EditorProgressRow[] {
  const batchMap = new Map(campaign.batches.map(batch => [batch.id, batch.name]));
  const rows: EditorProgressRow[] = [];

  for (const assignment of campaign.assignments) {
    const batchLabel = batchMap.get(assignment.batchId) ?? '';
    for (const deliverable of assignment.deliverables) {
      const delivery = assignment.execution?.deliverables?.[deliverable.id];
      const latestDraft = delivery?.drafts?.length ? delivery.drafts[delivery.drafts.length - 1] : undefined;
      const postLink = delivery?.posting?.url ?? '';
      const qcStatus: QualityStatus = delivery?.status ?? 'not_submitted';
      const status = mapQcToEditorialStatus(qcStatus, Boolean(postLink), Boolean(delivery?.drafts?.length));
      const meta = deliverable.editorialMeta ?? {};

      rows.push({
        assignmentId: assignment.id,
        deliverableId: deliverable.id,
        title: deliverable.title,
        creatorName: assignment.creatorName,
        platform: deliverable.platform,
        batchName: meta.batchName ?? batchLabel,
        format: meta.format ?? deliverable.platform,
        hookCover: meta.hook ?? deliverable.title,
        copywritingScript: meta.copywritingScript ?? meta.caption ?? '',
        shotlist: meta.shotlist ?? '',
        editorNote: meta.editorNote ?? '',
        editorName: meta.editorName ?? '',
        revisionDeadline: meta.revisionDeadline ?? deliverable.deadline ?? '',
        status,
        eLink: meta.eLink ?? latestDraft?.url ?? postLink,
      });
    }
  }

  return rows;
}

export function toEditorProgressTsv(campaign: Campaign): string {
  const rows = toEditorProgressRows(campaign);
  const headerLine = EDITOR_PROGRESS_HEADERS.map(header => escapeDelimitedCell(header, '\t')).join('\t');
  const dataLines = rows.map(row =>
    [
      row.batchName,
      row.format,
      row.hookCover,
      row.copywritingScript,
      row.shotlist,
      row.editorNote,
      row.editorName,
      row.revisionDeadline,
      row.status,
      row.eLink,
    ]
      .map(cell => escapeDelimitedCell(cell, '\t'))
      .join('\t'),
  );
  return [headerLine, ...dataLines].join('\n');
}

function detectDelimiter(text: string): string {
  const firstLineEnd = text.search(/\r?\n/);
  const firstLine = firstLineEnd === -1 ? text : text.slice(0, firstLineEnd);
  const tabs = (firstLine.match(/\t/g) ?? []).length;
  const commas = (firstLine.match(/,/g) ?? []).length;
  return tabs > commas ? '\t' : ',';
}

function parseDelimitedGrid(text: string, delimiter: string): string[][] {
  const grid: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(cell);
      grid.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      grid.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    grid.push(row);
  }

  return grid;
}

function parseMetricCell(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const normalized = trimmed.replace(/,/g, '');
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

function emptyRow(): ContentPlannerRow {
  return {
    publishDate: '',
    publishTime: '',
    account: '',
    platform: '',
    contentType: '',
    format: '',
    title: '',
    pic: '',
    referenceUrl: '',
    contentPillar: '',
    goal: '',
    briefLink: '',
    designLink: '',
    postLink: '',
    hook: '',
    caption: '',
    status: 'Ide',
    views: null,
    likes: null,
    comments: null,
    shares: null,
    saves: null,
    reposts: null,
    reach: null,
  };
}

export function parseContentPlannerCsv(csv: string): ContentPlannerRow[] {
  const clean = csv.replace(/^\uFEFF/, '');
  if (!clean.trim()) return [];

  const delimiter = detectDelimiter(clean);
  const grid = parseDelimitedGrid(clean, delimiter);
  if (grid.length < 2) return [];

  const headers = grid[0].map(h => HEADER_ALIASES[h.trim().toLowerCase()] ?? null);
  const rows: ContentPlannerRow[] = [];

  for (let r = 1; r < grid.length; r += 1) {
    const cells = grid[r];
    if (cells.every(c => !c.trim())) continue;

    const row = emptyRow();
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c];
      if (!key) continue;
      const raw = cells[c] ?? '';
      if (METRIC_KEYS.has(key)) {
        row[key] = parseMetricCell(raw) as never;
      } else {
        const trimmed = raw.trim();
        row[key] = (key === 'status' && !trimmed ? 'Ide' : trimmed) as never;
      }
    }
    rows.push(row);
  }

  return rows;
}
