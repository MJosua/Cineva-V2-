import type { ExtensionProof, StagePlan } from '../cineva-campaigns/stages';

/** Types and pure helpers for the live work flow (draft, review, posting, insight, payout, late requests, stage plan) served by /api/cineva/v1. No React, no network. */
export type QcStatus = 'not_submitted' | 'submitted' | 'revision_requested' | 'approved';
export type LateRequestStatus = 'pending' | 'approved' | 'rejected';
export interface WorkDraft { version: number; url: string; note: string; submittedAt?: string }
export interface WorkReview { draftVersion: number; decision: 'revision_requested' | 'approved'; note: string }
export interface WorkLateRequest {
  id: number; requestedBy: string; reason: string; status: LateRequestStatus;
  decidedBy: string | null; createdAt?: string; decidedAt?: string | null;
}
export interface WorkDeliverable {
  id: string; title: string; platform: string; postingRequired: boolean; outputOwner: 'creator' | 'brand'; deadline: string;
  status: QcStatus; drafts: WorkDraft[]; reviews: WorkReview[]; posting: { url: string; postedAt: string } | null;
  lateRequests?: WorkLateRequest[];
}
export interface WorkInsight { id: string; deliverableId: string; capturedAt: string; metrics: Record<string, number | null> }
export interface WorkPayout { id: string; amount: number; paidAt: string; evidence: string }
export interface WorkAssignment {
  id: string; campaignId: string; creatorName: string; feeAmount: number; paid: number; remaining: number; payoutRequestId: string | null;
  deliverables: WorkDeliverable[]; payouts: WorkPayout[]; insights: WorkInsight[];
  paymentGate: { open: boolean; satisfied: string[]; missing: string[] };
}
export interface WorkStageExtension {
  id?: number; stageKey: string; days: number; reason: string;
  proofKind: 'text' | 'png' | 'jpeg'; proofText: string | null; proofFileName: string | null; proofSizeBytes: number | null;
}
export interface WorkStagePlan {
  templateId: string; startDate: string; holidays: string[]; extensions: WorkStageExtension[];
}
export interface WorkCampaign { id: string; title: string; brand: string; revision?: number }
export interface WorkCampaignDetail extends WorkCampaign {
  revision: number;
  stagePlan: WorkStagePlan | null;
}

export const qcStatusLabel: Record<QcStatus, string> = { not_submitted: 'Belum dikirim', submitted: 'Menunggu review admin', revision_requested: 'Perlu revisi', approved: 'Disetujui' };
export const lateStatusLabel: Record<LateRequestStatus, string> = { pending: 'Menunggu keputusan admin', approved: 'Izin terlambat disetujui', rejected: 'Izin terlambat ditolak' };
export const gateLabel: Record<string, string> = {
  post_live: 'Semua posting wajib sudah tayang', insight_submitted: 'Insight sudah dicatat untuk setiap posting', obligations_complete: 'Semua deliverable Creator sudah disetujui QC',
};
export const METRICS = [['likes', 'Likes'], ['comments', 'Comments'], ['shares', 'Shares'], ['saves', 'Saves'], ['reposts', 'Reposts'], ['views', 'Views'], ['reach', 'Reach']] as const;
export const APPROVALS = [['client', 'Persetujuan client'], ['owner', 'Kesepakatan owner Cineva']] as const;

/** The marketplace application id is the pickup id; the bridge names the Campaign Operations assignment after it. */
export const assignmentIdFor = (applicationId: number | string) => `pickup-${applicationId}`;
export const rupiah = (value: number) => `Rp ${value.toLocaleString('id-ID')}`;
/** Today in WIB (UTC+7), as YYYY-MM-DD, because deadlines are day-based in Indonesia. */
export const todayWIB = (now = Date.now()) => new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);

/** Whole number >= 0 (thousand separators allowed) or null for blank; NaN-safe: anything else is invalid and returns undefined. */
export function parseCount(value: string): number | null | undefined {
  const clean = value.trim().replace(/\./g, '');
  if (!clean) return null;
  return /^\d{1,12}$/.test(clean) ? Number(clean) : undefined;
}
/** ER by views in percent: (likes+comments+shares+saves+reposts) / views. Null when views is missing or zero; missing parts count as zero only for the sum. */
export function engagementRate(metrics: Record<string, number | null>): number | null {
  const views = metrics.views;
  if (!views) return null;
  const sum = ['likes', 'comments', 'shares', 'saves', 'reposts'].reduce((total, key) => total + (metrics[key] ?? 0), 0);
  return (sum / views) * 100;
}
/** Last element without Array.prototype.at (the strict config targets an older lib). */
export const lastOf = <T,>(list: readonly T[]): T | undefined => list[list.length - 1];
export const lastReviewNote = (item: WorkDeliverable) => lastOf(item.reviews)?.decision === 'revision_requested' ? lastOf(item.reviews)?.note ?? '' : '';
export const needsDraft = (item: WorkDeliverable) => item.outputOwner === 'creator' && ['not_submitted', 'revision_requested'].includes(item.status);
export const canPost = (item: WorkDeliverable) => item.outputOwner === 'creator' && item.postingRequired && item.status === 'approved' && !item.posting;
export const isPastDeadline = (item: WorkDeliverable, today = todayWIB()) => today > item.deadline;
export const hasApprovedLateRequest = (item: WorkDeliverable) => (item.lateRequests ?? []).some(req => req.status === 'approved');
export const hasPendingLateRequest = (item: WorkDeliverable) => (item.lateRequests ?? []).some(req => req.status === 'pending');

/** Converts backend WorkStagePlan rows into StagePlan understood by stagePlanCalendar and ics builders. */
export function toStagePlan(plan: WorkStagePlan | null | undefined): StagePlan | null {
  if (!plan) return null;
  return {
    templateId: plan.templateId,
    startDate: plan.startDate,
    holidays: plan.holidays,
    extensions: plan.extensions.map(ext => {
      const proof: ExtensionProof = ext.proofKind === 'text'
        ? { kind: 'text', text: ext.proofText ?? '' }
        : { kind: ext.proofKind, fileName: ext.proofFileName ?? 'bukti', sizeBytes: ext.proofSizeBytes ?? 1 };
      return { stageKey: ext.stageKey, days: ext.days, reason: ext.reason, proof };
    }),
  };
}
