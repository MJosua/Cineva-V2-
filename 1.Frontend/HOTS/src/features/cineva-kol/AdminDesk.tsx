import { useCallback, useEffect, useMemo, useState } from 'react';
import { ReusableTableEngine } from '@hots/table-engine';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CinevaOpsPageShell, type CinevaOpsFilterPill, type CinevaOpsKpi } from '../cineva-shared/CinevaOpsPageShell';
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
const NEW_QUESTION: QuestionDraft = { label: '', type: 'text', required: true, options: '' };
const STATUS_TEXT: Record<string, string> = { draft: 'Draft', open: 'Terbit', closed: 'Ditutup', assigned: 'Penuh', in_progress: 'Berjalan', cancelled: 'Dibatalkan' };

/** Job & Pelamar. Buttons are never hidden by role: the server answers 403 with a readable reason. */
export function AdminDesk() {
  const [status, setStatus] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [cachedCounts, setCachedCounts] = useState<Record<string, number> | null>(null);
  const fetchPage = useCallback((cursor: string | null, signal: AbortSignal) => kolPilotApi.adminJobs(status, cursor, signal), [status]);
  const list = useCursorList<AdminJob>(fetchPage);
  // Derived from the list so counts and the brief revision stay current after publish or approval.
  const selected = list.items.find(job => job.job_id === selectedId) ?? null;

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

  const kpis: CinevaOpsKpi[] = [
    { key: '', label: 'Total Job', value: counts[''] ?? list.items.length, active: status === '', onClick: () => { setStatus(''); setSelectedId(null); } },
    { key: 'draft', label: 'Draft', value: counts.draft ?? (status === 'draft' ? list.items.length : '-'), tone: 'warning', active: status === 'draft', onClick: () => { setStatus('draft'); setSelectedId(null); } },
    { key: 'open', label: 'Terbit', value: counts.open ?? (status === 'open' ? list.items.length : '-'), tone: 'accent', active: status === 'open', onClick: () => { setStatus('open'); setSelectedId(null); } },
    { key: 'pending', label: 'Pelamar Menunggu', value: pendingTotal, hint: 'Pada daftar aktif' },
  ];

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
      kpis={kpis}
      filters={filters}
      activeFilter={status}
      onFilterChange={(next) => { setStatus(next); setSelectedId(null); }}
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <ListState state={list.state} error={list.error} onRetry={list.reload} isEmpty={list.items.length === 0} emptyTitle="Belum ada job pada status ini.">
            <ul className="space-y-2">
              {list.items.map(job => (
                <li key={job.job_id}>
                  <button type="button" onClick={() => setSelectedId(job.job_id)} aria-current={selected?.job_id === job.job_id} className="block w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Card className={selected?.job_id === job.job_id ? 'border-primary' : ''}><CardContent className="space-y-1 p-3">
                      <div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold">{job.title}</h3><Badge variant="secondary">{STATUS_TEXT[job.status] ?? job.status}</Badge></div>
                      <p className="text-xs text-muted-foreground">{[job.platform ?? 'Platform belum diatur', deadlineLabel(job.deadline_at), `${job.pending} menunggu`, `${job.filled}/${job.quota ?? '∞'} slot`].join(' · ')}</p>
                    </CardContent></Card>
                  </button>
                </li>
              ))}
            </ul>
            {list.hasMore && <button type="button" onClick={list.loadMore} disabled={list.loadingMore} className="mt-3 min-h-[44px] w-full rounded-md border border-border">{list.loadingMore ? 'Memuat…' : 'Muat lebih banyak'}</button>}
          </ListState>
        </div>
        <div>{selected ? <JobPanel key={selected.job_id} job={selected} onChanged={list.reload} /> : <p className="rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">Pilih job untuk menerbitkan atau melihat pelamar.</p>}</div>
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
  const [form, setForm] = useState<BriefForm>(EMPTY_FORM);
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
                  {full ? <p className="max-w-[9rem] text-right text-xs text-muted-foreground">Kuota penuh. Pelamar ini belum bisa dikonfirmasi.</p> : <button type="button" disabled={busy !== null} onClick={() => void approve(applicant)} className="min-h-[44px] rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60">{busy === applicant.application_id ? 'Memproses…' : 'Konfirmasi slot'}</button>}
                  <button type="button" disabled={busy !== null} onClick={() => { setRejecting(applicant.application_id); setReason(''); setMessage(null); }} className="min-h-[44px] rounded-md border border-border px-4 text-sm font-medium disabled:opacity-60">Tolak</button>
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
        <h3 id="publish-title" className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{job.brief_revision ? `Terbitkan revisi brief ${job.brief_revision + 1}` : 'Terbitkan job'}</h3>
        <div className="space-y-3">
          <FieldBox label="SOW" id="brief-sow" error={errors.sow}><textarea {...field('sow')} rows={3} className={`${input} py-2`} /></FieldBox>
          <fieldset className="space-y-3 rounded-md border border-border p-3" aria-describedby={errors.deliverables ? 'deliverables-error' : undefined}>
            <legend className="px-1 text-sm font-medium">Deliverable</legend>
            <p className="text-xs text-muted-foreground">Tambahkan lebih dari 1 baris untuk SOW multi-postingan atau lintas platform (mis. 1x TikTok + 1x IG Reels). Isi tenggat semua baris agar KOL yang dikonfirmasi otomatis masuk ke Campaign Operations.</p>
            {rows.map((row, index) => (
              <div key={index} className="space-y-2 rounded-md bg-muted/50 p-2">
                <label htmlFor={`deliverable-${index}-title`} className="block text-sm font-medium">Deliverable {index + 1}</label>
                <input id={`deliverable-${index}-title`} value={row.title} onChange={event => setRow(index, { title: event.target.value })} maxLength={200} placeholder="Contoh: 1x Reels TikTok" className={input} />
                <div className="flex flex-wrap items-end gap-2">
                  <div><label htmlFor={`deliverable-${index}-platform`} className="mb-1 block text-sm">Platform</label>
                    <select id={`deliverable-${index}-platform`} value={row.platform ?? ''} onChange={event => setRow(index, { platform: event.target.value })} className="min-h-[44px] rounded-md border border-input bg-background px-2 text-sm">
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
            {rows.length < MAX_DELIVERABLES && <button type="button" onClick={() => setForm(current => ({ ...current, deliverableRows: [...(current.deliverableRows ?? []), { ...NEW_DELIVERABLE }] }))} className="min-h-[44px] rounded-md border border-border px-4 text-sm font-medium">Tambah deliverable</button>}
          </fieldset>
          <FieldBox label="Fee (IDR)" id="brief-fee" error={errors.fee}><input {...field('fee')} inputMode="numeric" placeholder="350000" className={input} /></FieldBox>
          <FieldBox label="Niche (pisahkan koma)" id="brief-niches"><input {...field('niches')} placeholder="Foodies, Lifestyle" className={input} /></FieldBox>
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
                  <select id={`question-${index}-type`} value={question.type} onChange={event => setQuestion(index, { type: event.target.value as FormFieldType })} className="min-h-[44px] rounded-md border border-input bg-background px-2 text-sm">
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
          <button type="button" disabled={busy !== null} onClick={() => void publish()} className="min-h-[44px] w-full rounded-md bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-60 md:w-auto">{busy === 'publish' ? 'Menerbitkan…' : 'Terbitkan'}</button>
        </div>
      </section>
    </div>
  );
}

function FieldBox({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return <div><label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>{children}{error && <p id={`${id}-error`} className="mt-1 text-sm text-destructive">{error}</p>}</div>;
}
