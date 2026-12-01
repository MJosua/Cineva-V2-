import axios from 'axios';
import { API_URL } from '@/config/sourceConfig';
import {
  apiErrorMessage, catalogParams,
  type AdminApplicant, type AdminJobPage, type ApplicationGroup, type CatalogFilters, type CatalogPage, type JobBrief, type JobDetail, type MyApplicationPage,
} from './kolPilotModel';

/** Thin transport over the pilot endpoints of hots_jobmarketplace. Business rules stay on the server. */
const base = `${API_URL}/hots_jobmarketplace`;
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('hots_tokek')}` });

export class KolApiError extends Error {
  constructor(readonly status: number | undefined, message: string, readonly code?: string, readonly fieldErrors?: Record<string, string>) { super(message); this.name = 'KolApiError'; }
}

async function request<T>(run: () => Promise<{ data: { success: boolean; data: T } }>): Promise<T> {
  try {
    return (await run()).data.data;
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const data = axios.isAxiosError(error) ? error.response?.data : undefined;
    throw new KolApiError(status, apiErrorMessage(status, data?.message), data?.code, data?.fieldErrors);
  }
}

export const kolPilotApi = {
  searchJobs: (filters: CatalogFilters = {}, cursor?: string | null, signal?: AbortSignal) =>
    request<CatalogPage>(() => axios.get(`${base}/open-jobs`, { headers: headers(), params: catalogParams(filters, cursor), signal })),
  getJob: (jobId: number | string, signal?: AbortSignal) =>
    request<JobDetail>(() => axios.get(`${base}/open-jobs/${encodeURIComponent(String(jobId))}`, { headers: headers(), signal })),
  listMyApplications: (group?: ApplicationGroup, cursor?: string | null, signal?: AbortSignal) =>
    request<MyApplicationPage>(() => axios.get(`${base}/my-applications`, { headers: headers(), params: { ...(group ? { group } : {}), ...(cursor ? { cursor } : {}) }, signal })),
  apply: (jobId: number | string, briefRevision: number, answers: Record<string, string> = {}) =>
    request<{ pickup_id: number; ticket_id: string }>(() => axios.post(`${base}/take-job`, { job_id: jobId, brief_revision: briefRevision, answers }, { headers: headers() })),
  publish: (jobId: number | string, brief: JobBrief) =>
    request<{ job_id: number; ticket_id: string; revision: number }>(() => axios.post(`${base}/publish-job`, { job_id: jobId, brief }, { headers: headers() })),
  adminJobs: (status?: string, cursor?: string | null, signal?: AbortSignal) =>
    request<AdminJobPage>(() => axios.get(`${base}/admin-jobs`, { headers: headers(), params: { ...(status ? { status } : {}), ...(cursor ? { cursor } : {}) }, signal })),
  /** True when the account may use the admin desk. Only decides whether the menu shows; the server still enforces every action. */
  canUseAdminDesk: async (signal?: AbortSignal) => {
    try { await request<AdminJobPage>(() => axios.get(`${base}/admin-jobs`, { headers: headers(), params: { limit: 1 }, signal })); return true; }
    catch { return false; }
  },
  adminApplicants: (jobId: number | string, signal?: AbortSignal) =>
    request<{ items: AdminApplicant[] }>(() => axios.get(`${base}/admin-applicants/${encodeURIComponent(String(jobId))}`, { headers: headers(), signal })),
  reject: (pickupId: number, reason: string) =>
    request<{ ticket_id: string }>(() => axios.post(`${base}/reject-applicant`, { pickup_id: pickupId, reason }, { headers: headers() })),
  approve: (pickupId: number) =>
    request<{ assignment_id: number; ticket_id: string }>(() => axios.post(`${base}/approve-applicant`, { pickup_id: pickupId }, { headers: headers() })),
};
