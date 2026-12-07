/**
 * KOL pilot contracts shared by the Creator Space screens. Pure functions only (no axios, no React) so the
 * rules are testable in isolation. The server decides visibility, eligibility and permissions; this module
 * only shapes requests and explains responses.
 */
export interface CatalogCard {
  job_id: number;
  title: string;
  platform: string | null;
  deadline_at: string | null;
  quota: number | null;
  fee_idr: number | null;
  niches: string[];
  brief_revision: number;
}
export interface CatalogPage { items: CatalogCard[]; nextCursor: string | null }
export type FormFieldType = 'text' | 'textarea' | 'select' | 'number';
export interface FormField { key: string; label: string; type: FormFieldType; required: boolean; options?: string[] }
export const DELIVERABLE_PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'Threads', 'Facebook', 'Shopee', 'Brand asset'] as const;
export interface DeliverablePlanItem { title: string; platform?: string; deadline: string; output_owner: 'creator' | 'brand'; posting_required: boolean }
export interface JobBrief { sow: string; deliverables: string[]; deliverable_plan?: DeliverablePlanItem[]; fee_idr: number; terms?: string; niches?: string[]; form?: FormField[]; requirements?: { min_followers?: number } }
export interface AccountSnapshot { platform: string; username: string; followers: number | null }
export interface Eligibility { required: boolean; account: AccountSnapshot | null; min_followers: number | null }
export type BlockedReason = 'ALREADY_APPLIED' | 'DEADLINE_PASSED' | 'REJECTED' | 'ACCOUNT_REQUIRED' | 'BELOW_MIN_FOLLOWERS';
export interface JobDetail {
  job_id: number;
  title: string;
  description: string | null;
  platform: string | null;
  deadline_at: string | null;
  quota: number | null;
  brief_revision: number;
  brief: Partial<JobBrief>;
  eligibility?: Eligibility;
  application: { status: string; reason?: string | null } | null;
  can_apply: boolean;
  blocked_reason: BlockedReason | null;
}
export type ApplicationGroup = 'lamaran' | 'aktif' | 'selesai';
export interface MyApplication { application_id: number; job_id: number; title: string; status: string; applied_at: string; deadline_at: string | null; reason?: string | null }
export interface MyApplicationPage { items: MyApplication[]; nextCursor: string | null }

export interface CatalogFilters { q?: string; platform?: string; niche?: string; limit?: number }
export const CATALOG_DEFAULT_LIMIT = 20;
export const CATALOG_MAX_LIMIT = 50;
const TEXT_LIMIT = 100;
const FILTER_KEYS = ['q', 'platform', 'niche'] as const;

/** Query params for GET /open-jobs. Unknown keys and blank values are dropped; limit is clamped like the server. */
export function catalogParams(filters: CatalogFilters, cursor?: string | null): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  for (const key of FILTER_KEYS) {
    const value = typeof filters[key] === 'string' ? filters[key]!.trim().slice(0, TEXT_LIMIT) : '';
    if (value) params[key] = value;
  }
  if (filters.limit !== undefined && Number.isFinite(filters.limit)) {
    params.limit = Math.min(Math.max(Math.trunc(filters.limit), 1), CATALOG_MAX_LIMIT);
  }
  if (cursor) params.cursor = cursor;
  return params;
}

/** Filters live in the URL so a search can be shared and survives going back from a detail screen. */
export function filtersToSearch(filters: CatalogFilters): string {
  const { limit: _ignored, ...shareable } = filters;
  const params = catalogParams(shareable);
  return new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
}
export function searchToFilters(search: string): CatalogFilters {
  const read = new URLSearchParams(search), filters: CatalogFilters = {};
  for (const key of FILTER_KEYS) {
    const value = read.get(key)?.trim().slice(0, TEXT_LIMIT);
    if (value) filters[key] = value;
  }
  return filters;
}

/** Whole rupiah with dot separators, no Intl dependency: Rp350.000. */
export function formatIdr(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount < 0) return '-';
  return `Rp${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export const blockedReasonText: Record<Exclude<BlockedReason, 'ACCOUNT_REQUIRED' | 'BELOW_MIN_FOLLOWERS'>, string> = {
  ALREADY_APPLIED: 'Lamaran untuk job ini sudah tercatat. Lihat statusnya di Job Saya.',
  DEADLINE_PASSED: 'Deadline lamaran sudah lewat.',
  REJECTED: 'Lamaran Anda untuk job ini tidak dilanjutkan. Satu kreator hanya dapat melamar satu kali per job.',
};
/** Whole number with dot separators: 12000 -> 12.000. */
export function formatCount(value: number | null | undefined): string {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : 'belum tercatat';
}
export function applyBlockText(detail: Pick<JobDetail, 'can_apply' | 'blocked_reason'> & Partial<Pick<JobDetail, 'platform' | 'eligibility'>>): string | null {
  if (detail.can_apply) return null;
  const platform = detail.platform ?? 'sosial media';
  switch (detail.blocked_reason) {
    case 'ACCOUNT_REQUIRED': return `Akun ${platform} Anda belum terverifikasi. Hubungi tim Cineva agar akun Anda dipetakan, lalu coba lagi.`;
    case 'BELOW_MIN_FOLLOWERS': return `Pengikut ${platform} minimal ${formatCount(detail.eligibility?.min_followers)}; akun Anda ${formatCount(detail.eligibility?.account?.followers)}.`;
    case 'ALREADY_APPLIED': case 'DEADLINE_PASSED': case 'REJECTED': return blockedReasonText[detail.blocked_reason];
    default: return 'Lamaran tidak dapat diajukan saat ini.';
  }
}

export type AnswerValues = Record<string, string>;
export type AnswerErrors = Record<string, string>;
/** Mirrors the server's answer rules so mistakes show before the request. The server remains the authority. */
export function validateAnswers(fields: FormField[], values: AnswerValues): AnswerErrors {
  const errors: AnswerErrors = {};
  for (const field of fields) {
    const text = (values[field.key] ?? '').trim(), limit = field.type === 'textarea' ? 1000 : 200;
    if (!text) { if (field.required) errors[field.key] = 'Wajib diisi.'; continue; }
    if (text.length > limit) errors[field.key] = `Maksimal ${limit} karakter.`;
    else if (field.type === 'number' && !/^-?\d+(\.\d+)?$/.test(text)) errors[field.key] = 'Isi dengan angka.';
    else if (field.type === 'select' && !(field.options ?? []).includes(text)) errors[field.key] = 'Pilih salah satu opsi.';
  }
  return errors;
}
/** Only filled answers are sent; blank optional ones are left out. */
export function answersPayload(fields: FormField[], values: AnswerValues): AnswerValues {
  return Object.fromEntries(fields.map(field => [field.key, (values[field.key] ?? '').trim()]).filter(([, value]) => value));
}

export const applicationStatusText: Record<string, string> = {
  requested: 'Menunggu keputusan PIC',
  picked: 'Slot dikonfirmasi',
  released: 'Tidak dilanjutkan',
  cancelled: 'Dibatalkan',
};
export function applicationStatusLabel(status: string): string {
  return applicationStatusText[status] ?? 'Status tidak dikenal';
}

/** An actionable message per HTTP status. 4xx text from the server is shown as is (it is written for users). */
export function apiErrorMessage(status: number | undefined, serverMessage?: string): string {
  if (status === 401) return 'Sesi berakhir. Masuk kembali untuk melanjutkan.';
  if (status === 403) return serverMessage || 'Akun Anda belum memiliki izin untuk aksi ini.';
  if (status === 404) return serverMessage || 'Data tidak ditemukan atau tidak tersedia untuk akun Anda.';
  if (status === 409 || status === 422 || status === 400) return serverMessage || 'Permintaan tidak dapat diproses.';
  if (status !== undefined && status >= 500) return 'Server sedang bermasalah. Coba lagi beberapa saat.';
  return 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.';
}

export interface AdminJob { job_id: number; title: string; status: string; quota: number | null; deadline_at: string | null; platform: string | null; brief_revision: number | null; pending: number; filled: number }
export interface AdminJobPage { items: AdminJob[]; nextCursor: string | null }
export interface AppliedAnswer { key: string; label: string; value: string }
export interface AdminApplicant { application_id: number; user_id: number; name: string; status: string; applied_at: string; account?: AccountSnapshot | null; answers?: AppliedAnswer[] }

export interface QuestionDraft { label: string; type: FormFieldType; required: boolean; options: string }
export interface DeliverableDraft { title: string; platform?: string; deadline: string; brandOwned: boolean }
export const MAX_DELIVERABLES = 20;
export interface BriefForm { sow: string; deliverables: string; fee: string; terms: string; niches: string; questions?: QuestionDraft[]; minFollowers?: string; deliverableRows?: DeliverableDraft[] }
export type BriefErrors = Partial<Record<keyof BriefForm, string>>;
export const MAX_QUESTIONS = 10;
export const FORM_TYPE_LABELS: Record<FormFieldType, string> = { text: 'Teks singkat', textarea: 'Teks panjang', select: 'Pilihan', number: 'Angka' };
/** Stable machine key from a label: "Hari kunjungan" -> hari_kunjungan; duplicates get _2, _3. */
export function questionKey(label: string, used: Set<string>): string {
  let base = label.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 36) || 'pertanyaan';
  if (!/^[a-z]/.test(base)) base = `q_${base}`;
  let key = base, n = 2;
  while (used.has(key)) key = `${base}_${n++}`;
  used.add(key);
  return key;
}
/** Form text to the JSON brief the server stores. Mirrors the server rules so errors show before the request. */
export function briefFromForm(form: BriefForm): { brief: JobBrief | null; errors: BriefErrors } {
  const errors: BriefErrors = {};
  const sow = form.sow.trim();
  // Structured rows (title, deadline, kind) win over the plain textarea. Deadlines are all-or-nothing: with them the job can be
  // confirmed into Campaign Operations, without them it stays a plain list.
  const rows = (form.deliverableRows ?? []).filter(row => row.title.trim() || row.deadline.trim());
  let plan: DeliverablePlanItem[] | null = null;
  if (rows.length) {
    const withDeadline = rows.filter(row => row.deadline.trim()).length;
    if (rows.some(row => !row.title.trim())) errors.deliverables = 'Setiap baris deliverable butuh judul.';
    else if (rows.length > MAX_DELIVERABLES) errors.deliverables = `Maksimal ${MAX_DELIVERABLES} deliverable.`;
    else if (withDeadline > 0 && withDeadline < rows.length) errors.deliverables = 'Isi tenggat untuk semua deliverable atau kosongkan semuanya.';
    else if (withDeadline === rows.length && rows.some(row => !/^\d{4}-\d{2}-\d{2}$/.test(row.deadline.trim()) || Number.isNaN(new Date(`${row.deadline.trim()}T00:00:00Z`).getTime()))) errors.deliverables = 'Tenggat harus tanggal yang valid.';
    else if (withDeadline === rows.length) plan = rows.map(row => {
      const platform = row.platform?.trim();
      return { title: row.title.trim(), ...(platform ? { platform } : {}), deadline: row.deadline.trim(), output_owner: row.brandOwned ? 'brand' : 'creator', posting_required: !row.brandOwned };
    });
  }
  const deliverables = rows.length ? rows.map(row => row.title.trim()) : form.deliverables.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const digits = form.fee.replace(/[.\s]/g, '');
  const fee = /^\d+$/.test(digits) ? Number(digits) : NaN;
  const drafts = (form.questions ?? []).filter(item => item.label.trim() || item.options.trim());
  const used = new Set<string>(), fields: FormField[] = [];
  for (const [index, draft] of drafts.entries()) {
    const label = draft.label.trim();
    if (!label) { errors.questions = `Pertanyaan ${index + 1}: label wajib diisi.`; break; }
    const field: FormField = { key: questionKey(label, used), label, type: draft.type, required: draft.required };
    if (draft.type === 'select') {
      field.options = [...new Set(draft.options.split(',').map(option => option.trim()).filter(Boolean))];
      if (field.options.length < 2) { errors.questions = `Pertanyaan ${index + 1}: pilihan butuh minimal dua opsi, pisahkan dengan koma.`; break; }
    }
    fields.push(field);
  }
  if (!errors.questions && fields.length > MAX_QUESTIONS) errors.questions = `Maksimal ${MAX_QUESTIONS} pertanyaan.`;
  const minText = (form.minFollowers ?? '').replace(/[.\s]/g, '');
  if (minText && !/^\d+$/.test(minText)) errors.minFollowers = 'Minimal pengikut harus angka bulat.';
  if (!sow) errors.sow = 'SOW wajib diisi.';
  if (!deliverables.length && !errors.deliverables) errors.deliverables = 'Isi minimal satu deliverable.';
  if (!Number.isSafeInteger(fee) || fee <= 0) errors.fee = 'Fee wajib angka rupiah bulat lebih dari 0.';
  const niches = [...new Set(form.niches.split(',').map(item => item.trim()).filter(Boolean))];
  if (Object.keys(errors).length) return { brief: null, errors };
  const min = minText ? Number(minText) : 0;
  return { brief: { sow, deliverables, ...(plan ? { deliverable_plan: plan } : {}), fee_idr: fee, terms: form.terms.trim(), niches, ...(fields.length ? { form: fields } : {}), ...(min > 0 ? { requirements: { min_followers: min } } : {}) }, errors };
}

/** "Sisa 3 hari" / "Hari ini" / "Lewat" from an ISO deadline, relative to `now` (injectable for tests). */
export function deadlineLabel(iso: string | null | undefined, now: Date = new Date()): string {
  if (!iso) return 'Tanpa deadline';
  const end = new Date(iso);
  if (Number.isNaN(end.getTime())) return 'Tanpa deadline';
  const days = Math.ceil((end.getTime() - now.getTime()) / 86_400_000);
  if (days < 0) return 'Deadline lewat';
  if (days === 0) return 'Berakhir hari ini';
  return `Sisa ${days} hari`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** 2026-12-10 -> "10 Des 2026"; anything that is not a valid ISO date is returned unchanged. */
export function formatDateId(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const month = Number(match[2]);
  return month >= 1 && month <= 12 ? `${Number(match[3])} ${MONTHS[month - 1]} ${match[1]}` : iso;
}
/** One deliverable line for the KOL: title, optional platform, deadline, and a plain-words note when the brand owns the output. */
export function deliverableLine(item: DeliverablePlanItem): string {
  return `${item.title}${item.platform ? ` · ${item.platform}` : ''} · tenggat ${formatDateId(item.deadline)}${item.output_owner === 'brand' ? ' · output brand, tanpa posting' : ''}`;
}
