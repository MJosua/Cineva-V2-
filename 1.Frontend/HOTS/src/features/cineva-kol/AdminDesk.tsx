import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { kolPilotApi } from './kolPilotApi';
import { FORM_TYPE_LABELS, MAX_DELIVERABLES, MAX_QUESTIONS, applicationStatusLabel, briefFromForm, deadlineLabel, formatCount, type AdminApplicant, type AdminJob, type BriefErrors, type BriefForm, type DeliverableDraft, type FormFieldType, type QuestionDraft } from './kolPilotModel';
import { ListState, ScreenTitle } from './KolShell';
import { useCursorList } from './useCursorList';

const STATUSES = [{ key: '', label: 'Semua' }, { key: 'draft', label: 'Draft' }, { key: 'open', label: 'Terbit' }, { key: 'closed', label: 'Ditutup' }];
const NEW_DELIVERABLE: DeliverableDraft = { title: '', deadline: '', brandOwned: false };
const EMPTY_FORM: BriefForm = { sow: '', deliverables: '', fee: '', terms: '', niches: '', questions: [], minFollowers: '', deliverableRows: [{ ...NEW_DELIVERABLE }] };
type TextKey = 'sow' | 'fee' | 'terms' | 'niches' | 'minFollowers';
const NEW_QUESTION: QuestionDraft = { label: '', type: 'text', required: true, options: '' };
const STATUS_TEXT: Record<string, string> = { draft: 'Draft', open: 'Terbit', closed: 'Ditutup', assigned: 'Penuh', in_progress: 'Berjalan', cancelled: 'Dibatalkan' };

/** Job & Pelamar. Buttons are never hidden by role: the server answers 403 with a readable reason. */
export function AdminDesk() {
  const [status, setStatus] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const fetchPage = useCallback((cursor: string | null, signal: AbortSignal) => kolPilotApi.adminJobs(status, cursor, signal), [status]);
  const list = useCursorList<AdminJob>(fetchPage);
  // Derived from the list so counts and the brief revision stay current after publish or approval.
  const selected = list.items.find(job => job.job_id === selectedId) ?? null;

  return (
    <section>
      <ScreenTitle title="Job & Pelamar" hint="Terbitkan job, periksa pelamar, dan konfirmasi slot." />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter status">
        {STATUSES.map(item => <button key={item.key} type="button" aria-pressed={status === item.key} onClick={() => { setStatus(item.key); setSelectedId(null); }}
          className={`min-h-[44px] rounded-full border px-4 text-sm font-medium ${status === item.key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}>{item.label}</button>)}
      </div>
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
    </section>
  );
}

function JobPanel({ job, onChanged }: { job: AdminJob; onChanged: () => void }) {
  const [applicants, setApplicants] = useState<AdminApplicant[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState<number | 'publish' | null>(null);
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [reason, setReason] = useState('');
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
  const input = 'min-h-[44px] w-full rounded-md border border-input bg-background px-3 text-base';

  return (
    <div className="space-y-5 rounded-lg border border-border p-4" aria-label={`Panel ${job.title}`}>
      <h2 className="text-lg font-semibold">{job.title}</h2>
      {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={`rounded-md border p-3 text-sm ${message.kind === 'error' ? 'border-destructive text-destructive' : 'border-primary'}`}>{message.text}</p>}

      <section aria-labelledby="applicants-title">
        <h3 id="applicants-title" className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Pelamar</h3>
        {loadError ? <p role="alert" className="text-sm text-destructive">{loadError} <button type="button" onClick={() => void loadApplicants()} className="underline">Coba lagi</button></p>
          : applicants === null ? <p role="status" className="text-sm text-muted-foreground">Memuat pelamar…</p>
          : applicants.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada pelamar.</p>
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
            <p className="text-xs text-muted-foreground">Isi tenggat semua baris agar KOL yang dikonfirmasi otomatis masuk ke Campaign Operations. Tenggat ini terpisah dari tenggat lamaran job.</p>
            {rows.map((row, index) => (
              <div key={index} className="space-y-2 rounded-md bg-muted/50 p-2">
                <label htmlFor={`deliverable-${index}-title`} className="block text-sm font-medium">Deliverable {index + 1}</label>
                <input id={`deliverable-${index}-title`} value={row.title} onChange={event => setRow(index, { title: event.target.value })} maxLength={200} placeholder="Contoh: 1x Reels TikTok" className={input} />
                <div className="flex flex-wrap items-end gap-2">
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
