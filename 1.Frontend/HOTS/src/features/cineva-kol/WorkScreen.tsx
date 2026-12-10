import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MoreVertical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { buildIcsCalendar, buildKolCalendarEvents, downloadIcsFile } from '../cineva-campaigns/ics';
import {
  calculateLatePenalty, MAX_LATE_PENALTY_PERCENT, MIN_LATE_PENALTY_PERCENT,
} from '../cineva-campaigns/latePenalty';
import { stagePlanCalendar, stageWindowState, type StageDate } from '../cineva-campaigns/stages';
import { kolWorkApi } from './kolWorkApi';
import {
  assignmentIdFor, canPost, engagementRate, gateLabel, hasApprovedLateRequest, hasPendingLateRequest,
  isPastDeadline, lastOf, lastReviewNote, lateStatusLabel, METRICS, needsDraft, parseCount,
  qcStatusLabel, rupiah, todayWIB, toStagePlan, type WorkAssignment, type WorkCampaignDetail, type WorkDeliverable,
} from './kolWorkModel';
import { ScreenTitle } from './KolShell';

const input = 'min-h-[44px] w-full rounded-md border border-input bg-background px-3 text-base';
const primary = 'min-h-[44px] rounded-md bg-primary px-4 font-medium text-primary-foreground disabled:opacity-50';
const outline = 'min-h-[44px] rounded-md border border-border px-4 font-medium disabled:opacity-50';
const windowLabel = { timeline: 'Terbuka', reopen: 'Dibuka ulang PIC', not_started: 'Belum dibuka', closed: 'Tertutup' } as const;

type CampaignBriefExtras = WorkCampaignDetail & {
  brief?: string;
  objective?: string;
  audience?: string;
  messaging?: string;
};

/** Job Saya > one confirmed slot: gate strip, collapsible brief, active stage WIB banner, progressive deliverable stepper, payout, and .ics export. */
export function WorkScreen() {
  const { applicationId = '' } = useParams();
  const assignmentId = assignmentIdFor(applicationId);
  const [data, setData] = useState<WorkAssignment | null>(null);
  const [campaign, setCampaign] = useState<CampaignBriefExtras | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const assignment = await kolWorkApi.getAssignment(assignmentId, signal);
      setData(assignment);
      setError('');
      try { setCampaign(await kolWorkApi.getCampaign(assignment.campaignId, signal) as CampaignBriefExtras); }
      catch { if (!signal?.aborted) setCampaign(null); }
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : 'Gagal memuat pekerjaan.');
    }
  }, [assignmentId]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  /** Runs one action, shows the server's own words on failure, and reloads either way so the screen never shows stale state. */
  const act = async (run: () => Promise<unknown>, done: string) => {
    setBusy(true); setMessage(null);
    try { await run(); setMessage({ kind: 'ok', text: done }); }
    catch (cause) { setMessage({ kind: 'error', text: cause instanceof Error ? cause.message : 'Aksi gagal.' }); }
    finally { setBusy(false); await load(); }
  };

  const stagePlan = toStagePlan(campaign?.stagePlan);
  const exportCalendar = () => {
    if (!data) return;
    const events = buildKolCalendarEvents([{
      id: data.id,
      campaignId: data.campaignId,
      campaignTitle: campaign?.title ?? data.campaignId,
      brand: campaign?.brand,
      creatorName: data.creatorName,
      deliverables: data.deliverables,
      stagePlan,
    }]);
    if (!events.length) {
      setMessage({ kind: 'error', text: 'Belum ada deliverable KOL untuk diekspor ke kalender.' });
      return;
    }
    const ics = buildIcsCalendar(events, { name: `Cineva KOL — ${campaign?.title ?? data.campaignId}` });
    downloadIcsFile(`cineva-kol-${data.id}.ics`, ics);
    setMessage({ kind: 'ok', text: 'File kalender (.ics) diunduh. Impor ke Google Calendar untuk pengingat jadwal.' });
  };

  return (
    <section className="min-w-0">
      <Link to="/kol/mine?group=aktif" className="mb-2 inline-flex min-h-[44px] items-center text-sm text-muted-foreground underline">← Job Saya</Link>
      <div className="flex items-start justify-between gap-2">
        <ScreenTitle title="Pekerjaan saya" hint="Kirim link draft, tunggu review admin, lalu posting dan ajukan pencairan." />
        {data && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Menu aksi pekerjaan"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MoreVertical aria-hidden className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="min-h-[44px]" onClick={() => setBriefOpen(v => !v)}>
                {briefOpen ? 'Tutup Brief Lengkap' : 'Lihat Brief Lengkap'}
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-[44px]" onClick={exportCalendar}>
                Simpan ke Kalender (.ics)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-destructive">{error} <button type="button" className="underline" onClick={() => void load()}>Coba lagi</button></p>}
      {!data && !error && <p role="status" className="text-sm text-muted-foreground">Memuat pekerjaan…</p>}
      {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={`mb-3 rounded-md border p-3 text-sm ${message.kind === 'error' ? 'border-destructive text-destructive' : 'border-primary'}`}>{message.text}</p>}
      {data && (
        <div className="space-y-4">
          <GateSummaryStrip data={data} stagePlan={stagePlan} />
          <BriefSummaryAccordion data={data} campaign={campaign} open={briefOpen} onToggle={() => setBriefOpen(v => !v)} />
          {stagePlan && <LiveStageCard stagePlan={stagePlan} deliverables={data.deliverables} />}
          {data.deliverables.map(item => <DeliverableCard key={item.id} item={item} assignment={data} busy={busy} act={act} />)}
          <PayoutCard data={data} busy={busy} act={act} />
        </div>
      )}
    </section>
  );
}

function GateSummaryStrip({ data, stagePlan }: { data: WorkAssignment; stagePlan: ReturnType<typeof toStagePlan> }) {
  const today = todayWIB();
  const stageStatus = useMemo(() => {
    if (!stagePlan) return { label: 'Jadwal tahap belum diatur', open: true };
    try {
      const calendar = stagePlanCalendar(stagePlan);
      const openStages = calendar.filter(stage => stageWindowState(calendar, stage.key, today).open);
      if (openStages.length > 0) return { label: `Tahap terbuka: ${openStages.map(s => s.label).join(', ')}`, open: true };
      const upcoming = calendar.find(stage => {
        const st = stageWindowState(calendar, stage.key, today);
        return !st.open && st.why === 'not_started';
      });
      if (upcoming) return { label: `Belum dibuka (mulai ${upcoming.start})`, open: false };
      return { label: 'Semua tahap tertutup', open: false };
    } catch {
      return { label: 'Jadwal tahap belum tersedia', open: true };
    }
  }, [stagePlan, today]);

  const pastDueCount = data.deliverables.filter(d => needsDraft(d) && isPastDeadline(d, today) && !hasApprovedLateRequest(d)).length;
  const payoutDone = data.remaining <= 0;
  const payoutText = payoutDone
    ? 'Lunas'
    : data.payoutRequestId
      ? 'Menunggu konfirmasi Finance'
      : data.paymentGate.open
        ? 'Syarat terpenuhi · Siap diajukan'
        : `Kurang ${data.paymentGate.missing.length} syarat`;

  return (
    <div className="grid gap-2 sm:grid-cols-2" aria-label="Ringkasan gate pekerjaan">
      <div className="rounded-md border border-border bg-card p-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Gate Tahap (WIB)</span>
          <Badge variant={pastDueCount > 0 ? 'destructive' : stageStatus.open ? 'default' : 'secondary'}>
            {pastDueCount > 0 ? `${pastDueCount} lewat tenggat` : stageStatus.open ? 'Terbuka' : 'Tertutup'}
          </Badge>
        </div>
        <p className="mt-1 font-medium">{stageStatus.label}</p>
      </div>
      <div className="rounded-md border border-border bg-card p-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Gate Pencairan</span>
          <Badge variant={payoutDone || data.paymentGate.open ? 'default' : 'secondary'}>
            {payoutDone ? 'Lunas' : data.paymentGate.open ? 'Terbuka' : 'Terkunci'}
          </Badge>
        </div>
        <p className="mt-1 font-medium">{payoutText}</p>
      </div>
    </div>
  );
}

function BriefSummaryAccordion({ data, campaign, open, onToggle }: { data: WorkAssignment; campaign: CampaignBriefExtras | null; open: boolean; onToggle: () => void }) {
  const platforms = [...new Set(data.deliverables.map(item => item.platform).filter(Boolean))];
  return (
    <Card aria-label="Ringkasan Brief dan SOW">
      <CardContent className="p-0">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold"
        >
          <span className="min-w-0 truncate">
            Ringkasan Brief &amp; SOW
            {campaign?.title ? ` · ${campaign.title}` : ''}
            {campaign?.brand ? ` (${campaign.brand})` : ''}
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <Badge variant="outline" className="hidden sm:inline-flex">
              {data.deliverables.length} deliverable{platforms.length ? ` · ${platforms.join(', ')}` : ''}
            </Badge>
            <span className="text-xs font-normal text-primary">{open ? 'Tutup' : 'Lihat'}</span>
          </span>
        </button>
        {open && (
          <div className="space-y-3 border-t border-border px-4 py-3 text-sm">
            {campaign?.brief && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Brief</p>
                <p className="mt-1 whitespace-pre-line">{campaign.brief}</p>
              </div>
            )}
            {(campaign?.objective || campaign?.audience || campaign?.messaging) && (
              <dl className="grid gap-2 sm:grid-cols-3">
                {campaign.objective && <div><dt className="text-xs text-muted-foreground">Objective</dt><dd>{campaign.objective}</dd></div>}
                {campaign.audience && <div><dt className="text-xs text-muted-foreground">Audience</dt><dd>{campaign.audience}</dd></div>}
                {campaign.messaging && <div><dt className="text-xs text-muted-foreground">Key messaging</dt><dd>{campaign.messaging}</dd></div>}
              </dl>
            )}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Daftar deliverable</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {data.deliverables.map(item => (
                  <li key={item.id}>
                    {item.title} · {item.platform} · Tenggat {item.deadline}
                    {item.outputOwner === 'brand' ? ' (disiapkan brand)' : item.postingRequired ? ' (wajib posting)' : ''}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function LiveStageCard({ stagePlan, deliverables }: { stagePlan: NonNullable<ReturnType<typeof toStagePlan>>; deliverables: WorkDeliverable[] }) {
  const [showAll, setShowAll] = useState(false);
  let calendar: ReturnType<typeof stagePlanCalendar> = [];
  try { calendar = stagePlanCalendar(stagePlan); } catch { return null; }
  const today = todayWIB();
  const states = calendar.map(item => ({ item, state: stageWindowState(calendar, item.key, today) }));
  const activeEntry: { item: StageDate; state: ReturnType<typeof stageWindowState> } | undefined =
    states.find(entry => entry.state.open)
    ?? states.find(entry => !entry.state.open && entry.state.why === 'not_started')
    ?? states[states.length - 1];
  const pendingLateCount = deliverables.filter(hasPendingLateRequest).length;
  const approvedLateCount = deliverables.filter(hasApprovedLateRequest).length;

  return (
    <Card aria-label="Kalender tahap campaign"><CardContent className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Kalender tahap campaign</h2>
        <span className="text-xs text-muted-foreground">Hari ini (WIB): {today}</span>
      </div>
      {activeEntry && (
        <div className="rounded-md border border-primary/40 bg-primary/5 p-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">Tahap aktif: {activeEntry.item.label}</span>
            <Badge variant={activeEntry.state.open ? 'default' : 'secondary'}>
              {windowLabel[activeEntry.state.open ? activeEntry.state.via : activeEntry.state.why]}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Jendela {activeEntry.item.start} s/d {activeEntry.item.end}
            {(pendingLateCount > 0 || approvedLateCount > 0) && (
              <> · Izin telat: {pendingLateCount > 0 ? `${pendingLateCount} menunggu` : ''}{pendingLateCount > 0 && approvedLateCount > 0 ? ', ' : ''}{approvedLateCount > 0 ? `${approvedLateCount} disetujui` : ''}</>
            )}
          </p>
        </div>
      )}
      {states.length > 1 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll(v => !v)}
          className="min-h-[44px] text-xs font-medium text-primary underline"
        >
          {showAll ? 'Sembunyikan jadwal lengkap' : `Lihat semua ${states.length} tahap`}
        </button>
      )}
      {showAll && (
        <ol className="space-y-1 border-t border-border pt-2 text-sm">
          {states.map(({ item, state }) => {
            const extra = stagePlan.extensions.filter(ext => ext.stageKey === item.key).reduce((sum, ext) => sum + ext.days, 0);
            return (
              <li key={item.key} className="flex flex-wrap items-center justify-between gap-2">
                <span><span className="font-medium">{item.label}</span> · {item.start} s/d {item.end}{extra > 0 ? ` (+${extra} hari)` : ''}</span>
                <Badge variant={state.open ? 'default' : 'secondary'}>{windowLabel[state.open ? state.via : state.why]}</Badge>
              </li>
            );
          })}
        </ol>
      )}
    </CardContent></Card>
  );
}

type Act = (run: () => Promise<unknown>, done: string) => Promise<void>;

function DeliverableCard({ item, assignment, busy, act }: { item: WorkDeliverable; assignment: WorkAssignment; busy: boolean; act: Act }) {
  const [url, setUrl] = useState(''), [note, setNote] = useState(''), [postUrl, setPostUrl] = useState(''), [postedAt, setPostedAt] = useState(todayWIB());
  const [lateReason, setLateReason] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const insight = assignment.insights.find(entry => entry.deliverableId === item.id);
  const revision = lastReviewNote(item);
  const parsed = Object.fromEntries(METRICS.map(([key]) => [key, parseCount(values[key] ?? '')]));
  const invalid = METRICS.filter(([key]) => parsed[key] === undefined).map(([, label]) => label);
  const past = isPastDeadline(item);
  const lateApproved = hasApprovedLateRequest(item);
  const latePending = hasPendingLateRequest(item);
  const lateRequests = item.lateRequests ?? [];
  const lastDraft = lastOf(item.drafts);

  const sendDraft = (event: FormEvent) => { event.preventDefault(); void act(() => kolWorkApi.submitDraft(item.id, { url: url.trim(), note: note.trim() }), 'Draft terkirim. Menunggu review admin.').then(() => { setUrl(''); setNote(''); }); };
  const sendLate = (event: FormEvent) => { event.preventDefault(); void act(() => kolWorkApi.requestLateSubmission(item.id, { reason: lateReason.trim() }), 'Pengajuan izin submit terlambat terkirim. Menunggu keputusan admin.').then(() => { setLateReason(''); }); };
  const sendPosting = (event: FormEvent) => { event.preventDefault(); void act(() => kolWorkApi.recordPosting(item.id, { url: postUrl.trim(), postedAt }), 'Posting tercatat.'); };
  const sendInsight = (event: FormEvent) => {
    event.preventDefault();
    if (invalid.length) return;
    void act(() => kolWorkApi.recordInsight(item.id, { id: crypto.randomUUID(), capturedAt: todayWIB(), metrics: Object.fromEntries(METRICS.map(([key]) => [key, parsed[key] ?? null])) }), 'Insight tersimpan.');
  };

  if (item.outputOwner === 'brand') {
    return (
      <Card aria-label={`Deliverable ${item.title}`}><CardContent className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><h3 className="text-base font-semibold">{item.title}</h3><p className="text-sm text-muted-foreground">{item.platform} · Tenggat {item.deadline}</p></div>
          <Badge variant="secondary">Disiapkan brand</Badge>
        </div>
        <p className="text-sm text-muted-foreground">Bagian ini disiapkan brand. Tidak ada yang perlu Anda kirim.</p>
      </CardContent></Card>
    );
  }

  const draftDone = item.status === 'approved';
  const postingDone = Boolean(item.posting);
  const insightDone = Boolean(insight);

  return (
    <Card aria-label={`Deliverable ${item.title}`}><CardContent className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold">{item.title}</h3>
          <p className="text-sm text-muted-foreground">{item.platform} · Tenggat {item.deadline}{item.postingRequired ? ' · Wajib posting' : ''}</p>
        </div>
        <Badge variant={draftDone ? 'default' : 'secondary'}>{qcStatusLabel[item.status]}</Badge>
      </div>

      {/* Step 1: Draft & Review */}
      {draftDone ? (
        <details className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm">
          <summary className="cursor-pointer font-medium">✓ 1. Draft disetujui{lastDraft ? ` (v${lastDraft.version})` : ''}</summary>
          {lastDraft && (
            <p className="mt-2 break-all text-xs text-muted-foreground">
              Link: <a href={lastDraft.url} target="_blank" rel="noreferrer" className="underline">{lastDraft.url}</a>
            </p>
          )}
        </details>
      ) : (
        <div className="space-y-3 rounded-md border border-border p-3">
          <p className="text-sm font-semibold">1. Draft &amp; Review</p>
          {lastDraft && <p className="break-all text-sm">Draft terakhir (v{lastDraft.version}): <a href={lastDraft.url} target="_blank" rel="noreferrer" className="underline">{lastDraft.url}</a></p>}
          {revision && <p role="status" className="rounded-md border border-destructive p-3 text-sm"><strong>Catatan revisi:</strong> {revision}</p>}
          {lateRequests.length > 0 && (
            <div className="space-y-1 rounded-md border border-border p-3 text-sm">
              <p className="font-medium">Riwayat izin submit terlambat</p>
              {lateRequests.map(req => (
                <div key={req.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>{req.reason}</span>
                  <Badge variant={req.status === 'approved' ? 'default' : 'secondary'}>{lateStatusLabel[req.status]}</Badge>
                </div>
              ))}
            </div>
          )}
          {needsDraft(item) && past && !lateApproved && (
            <div className="space-y-2 rounded-md border border-destructive/60 p-3">
              <p className="text-sm text-destructive">Tenggat draft ({item.deadline}) sudah lewat. Ajukan izin submit terlambat agar admin dapat membuka pengiriman.</p>
              {assignment.feeAmount > 0 && (
                <p className="rounded border border-border bg-muted/40 p-2 text-xs text-muted-foreground">
                  Kebijakan sanksi keterlambatan: potongan {MIN_LATE_PENALTY_PERCENT}–{MAX_LATE_PENALTY_PERCENT}% dari fee (
                  {rupiah(calculateLatePenalty({ agreedFee: assignment.feeAmount, penaltyPercent: MIN_LATE_PENALTY_PERCENT }).feePenaltyAmount)}
                  {' – '}
                  {rupiah(calculateLatePenalty({ agreedFee: assignment.feeAmount, penaltyPercent: MAX_LATE_PENALTY_PERCENT }).feePenaltyAmount)}
                  ) serta penggantian biaya produk bila brand mengirim barang (ditetapkan PIC).
                </p>
              )}
              {!latePending && (
                <form onSubmit={sendLate} className="space-y-2" aria-label={`Izin submit terlambat ${item.title}`}>
                  <label className="block text-sm font-medium" htmlFor={`late-reason-${item.id}`}>Alasan keterlambatan</label>
                  <textarea id={`late-reason-${item.id}`} required maxLength={1000} value={lateReason} onChange={event => setLateReason(event.target.value)} className={`${input} py-2`} placeholder="Jelaskan alasan keterlambatan secara singkat" />
                  <button type="submit" disabled={busy || !lateReason.trim()} className={outline}>Ajukan submit terlambat</button>
                </form>
              )}
            </div>
          )}
          {needsDraft(item) && (
            <form onSubmit={sendDraft} className="space-y-2" aria-label={`Kirim draft ${item.title}`}>
              <label className="block text-sm font-medium" htmlFor={`url-${item.id}`}>Link draft</label>
              <input id={`url-${item.id}`} type="url" required value={url} onChange={event => setUrl(event.target.value)} className={input} placeholder="https://drive.google.com/…" />
              <label className="block text-sm font-medium" htmlFor={`note-${item.id}`}>Catatan (opsional)</label>
              <textarea id={`note-${item.id}`} value={note} maxLength={2000} onChange={event => setNote(event.target.value)} className={`${input} py-2`} />
              <button type="submit" disabled={busy} className={primary}>{item.status === 'revision_requested' ? 'Kirim revisi' : 'Kirim draft'}</button>
            </form>
          )}
        </div>
      )}

      {/* Step 2: Posting */}
      {!item.postingRequired ? (
        <p className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">✓ 2. Tanpa wajib posting</p>
      ) : postingDone ? (
        <details className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm">
          <summary className="cursor-pointer font-medium">✓ 2. Posting tercatat ({item.posting!.postedAt})</summary>
          <p className="mt-2 break-all text-xs text-muted-foreground">
            Posting {item.posting!.postedAt}: <a href={item.posting!.url} target="_blank" rel="noreferrer" className="underline">{item.posting!.url}</a>
          </p>
        </details>
      ) : canPost(item) ? (
        <form onSubmit={sendPosting} className="space-y-2 rounded-md border border-border p-3" aria-label={`Catat posting ${item.title}`}>
          <p className="text-sm font-semibold">2. Catat posting</p>
          <label className="block text-sm font-medium" htmlFor={`post-${item.id}`}>Link posting</label>
          <input id={`post-${item.id}`} type="url" required value={postUrl} onChange={event => setPostUrl(event.target.value)} className={input} />
          <label className="block text-sm font-medium" htmlFor={`date-${item.id}`}>Tanggal posting</label>
          <input id={`date-${item.id}`} type="date" required value={postedAt} onChange={event => setPostedAt(event.target.value)} className={input} />
          <button type="submit" disabled={busy} className={primary}>Simpan posting</button>
        </form>
      ) : (
        <p className="rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">○ 2. Catat posting — menunggu draft disetujui</p>
      )}

      {/* Step 3: Insight */}
      {item.postingRequired && (
        insightDone ? (
          <p className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm font-medium">
            ✓ 3. Insight tercatat ({insight!.capturedAt}) · ER views {engagementRate(insight!.metrics)?.toFixed(2) ?? 'belum tersedia'}%
          </p>
        ) : item.posting ? (
          <form onSubmit={sendInsight} className="space-y-2 rounded-md border border-border p-3" aria-label={`Insight ${item.title}`}>
            <p className="text-sm font-semibold">3. Catat insight</p>
            <p className="text-sm text-muted-foreground">Insight (isi angka dari insight akun; kosongkan bila belum tersedia)</p>
            <div className="grid grid-cols-2 gap-2">{METRICS.map(([key, label]) => (
              <label key={key} className="text-sm">{label}<input inputMode="numeric" value={values[key] ?? ''} aria-invalid={parsed[key] === undefined} onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))} className={input} /></label>
            ))}</div>
            {invalid.length > 0 && <p role="alert" className="text-sm text-destructive">Angka tidak terbaca: {invalid.join(', ')}. Isi bilangan bulat.</p>}
            <button type="submit" disabled={busy || invalid.length > 0} className={primary}>Simpan insight</button>
          </form>
        ) : (
          <p className="rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">○ 3. Catat insight — menunggu link posting</p>
        )
      )}
    </CardContent></Card>
  );
}

function PayoutCard({ data, busy, act }: { data: WorkAssignment; busy: boolean; act: Act }) {
  const requested = Boolean(data.payoutRequestId), done = data.remaining <= 0;
  return (
    <Card aria-label="Pencairan"><CardContent className="space-y-3 p-4">
      <h3 className="text-base font-semibold">Pencairan fee</h3>
      <dl className="grid grid-cols-3 gap-2 text-sm">
        <div><dt className="text-muted-foreground">Fee</dt><dd className="font-medium">{rupiah(data.feeAmount)}</dd></div>
        <div><dt className="text-muted-foreground">Sudah dibayar</dt><dd className="font-medium">{rupiah(data.paid)}</dd></div>
        <div><dt className="text-muted-foreground">Sisa</dt><dd className="font-medium">{rupiah(data.remaining)}</dd></div>
      </dl>
      {!done && (
        <ul className="space-y-1 text-sm">{[...data.paymentGate.satisfied.map(key => [key, true] as const), ...data.paymentGate.missing.map(key => [key, false] as const)].map(([key, ok]) => (
          <li key={key} className={ok ? 'text-primary' : 'text-muted-foreground'}>{ok ? '✓' : '○'} {gateLabel[key] ?? key}</li>
        ))}</ul>
      )}
      {done && <p className="text-sm font-medium text-primary">Fee sudah dibayar penuh.</p>}
      {!done && requested && <p className="text-sm text-muted-foreground">Pencairan sudah diajukan. Menunggu konfirmasi Finance.</p>}
      {!done && !requested && <button type="button" disabled={busy || !data.paymentGate.open} onClick={() => void act(() => kolWorkApi.requestPayout(data.id), 'Pencairan diajukan. Finance akan memprosesnya.')} className={primary}>Ajukan pencairan</button>}
      {data.payouts.length > 0 && (
        <ul className="space-y-1 border-t border-border pt-2 text-xs text-muted-foreground">{data.payouts.map(item => <li key={item.id}>{item.paidAt} · {rupiah(item.amount)} · Ref {item.evidence}</li>)}</ul>
      )}
    </CardContent></Card>
  );
}
