import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MoreVertical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ApplyForm } from './ApplyForm';
import { KolApiError, kolPilotApi } from './kolPilotApi';
import { applicationStatusLabel, applyBlockText, deadlineLabel, deliverableLine, formatCount, formatIdr, type AnswerErrors, type AnswerValues, type JobDetail } from './kolPilotModel';
import { ScreenTitle } from './KolShell';

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; job: JobDetail };

/** Detail Job: full brief, one primary action, and a spoken reason whenever the action is not available. */
export function JobDetailScreen() {
  const { jobId = '' } = useParams();
  const navigate = useNavigate();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [failure, setFailure] = useState('');
  const [serverErrors, setServerErrors] = useState<AnswerErrors>({});

  const refresh = useCallback(async (signal?: AbortSignal) => {
    try { setLoad({ state: 'ready', job: await kolPilotApi.getJob(jobId, signal) }); }
    catch (cause) { if (!signal?.aborted) setLoad({ state: 'error', message: cause instanceof Error ? cause.message : 'Gagal memuat job.' }); }
  }, [jobId]);
  useEffect(() => { const controller = new AbortController(); setLoad({ state: 'loading' }); void refresh(controller.signal); return () => controller.abort(); }, [refresh]);

  const back = <button type="button" onClick={() => navigate(-1)} className="mb-3 min-h-[44px] text-sm text-primary underline">← Kembali ke daftar</button>;
  if (load.state === 'loading') return <p role="status" className="py-10 text-center text-sm text-muted-foreground">Memuat job…</p>;
  if (load.state === 'error') {
    return <div>{back}<div role="alert" className="rounded-md border border-destructive p-4 text-sm text-destructive">{load.message}
      <div className="mt-3 flex gap-2"><button type="button" onClick={() => void refresh()} className="min-h-[44px] rounded-md border border-border px-4 text-foreground">Coba lagi</button>
      <Link to="/kol/jobs" className="inline-flex min-h-[44px] items-center px-2 text-primary underline">Cari job lain</Link></div></div></div>;
  }

  const job = load.job, blocked = applyBlockText(job);
  const isConfirmed = job.application?.status === 'picked' || job.application?.status === 'confirmed';
  const fields = job.brief.form ?? [];
  const jobUrl = typeof window !== 'undefined' ? window.location.href : `/kol/jobs/${job.job_id}`;
  const copyLink = () => {
    void navigator.clipboard?.writeText(jobUrl).then(() => setNotice('Link job disalin.'));
  };
  const shareJob = () => {
    if (navigator.share) {
      void navigator.share({ title: job.title, url: jobUrl }).catch(() => {});
    } else {
      copyLink();
    }
  };
  const apply = async (answers: AnswerValues) => {
    setSending(true); setFailure(''); setServerErrors({});
    try {
      await kolPilotApi.apply(job.job_id, job.brief_revision, answers);
      setConfirming(false);
      setNotice('Lamaran terkirim. PIC akan memeriksa dan mengonfirmasi slot Anda.');
      await refresh();
    } catch (cause) {
      const error = cause instanceof KolApiError ? cause : null;
      if (error?.fieldErrors) { setServerErrors(error.fieldErrors); setFailure('Periksa jawaban Anda yang ditandai.'); }
      else {
        // The brief changed, the account stopped qualifying, or someone else filled the slot: show the reason and reload the job.
        setConfirming(false);
        setFailure(error?.message ?? 'Lamaran gagal dikirim.');
        await refresh();
      }
    } finally { setSending(false); }
  };

  return (
    <article aria-labelledby="job-title" className="min-w-0 pb-24">
      {back}
      <div className="flex items-start justify-between gap-2">
        <ScreenTitle title={job.title} hint={[job.platform, deadlineLabel(job.deadline_at), job.quota != null ? `${job.quota} slot` : null].filter(Boolean).join(' · ')} />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Menu aksi job"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MoreVertical aria-hidden className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem className="min-h-[44px]" onClick={copyLink}>Salin link</DropdownMenuItem>
            <DropdownMenuItem className="min-h-[44px]" onClick={shareJob}>Bagikan</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p className="mb-3 text-2xl font-semibold text-primary" aria-label={`Fee ${formatIdr(job.brief.fee_idr)}`}>{formatIdr(job.brief.fee_idr)}</p>
      <div className="mb-4 flex flex-wrap gap-2" aria-label="Ringkasan syarat job">
        {job.platform && <Badge variant="secondary">{job.platform}</Badge>}
        <Badge variant="outline">{deadlineLabel(job.deadline_at)} (WIB)</Badge>
        {job.quota != null && <Badge variant="outline">{job.quota} slot</Badge>}
        {job.eligibility?.min_followers != null && <Badge variant="outline">Min. {formatCount(job.eligibility.min_followers)} pengikut</Badge>}
        {job.eligibility?.required && (
          <Badge variant={job.eligibility.account ? 'default' : 'destructive'}>
            {job.eligibility.account ? `Akun @${job.eligibility.account.username}` : 'Akun belum terverifikasi'}
          </Badge>
        )}
        {job.eligibility?.required && !job.eligibility.account && (
          <span
            className="text-xs text-muted-foreground"
            title="Akun media sosial Anda perlu diverifikasi oleh tim Cineva sebelum dapat melamar job ini."
          >
            Hubungkan &amp; verifikasi akun media sosial Anda di menu Job Saya atau hubungi PIC Cineva untuk verifikasi.
          </span>
        )}
      </div>
      {job.brief.niches && job.brief.niches.length > 0 && <div className="mb-4 flex flex-wrap gap-1">{job.brief.niches.map(n => <Badge key={n} variant="secondary">{n}</Badge>)}</div>}
      {job.description && <Section title="Deskripsi"><p className="whitespace-pre-line">{job.description}</p></Section>}
      <Section title="Lingkup kerja (SOW)"><p className="whitespace-pre-line">{job.brief.sow ?? '-'}</p></Section>
      <Section title="Deliverable"><ul className="list-disc space-y-1 pl-5">{job.brief.deliverable_plan?.length ? job.brief.deliverable_plan.map(item => <li key={item.title}>{deliverableLine(item)}</li>) : (job.brief.deliverables ?? []).map(item => <li key={item}>{item}</li>)}</ul></Section>
      {job.brief.terms && <Section title="Syarat"><p className="whitespace-pre-line">{job.brief.terms}</p></Section>}
      {job.application && <div role="status" className="mb-3 rounded-md border border-border bg-muted p-3 text-sm">
        <p>Status lamaran Anda: <strong>{applicationStatusLabel(job.application.status)}</strong>.{!isConfirmed && <> <Link to="/kol/mine" className="text-primary underline">Lihat di Job Saya</Link></>}</p>
        {job.application.reason && <p className="mt-2">Alasan dari PIC: {job.application.reason}</p>}
      </div>}
      {notice && <p role="status" className="mb-3 rounded-md border border-primary p-3 text-sm">{notice}</p>}
      {failure && <p role="alert" className="mb-3 rounded-md border border-destructive p-3 text-sm text-destructive">{failure}</p>}

      {/* The form sits in the page flow (a long form in a fixed bar would cover a phone screen); only the CTA is sticky. */}
      {!blocked && confirming && (
        <div className="mb-4 rounded-lg border border-border p-4">
          <ApplyForm title={job.title} fee={formatIdr(job.brief.fee_idr)} account={job.eligibility?.account ?? null} fields={fields} sending={sending}
            serverErrors={serverErrors} onSubmit={answers => void apply(answers)} onCancel={() => { setConfirming(false); setServerErrors({}); }} />
        </div>
      )}
      {!confirming && (
        <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-10 border-t border-border bg-background p-3 md:static md:border-0 md:p-0">
          <div className="mx-auto max-w-5xl">
            {isConfirmed ? (
              <Link to="/kol/mine" className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-primary px-4 font-semibold text-primary-foreground md:w-auto">
                Mulai Kerja / Upload Konten
              </Link>
            ) : blocked ? <p className="text-sm text-muted-foreground">{blocked}</p>
              : (
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => {
                    setFailure('');
                    setNotice('');
                    if (fields.length === 0) {
                      void apply({});
                    } else {
                      setConfirming(true);
                    }
                  }}
                  className="min-h-[44px] w-full rounded-md bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-50 md:w-auto"
                >
                  {sending ? 'Mengirim lamaran…' : 'Ajukan lamaran'}
                </button>
              )}
          </div>
        </div>
      )}
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mb-4"><h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2><div className="text-sm leading-relaxed">{children}</div></section>;
}
