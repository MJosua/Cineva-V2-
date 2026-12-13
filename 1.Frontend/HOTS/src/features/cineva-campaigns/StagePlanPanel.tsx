import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Actor } from '../cineva-inquiries/domain';
import type { Campaign } from './model';
import { StageGantt } from './StageGantt';
import { defaultExtensionRules, maxExtensionDaysPerRequest, defaultStageTemplates, findStageTemplate, stagePlanCalendar, stageWindowState, assertStageReopen, validateExtension, type ExtensionProof, type StagePlan, type StageReopen } from './stages';
import { buildAdminApprovalEvents, buildIcsCalendar, buildKolCalendarEvents, downloadIcsFile } from './ics';

type Change = (update: (row: Campaign) => Campaign) => void;
const dateList = (text: string) => text.split(/[\s,;]+/).filter(Boolean);
const localToday = () => { const now = new Date(); return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const windowLabel = { timeline: 'Terbuka', reopen: 'Dibuka ulang PIC', not_started: 'Belum dibuka', closed: 'Tertutup' } as const;

/** Kalender tahap campaign dari template client. Hanya HQ pemilik yang mengubah; Creator melihat jadwalnya. Perpanjangan: 2 kali, maks 2 hari per izin (K6). */
export function StagePlanPanel({ campaign, actor, onChange }: { campaign: Campaign; actor: Actor; onChange: Change }) {
  const hq = actor.product === 'hq', plan = campaign.stagePlan;
  const [templateId, setTemplateId] = useState(defaultStageTemplates[0].id), [startDate, setStartDate] = useState(''), [holidays, setHolidays] = useState('');
  const [stageKey, setStageKey] = useState(''), [days, setDays] = useState('1'), [reason, setReason] = useState('');
  const [proofKind, setProofKind] = useState<'text' | 'png' | 'jpeg'>('text'), [proofText, setProofText] = useState(''), [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState('');
  const [reopenKey, setReopenKey] = useState(''), [reopenUntil, setReopenUntil] = useState(''), [reopenReason, setReopenReason] = useState(''), [clientOk, setClientOk] = useState(false);
  const [icsMode, setIcsMode] = useState<'aggregated' | 'per_task'>('aggregated');
  const today = localToday();
  const exportCalendar = () => {
    act(() => {
      const events = hq
        ? buildAdminApprovalEvents([{
            campaignId: campaign.id, campaignTitle: campaign.title, brand: campaign.brand, stagePlan: plan ?? null,
            assignments: campaign.assignments.map(a => ({ id: a.id, creatorName: a.creatorName, deliverables: a.deliverables })),
          }], { mode: icsMode })
        : buildKolCalendarEvents(
            campaign.assignments.filter(a => a.creatorId === actor.id).map(a => ({
              id: a.id, campaignId: campaign.id, campaignTitle: campaign.title, brand: campaign.brand,
              creatorName: a.creatorName, deliverables: a.deliverables, stagePlan: plan ?? null,
            })),
          );
      if (!events.length) throw new Error('Belum ada jadwal atau deliverable untuk diekspor ke kalender.');
      const ics = buildIcsCalendar(events, { name: hq ? `Cineva HQ — ${campaign.title}` : `Cineva KOL — ${campaign.title}` });
      downloadIcsFile(`cineva-${hq ? 'hq' : 'kol'}-${campaign.id}.ics`, ics);
    });
  };
  const act = (action: () => void) => { try { action(); setError(''); } catch (failure) { setError((failure as Error).message); } };
  let calendar: ReturnType<typeof stagePlanCalendar> = [], readError = '';
  if (plan) try { calendar = stagePlanCalendar(plan); } catch (failure) { readError = (failure as Error).message; }
  const template = plan ? findStageTemplate(plan.templateId) : undefined;
  const usedDays = plan?.extensions.reduce((sum, item) => sum + item.days, 0) ?? 0;
  const extensionLeft = Math.max(0, (defaultExtensionRules.maxTotalDays) - usedDays), requestsLeft = Math.max(0, (defaultExtensionRules.maxRequests ?? 0) - (plan?.extensions.length ?? 0));
  const proof = (): ExtensionProof => proofKind === 'text' ? { kind: 'text', text: proofText } : { kind: proofKind, fileName: file?.name ?? '', sizeBytes: file?.size ?? 0 };
  return <section className="space-y-3 rounded-md border border-border p-4" aria-label="Kalender tahap campaign" data-testid="stage-plan">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-semibold">Kalender tahap campaign</h3>
      <div className="flex flex-wrap items-center gap-2">
        {hq && <select aria-label="Mode kalender HQ" className="h-11 rounded-md border border-input bg-background px-2 text-sm" value={icsMode} onChange={event => setIcsMode(event.target.value as 'aggregated' | 'per_task')}><option value="aggregated">Gabungan per tahap</option><option value="per_task">Per task KOL</option></select>}
        <Button type="button" variant="outline" size="sm" onClick={exportCalendar}>Unduh Kalender (.ics)</Button>
      </div>
    </div>
    {(error || readError) && <p role="alert" className="text-destructive">{error || readError}</p>}
    {!plan && !hq && <p className="text-sm text-muted-foreground">Kalender tahap belum disusun HQ.</p>}
    {!plan && hq && <form className="grid gap-3 sm:grid-cols-3" onSubmit={event => { event.preventDefault();
      act(() => { const next: StagePlan = { templateId, startDate, holidays: dateList(holidays), extensions: [] }; stagePlanCalendar(next); onChange(row => ({ ...row, stagePlan: next })); }); }}>
      <label className="text-sm">Template tahap<select aria-label="Template tahap" className="mt-1 block h-11 w-full rounded-md border border-input bg-background px-3" value={templateId} onChange={event => setTemplateId(event.target.value)}>{defaultStageTemplates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className="text-sm">Tanggal mulai<Input aria-label="Tanggal mulai tahap" type="date" required value={startDate} onChange={event => setStartDate(event.target.value)}/></label>
      <label className="text-sm sm:col-span-3">Libur nasional dan cuti bersama (YYYY-MM-DD, pisahkan koma; kosongkan bila tidak ada)<Textarea aria-label="Daftar libur" value={holidays} onChange={event => setHolidays(event.target.value)}/></label>
      <Button type="submit" className="sm:col-span-3">Susun kalender tahap</Button>
      <p className="text-xs text-muted-foreground sm:col-span-3">Hari kerja dihitung Senin–Jumat di luar tanggal libur yang dicatat.</p>
    </form>}
    {plan && <>
      {!readError && <StageGantt calendar={calendar} today={today} reopens={plan.reopens}/>}
      <ol className="grid grid-cols-1 gap-1.5 text-sm md:grid-cols-2 lg:grid-cols-3">{calendar.map(item => { const state = stageWindowState(calendar, item.key, today, plan.reopens);
        return <li key={item.key} data-testid={`stage-window-${item.key}`} className="flex flex-wrap items-center justify-between gap-1 rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
          <div className="min-w-0">
            <span className="font-medium">{item.label}</span>
            <p className="text-xs text-muted-foreground">{item.start} s/d {item.end}{plan.extensions.filter(ext => ext.stageKey === item.key).map(ext => ` · +${ext.days}h`).join('')}</p>
          </div>
          <span className={`shrink-0 rounded px-2 py-0.5 text-xs ${state.open ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'}`}>{windowLabel[state.open ? state.via : state.why]}</span>
        </li>; })}</ol>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>Aksi tahap terbuka sesuai jendela tanggal dan tertutup otomatis setelah lewat. Pembukaan ulang dilakukan PIC campaign dengan persetujuan klien.</p>
        <p className="font-medium text-foreground" data-testid="extension-quota">Perpanjangan tersisa: {extensionLeft} hari, {requestsLeft} pengajuan.</p>
      </div>
      {hq && <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <details className="rounded-md border border-border p-3">
          <summary className="cursor-pointer text-sm font-medium">Buka ulang tahap (PIC campaign)</summary>
          <form className="mt-3 space-y-2" aria-label="Buka ulang tahap" onSubmit={event => { event.preventDefault();
            act(() => { const record: StageReopen = assertStageReopen({ stageKey: reopenKey || calendar[0].key, until: reopenUntil, openedBy: 'pic_campaign', clientApproved: clientOk as true, reason: reopenReason.trim() }, calendar);
              onChange(row => ({ ...row, stagePlan: { ...plan, reopens: [...(plan.reopens ?? []), record] } })); setReopenReason(''); setClientOk(false); }); }}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block min-w-0 text-sm">Tahap<select aria-label="Tahap dibuka ulang" className="mt-1 block h-11 w-full rounded-md border border-input bg-background px-3" value={reopenKey || calendar[0]?.key} onChange={event => setReopenKey(event.target.value)}>{calendar.map(stage => <option key={stage.key} value={stage.key}>{stage.label}</option>)}</select></label>
              <label className="block min-w-0 text-sm">Terbuka sampai<Input className="mt-1 w-full min-w-0" aria-label="Batas buka ulang" type="date" required value={reopenUntil} onChange={event => setReopenUntil(event.target.value)}/></label>
            </div>
            <label className="block text-sm">Alasan<Textarea aria-label="Alasan buka ulang" value={reopenReason} onChange={event => setReopenReason(event.target.value)} maxLength={2000}/></label>
            <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={clientOk} onChange={event => setClientOk(event.target.checked)}/> Klien sudah menyetujui</label>
            <Button type="submit" size="sm">Buka ulang</Button>
          </form>
        </details>
        {template && extensionLeft > 0 && requestsLeft > 0 && <details className="rounded-md border border-border p-3">
          <summary className="cursor-pointer text-sm font-medium">Catat perpanjangan waktu</summary>
          <form className="mt-3 space-y-2" onSubmit={event => { event.preventDefault();
            act(() => { const record = validateExtension({ stageKey: stageKey || template.stages[0].key, days: Number(days), reason, proof: proof() }, plan.extensions, template);
              onChange(row => ({ ...row, stagePlan: { ...plan, extensions: [...plan.extensions, record] } })); setReason(''); setProofText(''); setFile(null); }); }}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block min-w-0 text-sm">Tahap<select aria-label="Tahap diperpanjang" className="mt-1 block h-11 w-full rounded-md border border-input bg-background px-3" value={stageKey || template.stages[0].key} onChange={event => setStageKey(event.target.value)}>{template.stages.map(stage => <option key={stage.key} value={stage.key}>{stage.label}</option>)}</select></label>
              <label className="block min-w-0 text-sm">Tambahan hari<Input className="mt-1 w-full min-w-0" aria-label="Tambahan hari" type="number" min="1" max={Math.min(extensionLeft, maxExtensionDaysPerRequest)} step="1" value={days} onChange={event => setDays(event.target.value)}/></label>
            </div>
            <label className="block text-sm">Alasan (sakit, bencana, krisis digital, dll.)<Textarea aria-label="Alasan perpanjangan" value={reason} onChange={event => setReason(event.target.value)} maxLength={2000}/></label>
            <label className="block text-sm">Jenis bukti<select aria-label="Jenis bukti" className="mt-1 block h-11 w-full rounded-md border border-input bg-background px-3" value={proofKind} onChange={event => setProofKind(event.target.value as 'text' | 'png' | 'jpeg')}><option value="text">Teks</option><option value="png">PNG</option><option value="jpeg">JPEG</option></select></label>
            {proofKind === 'text' ? <label className="block text-sm">Bukti (teks)<Textarea aria-label="Bukti teks" value={proofText} onChange={event => setProofText(event.target.value)} maxLength={2000}/></label>
              : <div className="space-y-1 text-sm"><span className="block">Bukti (berkas {proofKind.toUpperCase()})</span>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-input px-4 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-primary">Pilih berkas<input aria-label="Berkas bukti" type="file" className="sr-only" accept={proofKind === 'png' ? '.png' : '.jpg,.jpeg'} onChange={event => { const picked = event.target.files?.[0]; setFile(picked ? { name: picked.name, size: picked.size } : null); }}/></label>
                  <span className="min-w-0 break-all text-muted-foreground">{file?.name ?? 'Belum ada berkas'}</span>
                </div>
              </div>}
            <Button type="submit" size="sm">Simpan perpanjangan</Button>
            <p className="text-xs text-muted-foreground">Maksimal 2 kali di waktu berbeda, paling lama 2 hari berturut-turut per izin. Jadwal payment ikut bergeser.</p>
          </form>
        </details>}
      </div>}
    </>}
  </section>;
}
