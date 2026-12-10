import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ReusableTableEngine } from '@hots/table-engine';
import { MoreVertical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CinevaOpsPageShell, type CinevaOpsFilterPill } from '../cineva-shared/CinevaOpsPageShell';
import {
  CINEVA_REPORT_KEYS, adaptApplicantsForTable, createLocalSavedViewsAdapter, exportAdminTableToXlsx,
  type ApplicantTableRow,
} from '../cineva-shared/kolTableAdapter';
import { kolPilotApi } from './kolPilotApi';
import { DELIVERABLE_PLATFORMS, FORM_TYPE_LABELS, MAX_DELIVERABLES, MAX_QUESTIONS, applicationStatusLabel, briefFromForm, deadlineLabel, formatCount, type AdminApplicant, type AdminJob, type BriefErrors, type BriefForm, type DeliverableDraft, type FormFieldType, type QuestionDraft } from './kolPilotModel';
import { ListState } from './KolShell';
import { useCursorList } from './useCursorList';

const STATUSES = [{ key: '', label: 'Semua' }, { key: 'draft', label: 'Draft' }, { key: 'open', label: 'Terbit' }, { key: 'closed', label: 'Ditutup' }];
const savedViewsAdapter = createLocalSavedViewsAdapter();
const NEW_DELIVERABLE: DeliverableDraft = { title: '', platform: '', deadline: '', brandOwned: false };
const EMPTY_FORM: BriefForm = { sow: '', deliverables: '', fee: '', terms: '', niches: '', questions: [], minFollowers: '', deliverableRows: [{ ...NEW_DELIVERABLE }] };
type TextKey = 'sow' | 'fee' | 'terms' | 'niches' | 'minFollowers';
/** Same literal as OPS_REFRESH_EVENT in CinevaOpsSidebar: tells the sidebar counters to refetch after a change. */
const OPS_REFRESH_EVENT = 'cineva:ops-refresh';
const NEW_QUESTION: QuestionDraft = { label: '', type: 'text', required: true, options: '' };
const STATUS_TEXT: Record<string, string> = { draft: 'Draft', open: 'Terbit', closed: 'Ditutup', assigned: 'Penuh', in_progress: 'Berjalan', cancelled: 'Dibatalkan' };

/** Job & Pelamar. Buttons are never hidden by role: the server answers 403 with a readable reason. */
export function AdminDesk() {
  // Selected job, status filter and the "new" shortcut live in the URL so refreshes, Back and deep links (Ringkasan Hari Ini, sidebar) land on the same job.
  const [searchParams, setSearchParams] = useSearchParams();
  const isNew = searchParams.get('new') === '1';
  const rawStatus = searchParams.get('status');
  const status = STATUSES.some(item => item.key === rawStatus) && rawStatus !== null ? rawStatus : (isNew ? 'draft' : '');
  const rawJobId = Number(searchParams.get('jobId'));
  const selectedId = Number.isInteger(rawJobId) && rawJobId > 0 ? rawJobId : null;
  const updateParams = useCallback((patch: Record<string, string | null>) => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      for (const [key, value] of Object.entries(patch)) { if (value === null || value === '') next.delete(key); else next.set(key, value); }
      return next;
    }, { replace: true });
  }, [setSearchParams]);
  const setStatus = (value: string) => updateParams({ status: value || null, jobId: null, new: null });
  const setSelectedId = (id: number | null) => updateParams({ jobId: id === null ? null : String(id), new: null });
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPending, setOnlyPending] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const [cachedCounts, setCachedCounts] = useState<Record<string, number> | null>(null);
  const fetchPage = useCallback((cursor: string | null, signal: AbortSignal) => kolPilotApi.adminJobs(status, cursor, signal), [status]);
  const list = useCursorList<AdminJob>(fetchPage);
  // Derived from the list so counts and the brief revision stay current after publish or approval.
  const selected = list.items.find(job => job.job_id === selectedId) ?? null;
  const selectedJobId = selected?.job_id ?? null;

  // Deep link to a job that sits on a later page: keep loading until it appears or the list ends.
  useEffect(() => {
    if (selectedId !== null && !selected && list.state === 'ready' && list.hasMore && !list.loadingMore) list.loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loadMore is recreated every render; the guards above prevent loops.
  }, [selectedId, selected, list.state, list.hasMore, list.loadingMore]);

  // `?new=1` (sidebar "Terbitkan Job"): jump straight to the first draft job so its publish form is open.
  useEffect(() => {
    if (!isNew || list.state !== 'ready' || status !== 'draft') return;
    const draft = list.items.find(job => job.status === 'draft');
    if (draft) updateParams({ status: 'draft', jobId: String(draft.job_id), new: null });
  }, [isNew, list.state, list.items, status, updateParams]);

  // Phone layout stacks list above panel: bring the opened job into view instead of leaving it below the fold.
  useEffect(() => {
    if (selectedJobId !== null && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches) {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedJobId]);

  useEffect(() => {
    if (status === '' && list.state === 'ready') {
      const next: Record<string, number> = { '': list.items.length, draft: 0, open: 0, closed: 0 };
      for (const job of list.items) {
        if (job.status in next) next[job.status] += 1;
      }
      setCachedCounts(next);
    }
  }, [status, list.state, list.items]);

  const counts = useMemo(() => {
    if (cachedCounts) return cachedCounts;
    const base: Record<string, number> = {};
    if (list.state === 'ready') base[status] = list.items.length;
    return base;
  }, [cachedCounts, status, list.state, list.items.length]);

  const pendingTotal = useMemo(() => list.items.reduce((sum, job) => sum + job.pending, 0), [list.items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return list.items.filter(job => {
      if (onlyPending && job.pending <= 0) return false;
      if (q && !job.title.toLowerCase().includes(q) && !(job.platform ?? '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [list.items, onlyPending, searchQuery]);

  // One strip instead of KPI tiles + pills that duplicated each other: status pills carry the counts, the pending toggle carries the applicant total.
  const filters: CinevaOpsFilterPill[] = STATUSES.map(item => ({
    key: item.key,
    label: item.label,
    count: counts[item.key],
  }));

  return (
    <CinevaOpsPageShell
      wrapTheme={false}
      breadcrumbs={[{ label: 'Operations Desk', to: '/ops/today' }, { label: 'Job & Pelamar' }]}
      title="Job & Pelamar"
      hint="Terbitkan job, periksa pelamar, dan konfirmasi slot."
      filters={filters}
      activeFilter={status}
      onFilterChange={(next) => setStatus(next)}
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Cari job atau platform…"
              aria-label="Cari job atau platform"
              className="min-h-[44px] w-full rounded-md border border-input bg-background px-3 text-base sm:text-sm"
            />
            <button
              type="button"
              onClick={() => setOnlyPending(prev => !prev)}
              aria-pressed={onlyPending}
              className={`min-h-[44px] shrink-0 rounded-md border px-3 text-xs font-medium transition-colors ${
                onlyPending
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-muted'
              }`}
            >
              Perlu Konfirmasi ({pendingTotal})
            </button>
          </div>
          <ListState state={list.state} error={list.error} onRetry={list.reload} isEmpty={filteredItems.length === 0} emptyTitle={list.items.length === 0 ? 'Belum ada job pada status ini.' : 'Tidak ada job yang cocok dengan filter.'}>
            <ul className="space-y-2">
              {filteredItems.map(job => (
                <li key={job.job_id}>
                  <button type="button" onClick={() => setSelectedId(job.job_id)} aria-current={selected?.job_id === job.job_id} className="block min-h-[44px] w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Card className={selected?.job_id === job.job_id ? 'border-primary' : ''}><CardContent className="space-y-1 p-3">
                      <div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold">{job.title}</h3><div className="flex shrink-0 flex-wrap justify-end gap-1">{job.pending > 0 && <Badge>{job.pending} menunggu</Badge>}<Badge variant="secondary">{STATUS_TEXT[job.status] ?? job.status}</Badge></div></div>
                      <p className="text-xs text-muted-foreground">{[job.platform ?? 'Platform belum diatur', deadlineLabel(job.deadline_at), `${job.pending} menunggu`, `${job.filled}/${job.quota ?? '∞'} slot`].join(' · ')}</p>
                    </CardContent></Card>
                  </button>
                </li>
              ))}
            </ul>
            {list.hasMore && <button type="button" onClick={list.loadMore} disabled={list.loadingMore} className="mt-3 min-h-[44px] w-full rounded-md border border-border">{list.loadingMore ? 'Memuat…' : 'Muat lebih banyak'}</button>}
          </ListState>
        </div>
        <div ref={panelRef} className="scroll-mt-4">
          {selected ? <JobPanel key={selected.job_id} job={selected} onChanged={() => { list.reload(); window.dispatchEvent(new Event(OPS_REFRESH_EVENT)); }} />
            : selectedId !== null && list.state === 'ready' && !list.hasMore ? (
              <div role="status" className="space-y-2 rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">
                <p>Job #{selectedId} tidak ada pada daftar status ini.</p>
                <button type="button" onClick={() => setStatus('')} className="min-h-[44px] rounded-md border border-border px-4 font-medium text-foreground">Tampilkan semua job</button>
              </div>
            )
              : <p className="rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">{isNew && list.state === 'ready' && list.items.length === 0 ? 'Tidak ada job draft untuk diterbitkan.' : 'Pilih job untuk menerbitkan atau melihat pelamar.'}</p>}
        </div>
      </div>
    </CinevaOpsPageShell>
  );
}

function JobPanel({ job, onChanged }: { job: AdminJob; onChanged: () => void }) {
  const [applicants, setApplicants] = useState<AdminApplicant[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState<number | 'publish' | 'bulk' | null>(null);
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  const [applicantView, setApplicantView] = useState<'cards' | 'table'>('cards');
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);
  const [bulkRejectOpen, setBulkRejectOpen] = useState(false);
  const [bulkReason, setBulkReason] = useState('');
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({});
  const [publishStep, setPublishStep] = useState<1 | 2 | 3>(1);
  const defaultDeadline = job.deadline_at ? String(job.deadline_at).slice(0, 10) : '';
  const [form, setForm] = useState<BriefForm>(() => ({
    ...EMPTY_FORM,
    deliverableRows: [{ ...NEW_DELIVERABLE, platform: job.platform ?? '', deadline: defaultDeadline }],
  }));
  const [errors, setErrors] = useState<BriefErrors>({});

  const loadApplicants = useCallback(async () => {
    try { setApplicants((await kolPilotApi.adminApplicants(job.job_id)).items); setLoadError(''); }
    catch (cause) { setLoadError(cause instanceof Error ? cause.message : 'Gagal memuat pelamar.'); }
  }, [job.job_id]);
  useEffect(() => { void loadApplicants(); }, [loadApplicants]);

  const publish = async () => {
    const { brief, errors: found } = briefFromForm(form);
    setErrors(found);
    if (!brief) { setMessage({ kind: 'error', text: 'Lengkapi brief sebelum menerbitkan.' }); return; }
    setBusy('publish'); setMessage(null);
    try {
      const result = await kolPilotApi.publish(job.job_id, brief);
      setMessage({ kind: 'ok', text: `Job terbit (revisi brief ${result.revision}).` });
      setForm(EMPTY_FORM); setErrors({});
      onChanged();
    } catch (cause) { setMessage({ kind: 'error', text: cause instanceof Error ? cause.message : 'Gagal menerbitkan.' }); }
    finally { setBusy(null); }
  };
  const approve = async (applicant: AdminApplicant) => {
    setBusy(applicant.application_id); setMessage(null);
    try {
      await kolPilotApi.approve(applicant.application_id);
      setMessage({ kind: 'ok', text: `Slot ${applicant.name} dikonfirmasi.` });
      onChanged();
    } catch (cause) { setMessage({ kind: 'error', text: cause instanceof Error ? cause.message : 'Gagal mengonfirmasi.' }); }
    finally { setBusy(null); await loadApplicants(); }
  };
  const reject = async (applicant: AdminApplicant) => {
    if (!reason.trim()) { setMessage({ kind: 'error', text: 'Tulis alasan penolakan agar KOL tahu langkah selanjutnya.' }); return; }
    setBusy(applicant.application_id); setMessage(null);
    try {
      await kolPilotApi.reject(applicant.application_id, reason.trim());
      setMessage({ kind: 'ok', text: `Lamaran ${applicant.name} ditolak. Alasan terkirim ke KOL.` });
      setRejecting(null); setReason('');
      onChanged();
    } catch (cause) { setMessage({ kind: 'error', text: cause instanceof Error ? cause.message : 'Gagal menolak.' }); }
    finally { setBusy(null); await loadApplicants(); }
  };
  const questions = form.questions ?? [];
  const rows = form.deliverableRows ?? [];
  const setRow = (index: number, patch: Partial<DeliverableDraft>) => setForm(current => ({ ...current, deliverableRows: (current.deliverableRows ?? []).map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  const setQuestion = (index: number, patch: Partial<QuestionDraft>) => setForm(current => ({ ...current, questions: (current.questions ?? []).map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  const field = (key: TextKey) => ({ id: `brief-${key}`, value: form[key] ?? '', 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `brief-${key}-error` : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(current => ({ ...current, [key]: event.target.value })) });
  const full = job.quota != null && job.filled >= job.quota;
  const remainingSlots = job.quota != null ? Math.max(0, job.quota - job.filled) : null;
  const { rows: tableRows, columns: tableCols } = useMemo(() => adaptApplicantsForTable(applicants ?? []), [applicants]);
  useEffect(() => {
    setVisibleCols(prev => Object.fromEntries(tableCols.map(c => [String(c.key), prev[String(c.key)] ?? true])));
  }, [tableCols]);
  useEffect(() => { setSelectedKeys([]); setBulkRejectOpen(false); }, [job.job_id, applicants]);

  const selectedRequested = useMemo(() => {
    const keySet = new Set(selectedKeys.map(String));
    return (applicants ?? []).filter(a => keySet.has(String(a.application_id)) && a.status === 'requested');
  }, [applicants, selectedKeys]);

  const overQuota = remainingSlots !== null && selectedRequested.length > remainingSlots;

  const bulkApprove = async () => {
    if (selectedRequested.length === 0 || overQuota) return;
    setBusy('bulk'); setMessage(null);
    let okCount = 0;
    const failures: string[] = [];
    for (const applicant of selectedRequested) {
      try { await kolPilotApi.approve(applicant.application_id); okCount += 1; }
      catch (cause) { failures.push(`${applicant.name}: ${cause instanceof Error ? cause.message : 'gagal'}`); }
    }
    setBusy(null); setSelectedKeys([]); onChanged(); await loadApplicants();
    setMessage(failures.length > 0
      ? { kind: 'error', text: `${okCount} dikonfirmasi, ${failures.length} gagal (${failures[0]}).` }
      : { kind: 'ok', text: `${okCount} pelamar dikonfirmasi.` });
  };

  const bulkReject = async () => {
    if (!bulkReason.trim()) { setMessage({ kind: 'error', text: 'Tulis alasan penolakan agar KOL tahu langkah selanjutnya.' }); return; }
    if (selectedRequested.length === 0) return;
    setBusy('bulk'); setMessage(null);
    let okCount = 0;
    const failures: string[] = [];
    for (const applicant of selectedRequested) {
      try { await kolPilotApi.reject(applicant.application_id, bulkReason.trim()); okCount += 1; }
      catch (cause) { failures.push(`${applicant.name}: ${cause instanceof Error ? cause.message : 'gagal'}`); }
    }
    setBusy(null); setSelectedKeys([]); setBulkRejectOpen(false); setBulkReason(''); onChanged(); await loadApplicants();
    setMessage(failures.length > 0
      ? { kind: 'error', text: `${okCount} ditolak, ${failures.length} gagal (${failures[0]}).` }
      : { kind: 'ok', text: `${okCount} lamaran ditolak.` });
  };
  const input = 'min-h-[44px] w-full rounded-md border border-input bg-background px-3 text-base';

  return (
    <div className="space-y-5 rounded-lg border border-border p-4" aria-label={`Panel ${job.title}`}>
      <h2 className="text-lg font-semibold">{job.title}</h2>
      {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={`rounded-md border p-3 text-sm ${message.kind === 'error' ? 'border-destructive text-destructive' : 'border-primary'}`}>{message.text}</p>}

      <section aria-labelledby="applicants-title">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 id="applicants-title" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Pelamar</h3>
          {applicants && applicants.length > 0 && (
            <div className="hidden md:flex items-center gap-1 rounded-md border border-border p-0.5">
              <button type="button" onClick={() => setApplicantView('cards')} className={`rounded px-2.5 py-1 text-xs font-medium ${applicantView === 'cards' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>Kartu</button>
              <button type="button" onClick={() => setApplicantView('table')} className={`rounded px-2.5 py-1 text-xs font-medium ${applicantView === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>Tabel</button>
            </div>
          )}
        </div>
        {loadError ? <p role="alert" className="text-sm text-destructive">{loadError} <button type="button" onClick={() => void loadApplicants()} className="underline">Coba lagi</button></p>
          : applicants === null ? <p role="status" className="text-sm text-muted-foreground">Memuat pelamar…</p>
          : applicants.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada pelamar.</p>
          : applicantView === 'table' ? (
            <div className="space-y-3">
              {overQuota && (
                <p role="alert" className="rounded-md border border-destructive p-2 text-xs text-destructive">
                  Pilihan melebihi sisa kuota ({remainingSlots} slot tersisa). Kurangi pilihan sebelum konfirmasi.
                </p>
              )}
              {bulkRejectOpen && (
                <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3">
                  <label htmlFor="bulk-reject-reason" className="block text-xs font-medium">Alasan penolakan massal ({selectedRequested.length} pelamar)</label>
                  <textarea id="bulk-reject-reason" value={bulkReason} onChange={e => setBulkReason(e.target.value)} rows={2} maxLength={1000} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                  <div className="flex gap-2">
                    <button type="button" disabled={busy !== null} onClick={() => void bulkReject()} className="min-h-[36px] rounded-md bg-destructive px-3 text-xs font-semibold text-destructive-foreground">Kirim penolakan massal</button>
                    <button type="button" disabled={busy !== null} onClick={() => setBulkRejectOpen(false)} className="min-h-[36px] rounded-md border border-border px-3 text-xs">Batal</button>
                  </div>
                </div>
              )}
              <ReusableTableEngine<ApplicantTableRow>
                title={`Pelamar — ${job.title}`}
                reportKey={CINEVA_REPORT_KEYS.adminDesk}
                savedViewsAdapter={savedViewsAdapter}
                rows={tableRows}
                columns={tableCols}
                visibleColumns={visibleCols}
                onVisibleColumnsChange={setVisibleCols}
                getRowKey={(row) => row.rowKey}
                selectable
                selectedRowKeys={selectedKeys}
                onSelectionChange={(keys) => setSelectedKeys(keys)}
                enableExport
                onExportExcel={(data, cols) => exportAdminTableToXlsx(data, cols, `pelamar-job-${job.job_id}.xlsx`)}
                headerActions={selectedRequested.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busy !== null || overQuota}
                      onClick={() => void bulkApprove()}
                      className="min-h-[36px] rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                    >
                      Konfirmasi ({selectedRequested.length})
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => setBulkRejectOpen(true)}
                      className="min-h-[36px] rounded-md border border-destructive px-3 text-xs font-medium text-destructive disabled:opacity-50"
                    >
                      Tolak ({selectedRequested.length})
                    </button>
                  </div>
                ) : undefined}
              />
            </div>
          )
          : <ul className="divide-y divide-border">{applicants.map(applicant => (
            <li key={applicant.application_id} className="flex flex-wrap items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-medium">{applicant.name}</p>
                <p className="text-xs text-muted-foreground">{applicationStatusLabel(applicant.status)}{applicant.account && <> · {applicant.account.platform} {applicant.account.username} · {formatCount(applicant.account.followers)} pengikut</>}</p>
                {applicant.answers && applicant.answers.length > 0 && (
                  <dl className="mt-1 space-y-0.5 text-xs">{applicant.answers.map(answer => <div key={answer.key} className="flex gap-1"><dt className="text-muted-foreground">{answer.label}:</dt><dd>{answer.value}</dd></div>)}</dl>
                )}
              </div>
              {applicant.status === 'requested' && rejecting !== applicant.application_id && (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {full ? (
                    <p className="max-w-[9rem] text-right text-xs text-muted-foreground">Kuota penuh. Pelamar ini belum bisa dikonfirmasi.</p>
                  ) : (
                    <Button type="button" disabled={busy !== null} onClick={() => void approve(applicant)} className="min-h-[44px] px-4 text-sm font-semibold">
                      {busy === applicant.application_id ? 'Memproses…' : 'Konfirmasi slot'}
                    </Button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={busy !== null}
                        aria-label={`Aksi lainnya untuk ${applicant.name}`}
                        className="min-h-[44px] min-w-[44px]"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => { setRejecting(applicant.application_id); setReason(''); setMessage(null); }}
                      >
                        Tolak lamaran
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>)}
              {rejecting === applicant.application_id && (
                <div className="w-full space-y-2 pt-2" role="group" aria-label={`Tolak ${applicant.name}`}>
                  <label htmlFor="reject-reason" className="block text-sm font-medium">Alasan penolakan (dibaca KOL)</label>
                  <textarea id="reject-reason" value={reason} onChange={event => setReason(event.target.value)} rows={2} maxLength={1000} autoFocus className="w-full rounded-md border border-input bg-background px-3 py-2 text-base" />
                  <div className="flex gap-2">
                    <button type="button" disabled={busy !== null} onClick={() => void reject(applicant)} className="min-h-[44px] rounded-md bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-60">{busy === applicant.application_id ? 'Memproses…' : 'Kirim penolakan'}</button>
                    <button type="button" disabled={busy !== null} onClick={() => setRejecting(null)} className="min-h-[44px] rounded-md border border-border px-4 text-sm">Batal</button>
                  </div>
                </div>)}
            </li>))}</ul>}
      </section>

      <section aria-labelledby="publish-title">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 id="publish-title" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {job.brief_revision ? `Terbitkan revisi brief ${job.brief_revision + 1}` : 'Terbitkan job'}
          </h3>
          <div className="flex items-center gap-1" role="tablist" aria-label="Langkah pembuatan brief">
            {([
              { step: 1 as const, label: '1. Inti' },
              { step: 2 as const, label: '2. Deliverable' },
              { step: 3 as const, label: '3. Opsional' },
            ]).map(item => (
              <button
                key={item.step}
                type="button"
                role="tab"
                aria-selected={publishStep === item.step}
                onClick={() => setPublishStep(item.step)}
                className={`min-h-[36px] rounded-md px-2.5 text-xs font-medium transition-colors ${
                  publishStep === item.step
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {publishStep === 1 && (
            <>
              <FieldBox label="SOW" id="brief-sow" error={errors.sow}><textarea {...field('sow')} rows={3} className={`${input} py-2`} /></FieldBox>
              <FieldBox label="Fee (IDR)" id="brief-fee" error={errors.fee}><input {...field('fee')} inputMode="numeric" placeholder="350000" className={input} /></FieldBox>
              <FieldBox label="Niche (pisahkan koma)" id="brief-niches"><input {...field('niches')} placeholder="Foodies, Lifestyle" className={input} /></FieldBox>
              <div className="flex justify-end pt-1">
                <Button type="button" onClick={() => setPublishStep(2)} className="min-h-[44px] w-full md:w-auto">
                  Lanjut: Deliverable
                </Button>
              </div>
            </>
          )}

          {publishStep === 2 && (
            <>
              <fieldset className="space-y-3 rounded-md border border-border p-3" aria-describedby={errors.deliverables ? 'deliverables-error' : undefined}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <legend className="px-1 text-sm font-medium">Deliverable</legend>
                  <button
                    type="button"
                    onClick={() => setForm(current => ({
                      ...current,
                      deliverableRows: [
                        { title: '1x TikTok Video', platform: 'TikTok', deadline: defaultDeadline, brandOwned: false },
                        { title: '1x IG Reels', platform: 'Instagram', deadline: defaultDeadline, brandOwned: false },
                      ],
                    }))}
                    className="min-h-[36px] rounded-md border border-border px-2.5 text-xs font-medium hover:bg-muted"
                  >
                    Preset: 1x TikTok + 1x IG Reels
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">Platform &amp; tenggat otomatis mengikuti job jika tersedia. Isi tenggat semua baris agar KOL yang dikonfirmasi otomatis masuk ke Campaign Operations.</p>
                {rows.map((row, index) => (
                  <div key={index} className="space-y-2 rounded-md bg-muted/50 p-2">
                    <label htmlFor={`deliverable-${index}-title`} className="block text-sm font-medium">Deliverable {index + 1}</label>
                    <input id={`deliverable-${index}-title`} value={row.title} onChange={event => setRow(index, { title: event.target.value })} maxLength={200} placeholder="Contoh: 1x Reels TikTok" className={input} />
                    <div className="flex flex-wrap items-end gap-2">
                      <div><label htmlFor={`deliverable-${index}-platform`} className="mb-1 block text-sm">Platform</label>
                        <select id={`deliverable-${index}-platform`} value={row.platform ?? ''} onChange={event => setRow(index, { platform: event.target.value })} className="min-h-[44px] rounded-md border border-input bg-background px-2 text-base sm:text-sm">
                          <option value="">Ikuti platform job</option>
                          {DELIVERABLE_PLATFORMS.map(platform => <option key={platform} value={platform}>{platform}</option>)}
                        </select></div>
                      <div><label htmlFor={`deliverable-${index}-deadline`} className="mb-1 block text-sm">Tenggat</label>
                        <input id={`deliverable-${index}-deadline`} type="date" value={row.deadline} onChange={event => setRow(index, { deadline: event.target.value })} className="min-h-[44px] rounded-md border border-input bg-background px-2 text-base" /></div>
                      <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={row.brandOwned} onChange={event => setRow(index, { brandOwned: event.target.checked })} className="h-5 w-5" />Output milik brand (tanpa posting)</label>
                      {rows.length > 1 && <button type="button" onClick={() => setForm(current => ({ ...current, deliverableRows: (current.deliverableRows ?? []).filter((_, i) => i !== index) }))} className="ml-auto min-h-[44px] rounded-md border border-border px-3 text-sm">Hapus</button>}
                    </div>
                  </div>
                ))}
                {errors.deliverables && <p id="deliverables-error" className="text-sm text-destructive">{errors.deliverables}</p>}
                {rows.length < MAX_DELIVERABLES && <button type="button" onClick={() => setForm(current => ({ ...current, deliverableRows: [...(current.deliverableRows ?? []), { ...NEW_DELIVERABLE, platform: job.platform ?? '', deadline: defaultDeadline }] }))} className="min-h-[44px] rounded-md border border-border px-4 text-sm font-medium">Tambah deliverable</button>}
              </fieldset>
              <div className="flex flex-wrap justify-between gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setPublishStep(1)} className="min-h-[44px]">
                  Kembali
                </Button>
                <Button type="button" onClick={() => setPublishStep(3)} className="min-h-[44px]">
                  Lanjut: Opsional
                </Button>
              </div>
            </>
          )}

          {publishStep === 3 && (
            <>
              <FieldBox label="Syarat (opsional)" id="brief-terms"><textarea {...field('terms')} rows={2} className={`${input} py-2`} /></FieldBox>
              <FieldBox label="Minimal pengikut (opsional)" id="brief-minFollowers" error={errors.minFollowers}><input {...field('minFollowers')} inputMode="numeric" placeholder="Contoh: 5000" className={input} /></FieldBox>
              <fieldset className="space-y-3 rounded-md border border-border p-3" aria-describedby={errors.questions ? 'questions-error' : undefined}>
                <legend className="px-1 text-sm font-medium">Pertanyaan untuk pelamar (opsional)</legend>
                {questions.map((question, index) => (
                  <div key={index} className="space-y-2 rounded-md bg-muted/50 p-2">
                    <label htmlFor={`question-${index}-label`} className="block text-sm font-medium">Pertanyaan {index + 1}</label>
                    <input id={`question-${index}-label`} value={question.label} onChange={event => setQuestion(index, { label: event.target.value })} maxLength={100} placeholder="Contoh: Hari kunjungan" className={input} />
                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor={`question-${index}-type`} className="sr-only">Tipe pertanyaan {index + 1}</label>
                      <select id={`question-${index}-type`} value={question.type} onChange={event => setQuestion(index, { type: event.target.value as FormFieldType })} className="min-h-[44px] rounded-md border border-input bg-background px-2 text-base sm:text-sm">
                        {(Object.keys(FORM_TYPE_LABELS) as FormFieldType[]).map(type => <option key={type} value={type}>{FORM_TYPE_LABELS[type]}</option>)}
                      </select>
                      <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={question.required} onChange={event => setQuestion(index, { required: event.target.checked })} className="h-5 w-5" />Wajib diisi</label>
                      <button type="button" onClick={() => setForm(current => ({ ...current, questions: (current.questions ?? []).filter((_, i) => i !== index) }))} className="ml-auto min-h-[44px] rounded-md border border-border px-3 text-sm">Hapus</button>
                    </div>
                    {question.type === 'select' && (
                      <div><label htmlFor={`question-${index}-options`} className="mb-1 block text-sm">Pilihan (pisahkan koma)</label>
                        <input id={`question-${index}-options`} value={question.options} onChange={event => setQuestion(index, { options: event.target.value })} placeholder="Sabtu, Minggu" className={input} /></div>
                    )}
                  </div>
                ))}
                {errors.questions && <p id="questions-error" className="text-sm text-destructive">{errors.questions}</p>}
                {questions.length < MAX_QUESTIONS && <button type="button" onClick={() => setForm(current => ({ ...current, questions: [...(current.questions ?? []), { ...NEW_QUESTION }] }))} className="min-h-[44px] rounded-md border border-border px-4 text-sm font-medium">Tambah pertanyaan</button>}
              </fieldset>
              <div className="flex flex-wrap justify-between gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setPublishStep(2)} className="min-h-[44px]">
                  Kembali
                </Button>
                <Button type="button" disabled={busy !== null} onClick={() => void publish()} className="min-h-[44px] w-full font-semibold md:w-auto">
                  {busy === 'publish' ? 'Menerbitkan…' : 'Terbitkan'}
                </Button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function FieldBox({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return <div><label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>{children}{error && <p id={`${id}-error`} className="mt-1 text-sm text-destructive">{error}</p>}</div>;
}
