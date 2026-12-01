import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { buildAdminApprovalEvents, buildIcsCalendar, downloadIcsFile } from '../cineva-campaigns/ics';
import {
  defaultExtensionRules, defaultStageTemplates, findStageTemplate, maxExtensionDaysPerRequest,
  stagePlanCalendar, stageWindowState,
} from '../cineva-campaigns/stages';
import { kolWorkApi } from './kolWorkApi';
import {
  APPROVALS, lastOf, lateStatusLabel, qcStatusLabel, rupiah, todayWIB, toStagePlan,
  type WorkAssignment, type WorkCampaign, type WorkCampaignDetail, type WorkDeliverable,
} from './kolWorkModel';
import { ScreenTitle } from './KolShell';

const input = 'min-h-[44px] w-full rounded-md border border-input bg-background px-3 text-base';
const primary = 'min-h-[44px] rounded-md bg-primary px-4 font-medium text-primary-foreground disabled:opacity-50';
const outline = 'min-h-[44px] rounded-md border border-border px-4 font-medium disabled:opacity-50';
const windowLabel = { timeline: 'Terbuka', reopen: 'Dibuka ulang PIC', not_started: 'Belum dibuka', closed: 'Tertutup' } as const;
type Act = (run: () => Promise<unknown>, done: string) => Promise<void>;

/** Admin: review drafts, decide late requests, manage live stage plan & extensions, export .ics, and record payouts. */
export function ReviewDesk() {
  const [campaigns, setCampaigns] = useState<WorkCampaign[] | null>(null);
  const [campaignId, setCampaignId] = useState('');
  const [campaignDetail, setCampaignDetail] = useState<WorkCampaignDetail | null>(null);
  const [rows, setRows] = useState<WorkAssignment[] | null>(null);
  const [icsMode, setIcsMode] = useState<'aggregated' | 'per_task'>('aggregated');
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    kolWorkApi.listCampaigns(controller.signal)
      .then(page => { setCampaigns(page.items); setCampaignId(current => current || page.items[0]?.id || ''); })
      .catch(cause => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Gagal memuat campaign.'); });
    return () => controller.abort();
  }, []);
  const load = useCallback(async (signal?: AbortSignal) => {
    if (!campaignId) return;
    try {
      const [assignmentsPage, detail] = await Promise.all([
        kolWorkApi.listAssignments(campaignId, signal),
        kolWorkApi.getCampaign(campaignId, signal),
      ]);
      setRows(assignmentsPage.items);
      setCampaignDetail(detail);
      setError('');
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : 'Gagal memuat pekerjaan KOL.');
    }
  }, [campaignId]);
  useEffect(() => { setRows(null); setCampaignDetail(null); const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const act: Act = async (run, done) => {
    setBusy(true); setMessage(null);
    try { await run(); setMessage({ kind: 'ok', text: done }); }
    catch (cause) { setMessage({ kind: 'error', text: cause instanceof Error ? cause.message : 'Aksi gagal.' }); }
    finally { setBusy(false); await load(); }
  };

  const exportCalendar = () => {
    if (!campaignDetail || !rows) return;
    const events = buildAdminApprovalEvents([{
      campaignId: campaignDetail.id,
      campaignTitle: campaignDetail.title,
      brand: campaignDetail.brand,
      stagePlan: toStagePlan(campaignDetail.stagePlan),
      assignments: rows.map(row => ({ id: row.id, creatorName: row.creatorName, deliverables: row.deliverables })),
    }], { mode: icsMode });
    if (!events.length) {
      setMessage({ kind: 'error', text: 'Belum ada jadwal tahap atau deliverable untuk diekspor.' });
      return;
    }
    const ics = buildIcsCalendar(events, { name: `Cineva Admin — ${campaignDetail.title}` });
    downloadIcsFile(`cineva-admin-${campaignDetail.id}.ics`, ics);
    setMessage({ kind: 'ok', text: 'Jadwal review (.ics) diunduh. Impor ke Google Calendar untuk pengingat approval.' });
  };

  return (
    <section>
      <ScreenTitle title="Review kerja KOL" hint="Periksa link draft, izin terlambat, kalender tahap, lalu catat pencairan." />
      {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
      {campaigns && campaigns.length === 0 && <p className="text-sm text-muted-foreground">Belum ada campaign. Konfirmasi pelamar di tab Admin terlebih dahulu.</p>}
      {campaigns && campaigns.length > 0 && (
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <label className="min-w-[200px] flex-1 text-sm font-medium">Campaign
            <select value={campaignId} onChange={event => setCampaignId(event.target.value)} className={input}>{campaigns.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
          </label>
          <label className="text-sm font-medium">Mode kalender
            <select aria-label="Mode kalender" value={icsMode} onChange={event => setIcsMode(event.target.value as 'aggregated' | 'per_task')} className={input}>
              <option value="aggregated">Gabungan per tahap</option>
              <option value="per_task">Per task KOL</option>
            </select>
          </label>
          <button type="button" disabled={!campaignDetail || !rows} onClick={exportCalendar} className={outline}>Unduh Jadwal Review (.ics)</button>
        </div>
      )}
      {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={`mb-3 rounded-md border p-3 text-sm ${message.kind === 'error' ? 'border-destructive text-destructive' : 'border-primary'}`}>{message.text}</p>}
      {campaignDetail && <AdminStagePlanCard campaign={campaignDetail} busy={busy} act={act} />}
      {rows === null && campaignId && !error && <p role="status" className="text-sm text-muted-foreground">Memuat pekerjaan KOL…</p>}
      <div className="space-y-4">{rows?.map(row => <AssignmentCard key={row.id} row={row} busy={busy} act={act} />)}</div>
    </section>
  );
}

function AdminStagePlanCard({ campaign, busy, act }: { campaign: WorkCampaignDetail; busy: boolean; act: Act }) {
  const plan = toStagePlan(campaign.stagePlan);
  const [templateId, setTemplateId] = useState(plan?.templateId ?? defaultStageTemplates[0].id);
  const [startDate, setStartDate] = useState(plan?.startDate ?? todayWIB());
  const [holidays, setHolidays] = useState(plan?.holidays.join(', ') ?? '');
  const [extStage, setExtStage] = useState('');
  const [extDays, setExtDays] = useState('1');
  const [extReason, setExtReason] = useState('');
  const [extProofText, setExtProofText] = useState('');

  let calendar: ReturnType<typeof stagePlanCalendar> = [];
  if (plan) try { calendar = stagePlanCalendar(plan); } catch { calendar = []; }
  const template = plan ? findStageTemplate(plan.templateId) : undefined;
  const usedDays = plan?.extensions.reduce((sum, item) => sum + item.days, 0) ?? 0;
  const extensionLeft = Math.max(0, defaultExtensionRules.maxTotalDays - usedDays);
  const requestsLeft = Math.max(0, (defaultExtensionRules.maxRequests ?? 0) - (plan?.extensions.length ?? 0));
  const today = todayWIB();

  const savePlan = (event: FormEvent) => {
    event.preventDefault();
    const list = holidays.split(/[\s,;]+/).filter(Boolean);
    void act(() => kolWorkApi.setStagePlan(campaign.id, { templateId, startDate, holidays: list, expectedRevision: campaign.revision }), 'Kalender tahap campaign tersimpan.');
  };
  const saveExtension = (event: FormEvent) => {
    event.preventDefault();
    const stageKey = extStage || template?.stages[0]?.key || '';
    void act(
      () => kolWorkApi.addExtension(campaign.id, { stageKey, days: Number(extDays), reason: extReason.trim(), proof: { kind: 'text', text: extProofText.trim() } }),
      'Perpanjangan waktu tahap tercatat.',
    ).then(() => { setExtReason(''); setExtProofText(''); });
  };

  return (
    <Card className="mb-4" aria-label="Kalender tahap campaign"><CardContent className="space-y-3 p-4">
      <h2 className="text-base font-semibold">Kalender tahap &amp; perpanjangan</h2>
      {!plan && (
        <form onSubmit={savePlan} className="grid gap-3 sm:grid-cols-3" aria-label="Susun kalender tahap live">
          <label className="text-sm">Template tahap
            <select value={templateId} onChange={event => setTemplateId(event.target.value)} className={input}>
              {defaultStageTemplates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="text-sm">Tanggal mulai tahap
            <input type="date" required value={startDate} onChange={event => setStartDate(event.target.value)} className={input} />
          </label>
          <label className="text-sm">Hari libur (YYYY-MM-DD, pisah koma)
            <input value={holidays} onChange={event => setHolidays(event.target.value)} className={input} placeholder="Opsional" />
          </label>
          <div className="sm:col-span-3"><button type="submit" disabled={busy} className={primary}>Simpan kalender tahap</button></div>
        </form>
      )}
      {plan && (
        <>
          <ol className="space-y-1 text-sm">
            {calendar.map(item => {
              const state = stageWindowState(calendar, item.key, today);
              const extra = plan.extensions.filter(ext => ext.stageKey === item.key).reduce((sum, ext) => sum + ext.days, 0);
              return (
                <li key={item.key} className="flex flex-wrap items-center justify-between gap-2">
                  <span><span className="font-medium">{item.label}</span> · {item.start} s/d {item.end}{extra > 0 ? ` (+${extra} hari)` : ''}</span>
                  <Badge variant={state.open ? 'default' : 'secondary'}>{windowLabel[state.open ? state.via : state.why]}</Badge>
                </li>
              );
            })}
          </ol>
          <p className="text-xs text-muted-foreground">Perpanjangan tersisa: {extensionLeft} hari, {requestsLeft} pengajuan (maks {maxExtensionDaysPerRequest} hari per izin).</p>
          {template && extensionLeft > 0 && requestsLeft > 0 && (
            <form onSubmit={saveExtension} className="space-y-2 border-t border-border pt-3" aria-label="Catat perpanjangan waktu">
              <p className="text-sm font-medium">Catat perpanjangan waktu</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-sm">Tahap diperpanjang
                  <select value={extStage || template.stages[0]?.key || ''} onChange={event => setExtStage(event.target.value)} className={input}>
                    {template.stages.map(stage => <option key={stage.key} value={stage.key}>{stage.label}</option>)}
                  </select>
                </label>
                <label className="text-sm">Tambahan hari (1–{Math.min(extensionLeft, maxExtensionDaysPerRequest)})
                  <input type="number" min="1" max={Math.min(extensionLeft, maxExtensionDaysPerRequest)} step="1" required value={extDays} onChange={event => setExtDays(event.target.value)} className={input} />
                </label>
              </div>
              <label className="block text-sm">Alasan perpanjangan
                <input required maxLength={500} value={extReason} onChange={event => setExtReason(event.target.value)} className={input} placeholder="Mis. sakit / bencana" />
              </label>
              <label className="block text-sm">Bukti perpanjangan (teks)
                <input required maxLength={500} value={extProofText} onChange={event => setExtProofText(event.target.value)} className={input} placeholder="Mis. Surat dokter terverifikasi" />
              </label>
              <button type="submit" disabled={busy || !extReason.trim() || !extProofText.trim()} className={outline}>Simpan perpanjangan</button>
            </form>
          )}
        </>
      )}
    </CardContent></Card>
  );
}

function AssignmentCard({ row, busy, act }: { row: WorkAssignment; busy: boolean; act: Act }) {
  const [amount, setAmount] = useState(String(Math.max(0, row.remaining))), [paidAt, setPaidAt] = useState(todayWIB()), [evidence, setEvidence] = useState('');
  const pending = row.payoutRequestId !== null && row.remaining > 0;
  return (
    <Card aria-label={`KOL ${row.creatorName}`}><CardContent className="space-y-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold">{row.creatorName}</h3>
        <Badge variant={row.remaining <= 0 ? 'default' : 'secondary'}>{row.remaining <= 0 ? 'Lunas' : pending ? 'Pencairan diajukan' : `Fee ${rupiah(row.feeAmount)}`}</Badge>
      </div>
      {row.deliverables.filter(item => item.outputOwner === 'creator').map(item => <ReviewItem key={item.id} item={item} busy={busy} act={act} />)}
      {pending && (
        <form className="space-y-2 border-t border-border pt-3" aria-label={`Catat pencairan ${row.creatorName}`} onSubmit={event => { event.preventDefault(); void act(() => kolWorkApi.recordPayout(row.id, { id: crypto.randomUUID(), amount: Number(amount), paidAt, evidence: evidence.trim() }), `Pencairan ${row.creatorName} tercatat.`); }}>
          <p className="text-sm font-medium">Catat pencairan (Finance)</p>
          <label className="block text-sm">Nominal (Rp)<input type="number" min="1" step="1" required value={amount} onChange={event => setAmount(event.target.value)} className={input} /></label>
          <label className="block text-sm">Tanggal bayar<input type="date" required value={paidAt} onChange={event => setPaidAt(event.target.value)} className={input} /></label>
          <label className="block text-sm">Referensi bukti transfer<input required value={evidence} onChange={event => setEvidence(event.target.value)} className={input} /></label>
          <button type="submit" disabled={busy} className={primary}>Catat pencairan</button>
        </form>
      )}
    </CardContent></Card>
  );
}

function ReviewItem({ item, busy, act }: { item: WorkDeliverable; busy: boolean; act: Act }) {
  const [note, setNote] = useState(''), [ticked, setTicked] = useState<string[]>([]);
  const draft = lastOf(item.drafts);
  const both = APPROVALS.every(([key]) => ticked.includes(key));
  const lateRequests = item.lateRequests ?? [];
  return (
    <div className="space-y-2 rounded-md border border-border p-3" aria-label={`Review ${item.title}`}>
      <div className="flex items-center justify-between gap-3"><p className="text-sm font-medium">{item.title} · Tenggat {item.deadline}</p><Badge variant="secondary">{qcStatusLabel[item.status]}</Badge></div>
      {lateRequests.length > 0 && (
        <div className="space-y-2 rounded-md border border-border bg-muted/30 p-2 text-sm">
          <p className="font-medium">Pengajuan submit terlambat</p>
          {lateRequests.map(req => (
            <div key={req.id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>Alasan KOL: {req.reason}</span>
                <Badge variant={req.status === 'approved' ? 'default' : 'secondary'}>{lateStatusLabel[req.status]}</Badge>
              </div>
              {req.status === 'pending' && (
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={() => void act(() => kolWorkApi.decideLateSubmission(req.id, { decision: 'approved' }), 'Izin submit terlambat disetujui.')} className={primary}>Setujui izin terlambat</button>
                  <button type="button" disabled={busy} onClick={() => void act(() => kolWorkApi.decideLateSubmission(req.id, { decision: 'rejected' }), 'Izin submit terlambat ditolak.')} className={outline}>Tolak izin terlambat</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {draft && <p className="text-sm">Draft v{draft.version}: <a href={draft.url} target="_blank" rel="noreferrer" className="underline">{draft.url}</a>{draft.note && <> · {draft.note}</>}</p>}
      {item.posting && <p className="text-sm">Posting {item.posting.postedAt}: <a href={item.posting.url} target="_blank" rel="noreferrer" className="underline">{item.posting.url}</a></p>}
      {item.status === 'submitted' && draft && (
        <div className="space-y-2">
          <label className="block text-sm">Catatan review<textarea value={note} maxLength={2000} onChange={event => setNote(event.target.value)} className={`${input} py-2`} /></label>
          <fieldset className="space-y-1"><legend className="text-sm font-medium">Persetujuan (keduanya wajib untuk menyetujui)</legend>
            {APPROVALS.map(([key, label]) => (
              <label key={key} className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={ticked.includes(key)} onChange={event => setTicked(current => (event.target.checked ? [...current, key] : current.filter(entry => entry !== key)))} className="h-5 w-5" />{label}</label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy || !note.trim()} onClick={() => void act(() => kolWorkApi.reviewDraft(item.id, { decision: 'revision_requested', draftVersion: draft.version, note: note.trim() }), 'Permintaan revisi terkirim ke KOL.')} className={outline}>Minta revisi</button>
            <button type="button" disabled={busy || !both} onClick={() => void act(() => kolWorkApi.reviewDraft(item.id, { decision: 'approved', draftVersion: draft.version, note: note.trim(), approvals: [...ticked] }), 'Draft disetujui.')} className={primary}>Setujui draft</button>
          </div>
          {!note.trim() && <p className="text-xs text-muted-foreground">Catatan wajib untuk meminta revisi.</p>}
        </div>
      )}
    </div>
  );
}
