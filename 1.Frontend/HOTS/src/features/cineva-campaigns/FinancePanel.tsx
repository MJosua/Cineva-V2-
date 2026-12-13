import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Actor } from '../cineva-inquiries/domain';
import { money } from '../cineva-shared/model';
import type { CampaignDeliverable, TalentAssignment } from './model';
import { getDeliveryExecution } from './execution';
import { assignmentPaymentGate, paymentGateLabels } from './paymentGate';
import { normalizeMetric } from '../cineva-services/policies';
import { configureFinance, engagementRate, insightReminder, metricNames, payoutStatus, processPayout,
  readFinance, recordInsight, recordPayout, requestPayout, totalPaid, type InsightMetrics } from './finance';

type Change = (update: (latest: TalentAssignment) => TalentAssignment) => void;
const todayWIB = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
const statusLabels = { not_requested: 'Belum diajukan', requested: 'Diajukan — belum dibayar', processing: 'Diproses — belum dibayar', partial: 'Dibayar sebagian', paid: 'Lunas' };
const metricLabels = { likes: 'Likes', comments: 'Comments', shares: 'Shares', saves: 'Saves', reposts: 'Reposts', views: 'Views' };

export function FinancePanel({ assignment, actor, onChange, sowFee }: { assignment: TalentAssignment; actor: Actor; onChange: Change; sowFee?: number }) {
  const finance = readFinance(assignment), hq = actor.product === 'hq', gate = assignmentPaymentGate(assignment);
  const [amounts, setAmounts] = useState(() => ({ feeAmount: finance.feeAmount, marketingAmount: finance.marketingAmount, productBenefitAmount: finance.productBenefitAmount }));
  const [payment, setPayment] = useState(() => ({ id: crypto.randomUUID(), amount: 0, paidAt: todayWIB(), evidence: '' }));
  const [localError, setLocalError] = useState('');
  const showSowHint = finance.feeAmount === 0 && typeof sowFee === 'number' && sowFee > 0;
  const run = (update: (latest: TalentAssignment) => TalentAssignment) => {
    try {
      onChange(update);
      setLocalError('');
    } catch (failure) {
      setLocalError((failure as Error).message);
    }
  };
  return <section className="space-y-4 rounded-md border border-border bg-card p-4" data-testid="campaign-finance">
    <div>
      <h3 className="font-semibold">Keuangan talent dan insight</h3>
      <p className="text-sm text-muted-foreground">{hq ? 'Fee Creator terpisah dari penawaran client, biaya marketing, dan benefit produk non-cash.' : 'Fee kamu terpisah dari benefit produk non-cash.'}</p>
    </div>
    {localError && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{localError}</p>}
    <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
      <div className="rounded-md border border-border/70 bg-background/60 p-2.5">
        <dt className="text-xs text-muted-foreground">Fee cash Creator</dt>
        <dd className="mt-0.5 font-semibold">{showSowHint ? `Acuan SOW ${money(sowFee)}` : money(finance.feeAmount)}</dd>
        {showSowHint && <p className="mt-0.5 text-xs text-muted-foreground">Nominal per talent belum ditetapkan HQ.</p>}
      </div>
      {hq && <div className="rounded-md border border-border/70 bg-background/60 p-2.5"><dt className="text-xs text-muted-foreground">Biaya marketing internal</dt><dd className="mt-0.5 font-semibold">{money(finance.marketingAmount)}</dd></div>}
      <div className="rounded-md border border-border/70 bg-background/60 p-2.5"><dt className="text-xs text-muted-foreground">Benefit produk non-cash</dt><dd className="mt-0.5 font-semibold">{money(finance.productBenefitAmount)}</dd></div>
      <div className="rounded-md border border-border/70 bg-background/60 p-2.5"><dt className="text-xs text-muted-foreground">Cash sudah dibayar</dt><dd className="mt-0.5 font-semibold">{money(totalPaid(finance))}</dd></div>
      <div className="rounded-md border border-border/70 bg-background/60 p-2.5"><dt className="text-xs text-muted-foreground">Sisa payout</dt><dd className="mt-0.5 font-semibold">{money(finance.feeAmount - totalPaid(finance))}</dd></div>
      <div className="rounded-md border border-border/70 bg-background/60 p-2.5"><dt className="text-xs text-muted-foreground">Status payout</dt><dd className="mt-0.5 font-semibold" data-testid="campaign-payout-status">{statusLabels[payoutStatus(finance)]}</dd></div>
    </dl>
    {hq && <div className="space-y-3 rounded-md border border-border p-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">{(['feeAmount', 'marketingAmount', 'productBenefitAmount'] as const).map(key => <label key={key} className="block min-w-0 space-y-1 text-sm">{key === 'feeAmount' ? 'Fee cash Creator (Rp)' : key === 'marketingAmount' ? 'Marketing (Rp)' : 'Benefit non-cash (Rp)'}<Input className="w-full min-w-0" type="number" min="0" step="1" aria-label={key} value={amounts[key]} onChange={event => { const value = Number(event.target.value); setAmounts(current => ({ ...current, [key]: value })); }}/></label>)}</div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => run(latest => configureFinance(latest, actor, amounts))}>Simpan nominal talent</Button>
        {showSowHint && <Button type="button" variant="ghost" size="sm" onClick={() => setAmounts(current => ({ ...current, feeAmount: sowFee }))}>Gunakan acuan SOW ({money(sowFee)})</Button>}
      </div>
    </div>}
    {!finance.requested && <div className="space-y-1 rounded-md border border-border p-3 text-sm" data-testid="payment-gate">
      <p className="font-medium">Syarat pengajuan payout</p>
      {Object.keys(paymentGateLabels).map(key => <p key={key}>{gate.missing.includes(key) ? '○' : '✓'} {paymentGateLabels[key]}</p>)}
    </div>}
    {actor.product === 'creator' && actor.id === assignment.creatorId && !finance.requested && finance.feeAmount > totalPaid(finance) && <Button disabled={!gate.open} title={gate.open ? undefined : 'Lengkapi syarat pengajuan payout lebih dulu.'} onClick={() => run(latest => requestPayout(latest, actor, `request-${assignment.id}`))}>Ajukan payout</Button>}
    {hq && finance.requested && payoutStatus(finance) !== 'paid' && <div className="space-y-3 rounded-md border border-border p-3">
      <Button variant="outline" onClick={() => run(latest => processPayout(latest, actor))}>Tandai payout diproses</Button>
      <p className="text-sm text-muted-foreground">Diajukan/diproses tidak menambah cash dibayar. Catat nominal, tanggal, dan referensi bukti secara eksplisit.</p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="block min-w-0 text-sm">Nominal payout (Rp)<Input className="mt-1 w-full min-w-0" aria-label="Nominal payout" type="number" min="1" step="1" value={payment.amount} onChange={event => setPayment(value => ({ ...value, amount: Number(event.target.value) }))}/></label>
        <label className="block min-w-0 text-sm">Tanggal payout<Input className="mt-1 w-full min-w-0" aria-label="Tanggal payout" type="date" value={payment.paidAt} onChange={event => setPayment(value => ({ ...value, paidAt: event.target.value }))}/></label>
        <label className="block min-w-0 text-sm">Referensi bukti payout<Input className="mt-1 w-full min-w-0" aria-label="Bukti payout" value={payment.evidence} onChange={event => setPayment(value => ({ ...value, evidence: event.target.value }))} placeholder="Nomor transaksi / referensi transfer"/></label>
      </div>
      <div className="flex flex-wrap gap-2"><Button onClick={() => run(latest => recordPayout(latest, actor, payment))}>Catat payout</Button><Button variant="outline" onClick={() => setPayment({ id: crypto.randomUUID(), amount: 0, paidAt: todayWIB(), evidence: '' })}>Pembayaran baru</Button></div>
    </div>}
    {finance.payments.length > 0 && <div className="space-y-2"><h4 className="font-medium">Riwayat cash payout</h4>{finance.payments.map(item => <p key={item.id} className="break-words text-sm">{item.paidAt} · {money(item.amount)} · Bukti: {item.evidence}</p>)}</div>}
    <h4 className="font-medium">Insight per deliverable</h4>
    {assignment.deliverables.filter(item => item.postingRequired).map(deliverable => <InsightEntry key={deliverable.id} assignment={assignment} deliverable={deliverable} actor={actor} onChange={onChange}/>)}
    {!assignment.deliverables.some(item => item.postingRequired) && <p className="text-sm text-muted-foreground">Output brand tanpa posting tidak mempunyai insight publikasi.</p>}
  </section>;
}

function InsightEntry({ assignment, deliverable, actor, onChange }: { assignment: TalentAssignment; deliverable: CampaignDeliverable; actor: Actor; onChange: Change }) {
  const [snapshotId, setSnapshotId] = useState(() => crypto.randomUUID());
  const [capturedAt, setCapturedAt] = useState(todayWIB);
  const [values, setValues] = useState<Record<typeof metricNames[number], string>>({ likes: '', comments: '', shares: '', saves: '', reposts: '', views: '' });
  const [insightError, setInsightError] = useState('');
  const postedAt = getDeliveryExecution(assignment, deliverable.id).posting?.postedAt;
  const finance = readFinance(assignment), snapshots = finance.insights.filter(item => item.deliverableId === deliverable.id);
  const reminder = insightReminder(postedAt, todayWIB(), snapshots, deliverable.id);
  const normalized = Object.fromEntries(metricNames.map(key => [key, normalizeMetric(values[key], { kind: 'count' })])) as Record<typeof metricNames[number], ReturnType<typeof normalizeMetric>>;
  const metrics = Object.fromEntries(metricNames.map(key => [key, normalized[key].value])) as InsightMetrics;
  const unreadable = metricNames.filter(key => normalized[key].status === 'invalid' || normalized[key].status === 'out_of_range');
  const rewritten = metricNames.filter(key => normalized[key].status === 'normalized');
  const er = unreadable.length ? null : engagementRate(metrics);
  return <div className="space-y-3 rounded-md border border-border p-3" data-testid="campaign-insight">
    <p className="font-medium">{deliverable.title} · {deliverable.platform}</p>
    <p className="text-sm">{postedAt ? `Posting ${postedAt} · Insight H+7: ${reminder.dueAt}${reminder.due ? ' — perlu diambil' : ''}` : 'Belum diposting — insight belum dapat dicatat.'}</p>
    {postedAt && <>
      <label className="block text-sm">Tanggal pengambilan insight<Input aria-label={`Tanggal insight ${deliverable.title}`} type="date" value={capturedAt} onChange={event => setCapturedAt(event.target.value)}/></label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{metricNames.map(key => <label key={key} className="text-sm">{metricLabels[key]}<Input aria-label={`${metricLabels[key]} ${deliverable.title}`} type="text" inputMode="decimal" value={values[key]} onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))} placeholder="Belum tersedia"/></label>)}</div>
      {unreadable.length > 0 && <p role="alert" className="text-sm text-destructive" data-testid="insight-unreadable">Angka tidak terbaca: {unreadable.map(key => metricLabels[key]).join(', ')}. Isi bilangan bulat, boleh memakai pemisah ribuan atau K/M (mis. 1.200 atau 12K).</p>}
      {insightError && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{insightError}</p>}
      {rewritten.length > 0 && <p className="text-sm text-muted-foreground" data-testid="insight-normalized">Dinormalisasi otomatis: {rewritten.map(key => `${metricLabels[key]} ${values[key].trim()} → ${normalized[key].value!.toLocaleString('id-ID')}`).join('; ')}.</p>}
      <p className="text-sm">ER berdasarkan views: {er === null ? 'Belum tersedia' : `${er.toFixed(2)}%`}</p>
      <div className="flex flex-wrap gap-2"><Button disabled={unreadable.length > 0} onClick={() => {
        try {
          onChange(latest => recordInsight(latest, actor, { id: snapshotId, deliverableId: deliverable.id, capturedAt, metrics }));
          setInsightError('');
        } catch (failure) {
          setInsightError((failure as Error).message);
        }
      }}>Simpan snapshot insight</Button><Button variant="outline" onClick={() => { setSnapshotId(crypto.randomUUID()); setCapturedAt(todayWIB()); setInsightError(''); }}>Snapshot baru</Button></div>
    </>}
    {snapshots.map(item => { const rate = engagementRate(item.metrics); return <div key={item.id} className="space-y-1 border-t border-border pt-2 text-sm"><p>{item.capturedAt} · ER views: {rate === null ? 'Belum tersedia' : `${rate.toFixed(2)}%`}</p><p>{metricNames.map(key => `${metricLabels[key]}: ${item.metrics[key] ?? 'Belum tersedia'}`).join(' · ')}</p></div>; })}
    <p className="text-xs text-muted-foreground">ER = (Likes + Comments + Shares + Saves + Reposts) / Views × 100. Snapshot historis tidak ditimpa; kategori performa belum ditentukan.</p>
  </div>;
}
