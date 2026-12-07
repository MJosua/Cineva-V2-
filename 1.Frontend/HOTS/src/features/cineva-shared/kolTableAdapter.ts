import type { ReactNode } from 'react';
import { exportRowsToXlsx, type ReusableColumn, type SavedViewPreset, type SavedViewsAdapter } from '@hots/table-engine';
import type { AdminApplicant } from '../cineva-kol/kolPilotModel';
import { applicationStatusLabel, formatCount } from '../cineva-kol/kolPilotModel';
import { gateLabel, lastOf, qcStatusLabel, rupiah, type QcStatus, type WorkAssignment } from '../cineva-kol/kolWorkModel';
import { applicantAnswerEntries, eavColumnsFromEntries, extractEavRowFields } from './eavCellAdapter';

export const CINEVA_REPORT_KEYS = {
  reviewDesk: 'cineva_review_desk',
  adminDesk: 'cineva_admin_desk',
  jmCampaigns: 'cineva_jm_campaigns',
} as const;

/** Persists SavedViewPreset per reportKey in localStorage without touching HOTS backend prefs. */
export function createLocalSavedViewsAdapter(prefix = 'cineva_table_views_'): SavedViewsAdapter {
  return {
    async load(reportKey: string): Promise<SavedViewPreset[] | null> {
      try {
        const raw = localStorage.getItem(`${prefix}${reportKey}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as SavedViewPreset[]) : null;
      } catch {
        return null;
      }
    },
    async save(reportKey: string, views: SavedViewPreset[]): Promise<void> {
      try {
        localStorage.setItem(`${prefix}${reportKey}`, JSON.stringify(views));
      } catch {
        // Ignore storage quota errors in restricted browser contexts.
      }
    },
  };
}

/** Admin-only Excel export wrapper. Never mount on Creator or Brand views. */
export function exportAdminTableToXlsx<T extends Record<string, unknown>>(
  rows: T[],
  columns: ReusableColumn<T>[],
  filename: string,
): void {
  exportRowsToXlsx(rows, columns, filename);
}

export interface ReviewTableRow extends Record<string, unknown> {
  rowKey: string;
  assignmentId: string;
  deliverableId: string;
  creatorName: string;
  deliverableTitle: string;
  platform: string;
  deadline: string;
  status: QcStatus;
  draftUrl: string;
  draftVersion: number;
  postingUrl: string;
  postedAt: string;
  pendingLateRequestId: number | null;
  pendingLateReason: string;
  gateSummary: string;
  feeLabel: string;
  remaining: number;
  payoutPending: boolean;
}

export function flattenAssignmentsForTable(
  rows: readonly WorkAssignment[],
  stageLabel: string | null,
): ReviewTableRow[] {
  const result: ReviewTableRow[] = [];
  for (const row of rows) {
    const gateSummary = row.paymentGate.open
      ? (stageLabel ? `${stageLabel} · Pencairan Terbuka` : 'Pencairan Terbuka')
      : `Kurang: ${row.paymentGate.missing.map((k) => gateLabel[k] ?? k).join(', ')}`;
    const payoutPending = row.payoutRequestId !== null && row.remaining > 0;
    const feeLabel = row.remaining <= 0 ? 'Lunas' : payoutPending ? `Diajukan (${rupiah(row.remaining)})` : rupiah(row.feeAmount);

    for (const item of row.deliverables) {
      if (item.outputOwner !== 'creator') continue;
      const latestDraft = lastOf(item.drafts);
      const pendingLate = (item.lateRequests ?? []).find((req) => req.status === 'pending') ?? null;
      result.push({
        rowKey: item.id,
        assignmentId: row.id,
        deliverableId: item.id,
        creatorName: row.creatorName,
        deliverableTitle: item.title,
        platform: item.platform,
        deadline: item.deadline,
        status: item.status,
        draftUrl: latestDraft?.url ?? '',
        draftVersion: latestDraft?.version ?? 0,
        postingUrl: item.posting?.url ?? '',
        postedAt: item.posting?.postedAt ?? '',
        pendingLateRequestId: pendingLate?.id ?? null,
        pendingLateReason: pendingLate?.reason ?? '',
        gateSummary,
        feeLabel,
        remaining: row.remaining,
        payoutPending,
      });
    }
  }
  return result;
}

export const REVIEW_STATUS_OPTIONS: Array<{ label: string; value: string }> = [
  { value: 'not_submitted', label: qcStatusLabel.not_submitted },
  { value: 'submitted', label: qcStatusLabel.submitted },
  { value: 'revision_requested', label: qcStatusLabel.revision_requested },
  { value: 'approved', label: qcStatusLabel.approved },
];

export function buildReviewTableColumns(options: {
  renderLateAction?: (row: ReviewTableRow) => ReactNode;
}): ReusableColumn<ReviewTableRow>[] {
  return [
    { key: 'creatorName', label: 'KOL', sortable: true, filterable: true, hideable: false },
    { key: 'deliverableTitle', label: 'Deliverable', sortable: true, filterable: true, hideable: true },
    { key: 'platform', label: 'Platform', sortable: true, filterable: true, hideable: true },
    { key: 'deadline', label: 'Tenggat', mode: 'editable', editType: 'date', sortable: true, filterable: true, hideable: true },
    { key: 'status', label: 'Status QC', mode: 'editable', editType: 'select', editOptions: REVIEW_STATUS_OPTIONS, sortable: true, filterable: true, hideable: false },
    { key: 'draftUrl', label: 'Link Draft', mode: 'editable', editType: 'url', sortable: false, filterable: true, hideable: true },
    { key: 'postingUrl', label: 'Link Posting', mode: 'editable', editType: 'url', sortable: false, filterable: true, hideable: true },
    { key: 'postedAt', label: 'Tgl Posting', mode: 'editable', editType: 'date', sortable: true, filterable: true, hideable: true },
    { key: 'gateSummary', label: 'Stage & Gate', sortable: false, filterable: true, hideable: true },
    { key: 'feeLabel', label: 'Pencairan', sortable: true, filterable: true, hideable: true },
    {
      key: 'pendingLateReason',
      label: 'Izin Terlambat',
      sortable: false,
      filterable: true,
      hideable: true,
      formatter: options.renderLateAction,
    },
  ];
}

export interface ApplicantTableRow extends Record<string, unknown> {
  rowKey: string;
  application_id: number;
  name: string;
  status: string;
  statusLabel: string;
  accountSummary: string;
  followersCount: number;
}

export function adaptApplicantsForTable(applicants: readonly AdminApplicant[]): {
  rows: ApplicantTableRow[];
  columns: ReusableColumn<ApplicantTableRow>[];
} {
  const entrySets = applicants.map((a) => applicantAnswerEntries(a.answers));
  const eavCols = eavColumnsFromEntries<ApplicantTableRow>(entrySets);

  const rows: ApplicantTableRow[] = applicants.map((a, idx) => ({
    rowKey: String(a.application_id),
    application_id: a.application_id,
    name: a.name,
    status: a.status,
    statusLabel: applicationStatusLabel(a.status),
    accountSummary: a.account ? `${a.account.platform} ${a.account.username}` : '-',
    followersCount: a.account?.followers ?? 0,
    ...extractEavRowFields(entrySets[idx]),
  }));

  const columns: ReusableColumn<ApplicantTableRow>[] = [
    { key: 'name', label: 'Nama KOL', sortable: true, filterable: true, hideable: false },
    { key: 'accountSummary', label: 'Akun', sortable: true, filterable: true, hideable: true },
    {
      key: 'followersCount',
      label: 'Pengikut',
      sortable: true,
      filterable: false,
      hideable: true,
      formatter: (row) => formatCount(row.followersCount || null),
    },
    { key: 'statusLabel', label: 'Status', sortable: true, filterable: true, hideable: false },
    ...eavCols,
  ];

  return { rows, columns };
}
