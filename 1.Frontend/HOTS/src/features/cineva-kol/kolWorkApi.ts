import axios from 'axios';
import { API_URL } from '@/config/sourceConfig';
import { KolApiError } from './kolPilotApi';
import { apiErrorMessage } from './kolPilotModel';
import type { ExtensionProof } from '../cineva-campaigns/stages';
import type { WorkAssignment, WorkCampaign, WorkCampaignDetail } from './kolWorkModel';

/** Thin transport over the Campaign Operations API (/api/cineva/v1). The server decides who may do what; the UI only presents it. */
const base = `${API_URL}/api/cineva/v1`;
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('hots_tokek')}` });
const enc = (value: string) => encodeURIComponent(value);

async function call<T>(run: () => Promise<{ data: { success: boolean; data: T } }>): Promise<T> {
  try {
    return (await run()).data.data;
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const body = axios.isAxiosError(error) ? error.response?.data : undefined;
    const detail = body?.error ?? body;
    throw new KolApiError(status, apiErrorMessage(status, detail?.message), detail?.code);
  }
}

export const kolWorkApi = {
  getAssignment: (assignmentId: string, signal?: AbortSignal) => call<WorkAssignment>(() => axios.get(`${base}/assignments/${enc(assignmentId)}`, { headers: headers(), signal })),
  listCampaigns: (signal?: AbortSignal) => call<{ items: WorkCampaign[] }>(() => axios.get(`${base}/campaigns`, { headers: headers(), params: { limit: 100 }, signal })),
  getCampaign: (campaignId: string, signal?: AbortSignal) => call<WorkCampaignDetail>(() => axios.get(`${base}/campaigns/${enc(campaignId)}`, { headers: headers(), signal })),
  setStagePlan: (campaignId: string, body: { templateId: string; startDate: string; holidays: string[]; expectedRevision: number }) =>
    call<WorkCampaignDetail>(() => axios.put(`${base}/campaigns/${enc(campaignId)}/stage-plan`, body, { headers: headers() })),
  addExtension: (campaignId: string, body: { stageKey: string; days: number; reason: string; proof: ExtensionProof }) =>
    call<WorkCampaignDetail>(() => axios.post(`${base}/campaigns/${enc(campaignId)}/extensions`, body, { headers: headers() })),
  listAssignments: (campaignId: string, signal?: AbortSignal) => call<{ items: WorkAssignment[] }>(() => axios.get(`${base}/campaigns/${enc(campaignId)}/assignments`, { headers: headers(), signal })),
  submitDraft: (deliverableId: string, body: { url: string; note: string }) => call<unknown>(() => axios.post(`${base}/deliverables/${enc(deliverableId)}/drafts`, body, { headers: headers() })),
  requestLateSubmission: (deliverableId: string, body: { reason: string }) => call<{ id: number; status: string }>(() => axios.post(`${base}/deliverables/${enc(deliverableId)}/late-requests`, body, { headers: headers() })),
  decideLateSubmission: (requestId: number, body: { decision: 'approved' | 'rejected' }) => call<{ id: number; status: string }>(() => axios.post(`${base}/late-requests/${requestId}/decision`, body, { headers: headers() })),
  recordPosting: (deliverableId: string, body: { url: string; postedAt: string }) => call<unknown>(() => axios.post(`${base}/deliverables/${enc(deliverableId)}/posting`, body, { headers: headers() })),
  recordInsight: (deliverableId: string, body: { id: string; capturedAt: string; metrics: Record<string, number | null> }) => call<unknown>(() => axios.post(`${base}/deliverables/${enc(deliverableId)}/insights`, body, { headers: headers() })),
  requestPayout: (assignmentId: string) => call<unknown>(() => axios.post(`${base}/assignments/${enc(assignmentId)}/payout-requests`, {}, { headers: headers() })),
  reviewDraft: (deliverableId: string, body: { decision: 'approved' | 'revision_requested'; draftVersion: number; note: string; approvals?: string[] }) => call<unknown>(() => axios.post(`${base}/deliverables/${enc(deliverableId)}/reviews`, body, { headers: headers() })),
  recordPayout: (assignmentId: string, body: { id: string; amount: number; paidAt: string; evidence: string }) => call<unknown>(() => axios.post(`${base}/assignments/${enc(assignmentId)}/payouts`, body, { headers: headers() })),
};
