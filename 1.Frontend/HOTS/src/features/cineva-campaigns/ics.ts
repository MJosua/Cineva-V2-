import { addDays, stagePlanCalendar, type StageDate, type StagePlan } from './stages.ts';

/**
 * Pure RFC 5545 (.ics) calendar generator for Cineva KOL tasks and Admin approval windows.
 * Zero React/DOM/DB/network dependencies; works identically for Campaign Operations and KOL Pilot.
 */
export interface CalendarEvent {
  uid: string;
  summary: string;
  description?: string;
  /** Inclusive start date in YYYY-MM-DD (campaign timezone, default Asia/Jakarta). */
  startDate: string;
  /** Inclusive end date in YYYY-MM-DD; defaults to startDate. RFC 5545 DTEND is emitted as exclusive (+1 day). */
  endDate?: string;
  /** Optional display reminder N days before startDate (integer 1..30). */
  alarmBeforeDays?: number;
  categories?: string[];
}

export interface IcsOptions {
  name?: string;
  prodId?: string;
  timezone?: string;
  /** Deterministic UTC stamp YYYYMMDDTHHMMSSZ for tests/reproducibility. */
  dtStamp?: string;
}

export interface CalendarDeliverableInput {
  id: string;
  title: string;
  platform: string;
  deadline: string;
  postingRequired?: boolean;
  outputOwner?: 'creator' | 'brand';
  status?: string;
}

export interface CalendarAssignmentInput {
  id: string;
  campaignId: string;
  campaignTitle: string;
  brand?: string;
  creatorName: string;
  deliverables: CalendarDeliverableInput[];
  stagePlan?: StagePlan | null;
}

export interface AdminCalendarInput {
  campaignId: string;
  campaignTitle: string;
  brand?: string;
  stagePlan?: StagePlan | null;
  assignments: Array<{
    id: string;
    creatorName: string;
    deliverables: CalendarDeliverableInput[];
  }>;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const validDate = (value: string) =>
  DATE_RE.test(value) && Number.isFinite(Date.parse(value + 'T00:00:00Z')) && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
const compactDate = (value: string) => value.replace(/-/g, '');
const cleanUidPart = (value: string) => value.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 80) || 'item';

/** RFC 5545 text escaping for SUMMARY, DESCRIPTION, CATEGORIES. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/** RFC 5545 line folding at 75 octets (UTF-8 safe). */
export function foldIcsLine(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let chunk = '';
  let chunkBytes = 0;
  let limit = 75;
  for (const ch of line) {
    const len = new TextEncoder().encode(ch).length;
    if (chunkBytes + len > limit) {
      out.push(chunk);
      chunk = ' ' + ch;
      chunkBytes = 1 + len;
      limit = 75;
    } else {
      chunk += ch;
      chunkBytes += len;
    }
  }
  if (chunk) out.push(chunk);
  return out.join('\r\n');
}

function defaultStamp(): string {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

/** Builds a valid RFC 5545 VCALENDAR string with CRLF endings. */
export function buildIcsCalendar(events: readonly CalendarEvent[], options: IcsOptions = {}): string {
  const prodId = options.prodId ?? '-//Cineva//KOL Calendar//ID';
  const name = options.name ?? 'Cineva KOL Schedule';
  const timezone = options.timezone ?? 'Asia/Jakarta';
  const stamp = options.dtStamp ?? defaultStamp();

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${escapeIcsText(prodId)}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(name)}`,
    `X-WR-TIMEZONE:${escapeIcsText(timezone)}`,
  ];

  const seenUids = new Set<string>();
  for (const event of events) {
    if (!event.uid.trim() || !event.summary.trim()) throw new Error('Event kalender wajib memiliki uid dan judul.');
    if (!validDate(event.startDate)) throw new Error(`Tanggal mulai event tidak valid: ${event.startDate}`);
    const endInclusive = event.endDate ?? event.startDate;
    if (!validDate(endInclusive) || endInclusive < event.startDate) throw new Error(`Tanggal selesai event tidak valid: ${endInclusive}`);
    if (seenUids.has(event.uid)) continue;
    seenUids.add(event.uid);

    const endExclusive = addDays(endInclusive, 1);
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${event.uid}`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;VALUE=DATE:${compactDate(event.startDate)}`);
    lines.push(`DTEND;VALUE=DATE:${compactDate(endExclusive)}`);
    lines.push(`SUMMARY:${escapeIcsText(event.summary)}`);
    if (event.description?.trim()) lines.push(`DESCRIPTION:${escapeIcsText(event.description.trim())}`);
    if (event.categories?.length) lines.push(`CATEGORIES:${event.categories.map(escapeIcsText).join(',')}`);
    if (event.alarmBeforeDays && Number.isSafeInteger(event.alarmBeforeDays) && event.alarmBeforeDays > 0) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeIcsText(`Pengingat: ${event.summary}`)}`);
      lines.push(`TRIGGER:-P${event.alarmBeforeDays}D`);
      lines.push('END:VALARM');
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

function safeStageCalendar(plan: StagePlan | null | undefined): StageDate[] {
  if (!plan) return [];
  try { return stagePlanCalendar(plan); } catch { return []; }
}

function effectiveStageEnd(stage: StageDate, plan: StagePlan | null | undefined): string {
  const reopens = (plan?.reopens ?? []).filter(item => item.stageKey === stage.key).map(item => item.until);
  return reopens.reduce((latest, day) => (day > latest ? day : latest), stage.end);
}

/**
 * Builds KOL calendar events from one or more assignments (supports multi-day stage ranges and multiple tasks).
 * Brand-owned deliverables (`outputOwner === 'brand'`) are excluded so KOLs only see their own work.
 */
export function buildKolCalendarEvents(assignments: readonly CalendarAssignmentInput[]): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  for (const assignment of assignments) {
    const stages = safeStageCalendar(assignment.stagePlan);
    const draftStage = stages.find(stage => ['drafting', 'konten', 'talent_sampai_beres'].includes(stage.key));
    const postingStage = stages.find(stage => stage.key === 'posting');
    const brandPrefix = assignment.brand ? `[${assignment.brand}] ` : '';

    for (const item of assignment.deliverables) {
      if (item.outputOwner === 'brand') continue;
      if (!validDate(item.deadline)) continue;

      const startDate = draftStage && draftStage.start <= item.deadline ? draftStage.start : item.deadline;
      const endDate = item.deadline;
      const detailLines = [
        `Campaign: ${assignment.campaignTitle}`,
        assignment.brand ? `Brand: ${assignment.brand}` : '',
        `Tugas: ${item.title}`,
        `Platform: ${item.platform}`,
        `Tenggat: ${item.deadline}`,
        item.postingRequired ? 'Wajib posting setelah draft disetujui QC.' : 'Output tanpa kewajiban posting.',
        item.status ? `Status saat ekspor: ${item.status}` : '',
      ].filter(Boolean);

      events.push({
        uid: `cineva-kol-${cleanUidPart(assignment.campaignId)}-${cleanUidPart(assignment.id)}-${cleanUidPart(item.id)}@cineva.local`,
        summary: `${brandPrefix}${item.title} (${item.platform})`,
        description: detailLines.join('\n'),
        startDate,
        endDate: endDate >= startDate ? endDate : startDate,
        alarmBeforeDays: 1,
        categories: ['Cineva', 'KOL Task', item.platform],
      });

      if (item.postingRequired && postingStage) {
        const postEnd = effectiveStageEnd(postingStage, assignment.stagePlan);
        events.push({
          uid: `cineva-kol-post-${cleanUidPart(assignment.campaignId)}-${cleanUidPart(assignment.id)}-${cleanUidPart(item.id)}@cineva.local`,
          summary: `${brandPrefix}Posting: ${item.title} (${item.platform})`,
          description: `Jendela posting untuk ${item.title} pada campaign ${assignment.campaignTitle} (${postingStage.start} s/d ${postEnd}).`,
          startDate: postingStage.start,
          endDate: postEnd,
          alarmBeforeDays: 1,
          categories: ['Cineva', 'KOL Posting', item.platform],
        });
      }
    }
  }
  return events;
}

/**
 * Builds Admin/PIC approval & review calendar events across one or more campaigns.
 * Supports multi-day stage windows and multi-task queues in two modes:
 * - 'aggregated' (default): one event per campaign stage / review window summarizing pending KOL tasks.
 * - 'per_task': one event per KOL deliverable requiring review/approval.
 */
export function buildAdminApprovalEvents(
  campaigns: readonly AdminCalendarInput[],
  options: { mode?: 'aggregated' | 'per_task' } = {},
): CalendarEvent[] {
  const mode = options.mode ?? 'aggregated';
  const events: CalendarEvent[] = [];

  for (const campaign of campaigns) {
    const stages = safeStageCalendar(campaign.stagePlan);
    const brandPrefix = campaign.brand ? `[${campaign.brand}] ` : '';
    const creatorTasks = campaign.assignments.flatMap(assignment =>
      assignment.deliverables
        .filter(item => item.outputOwner !== 'brand' && validDate(item.deadline))
        .map(item => ({ assignmentId: assignment.id, creatorName: assignment.creatorName, item })),
    );

    if (mode === 'aggregated') {
      if (stages.length > 0) {
        for (const stage of stages) {
          const endDate = effectiveStageEnd(stage, campaign.stagePlan);
          const pendingCount = creatorTasks.filter(entry => entry.item.status !== 'approved').length;
          const summarySuffix = creatorTasks.length > 0 ? ` (${pendingCount}/${creatorTasks.length} task aktif)` : '';
          const lines = [
            `Campaign: ${campaign.campaignTitle}`,
            campaign.brand ? `Brand: ${campaign.brand}` : '',
            `Tahap: ${stage.label} (${stage.start} s/d ${endDate})`,
            creatorTasks.length > 0 ? `Total deliverable KOL: ${creatorTasks.length}, belum disetujui: ${pendingCount}` : '',
            ...creatorTasks.slice(0, 15).map(entry => `- ${entry.creatorName}: ${entry.item.title} (tenggat ${entry.item.deadline}${entry.item.status ? `, ${entry.item.status}` : ''})`),
            creatorTasks.length > 15 ? `… dan ${creatorTasks.length - 15} task lainnya.` : '',
          ].filter(Boolean);

          events.push({
            uid: `cineva-admin-stage-${cleanUidPart(campaign.campaignId)}-${cleanUidPart(stage.key)}@cineva.local`,
            summary: `[Cek/Approve] ${brandPrefix}${campaign.campaignTitle} — ${stage.label}${summarySuffix}`,
            description: lines.join('\n'),
            startDate: stage.start,
            endDate,
            alarmBeforeDays: 1,
            categories: ['Cineva', 'Admin Approval', stage.label],
          });
        }
      } else if (creatorTasks.length > 0) {
        const deadlines = creatorTasks.map(entry => entry.item.deadline).sort();
        const startDate = deadlines[0];
        const endDate = deadlines[deadlines.length - 1];
        const pendingCount = creatorTasks.filter(entry => entry.item.status !== 'approved').length;
        const lines = [
          `Campaign: ${campaign.campaignTitle}`,
          campaign.brand ? `Brand: ${campaign.brand}` : '',
          `Rentang tenggat task: ${startDate} s/d ${endDate}`,
          `Total deliverable KOL: ${creatorTasks.length}, belum disetujui: ${pendingCount}`,
          ...creatorTasks.slice(0, 20).map(entry => `- ${entry.creatorName}: ${entry.item.title} (${entry.item.platform}, tenggat ${entry.item.deadline}${entry.item.status ? `, ${entry.item.status}` : ''})`),
          creatorTasks.length > 20 ? `… dan ${creatorTasks.length - 20} task lainnya.` : '',
        ].filter(Boolean);

        events.push({
          uid: `cineva-admin-review-${cleanUidPart(campaign.campaignId)}@cineva.local`,
          summary: `[Cek/Approve] ${brandPrefix}${campaign.campaignTitle} (${pendingCount}/${creatorTasks.length} task)`,
          description: lines.join('\n'),
          startDate,
          endDate,
          alarmBeforeDays: 1,
          categories: ['Cineva', 'Admin Approval'],
        });
      }
    } else {
      const draftStage = stages.find(stage => ['drafting', 'konten', 'talent_sampai_beres'].includes(stage.key));
      for (const entry of creatorTasks) {
        const startDate = draftStage && draftStage.start <= entry.item.deadline ? draftStage.start : entry.item.deadline;
        events.push({
          uid: `cineva-admin-task-${cleanUidPart(campaign.campaignId)}-${cleanUidPart(entry.assignmentId)}-${cleanUidPart(entry.item.id)}@cineva.local`,
          summary: `[Approve] ${entry.creatorName} — ${entry.item.title} (${entry.item.platform})`,
          description: [
            `Campaign: ${campaign.campaignTitle}`,
            campaign.brand ? `Brand: ${campaign.brand}` : '',
            `KOL: ${entry.creatorName}`,
            `Deliverable: ${entry.item.title} (${entry.item.platform})`,
            `Tenggat: ${entry.item.deadline}`,
            entry.item.status ? `Status: ${entry.item.status}` : '',
          ].filter(Boolean).join('\n'),
          startDate,
          endDate: entry.item.deadline,
          alarmBeforeDays: 1,
          categories: ['Cineva', 'Admin Approval', entry.item.platform],
        });
      }
    }
  }

  return events;
}

/** Triggers a browser download for a generated .ics string. Safe no-op in non-DOM environments. */
export function downloadIcsFile(filename: string, content: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const safeName = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
