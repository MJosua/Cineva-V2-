import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Actor } from '../cineva-inquiries/domain';
import type { Campaign } from './model';
import { assertBudget, type CampaignBudget } from './budgetModel.ts';
import { budgetSummary, type CapStatus } from './budget.ts';

type Change = (update: (row: Campaign) => Campaign) => void;
const rupiah = (value: number | null) => (value === null ? 'belum tersedia' : `${value < 0 ? '−' : ''}Rp${String(Math.abs(Math.round(value))).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`);
const percent = (value: number | null) => (value === null ? 'belum tersedia' : `${value.toFixed(1).replace('.', ',')}%`);
const statusText: Record<CapStatus, string> = { within: 'Di bawah plafon', at_cap: 'Tepat di plafon', over: 'Melebihi plafon' };
const statusMark: Record<CapStatus, string> = { within: '✓', at_cap: '≈', over: '✗' };
const digits = (value: string) => value.replace(/[.\s]/g, '');
const parse = (value: string): number | undefined => (digits(value) === '' ? undefined : /^\d+$/.test(digits(value)) ? Number(digits(value)) : Number.NaN);

/**
 * Budget campaign untuk HQ pemilik: plafon (batas keras) dan realisasi (fee yang disepakati) dua angka berbeda; sisa plafon dan
 * margin terlihat. Creator tidak pernah menerima budget (proyeksi repository membuangnya).
 */
export function BudgetPanel({ campaign, actor, onChange }: { campaign: Campaign; actor: Actor; onChange: Change }) {
  const budget = campaign.budget, summary = budgetSummary(campaign);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    targetTalents: String(budget?.targetTalents ?? ''), clientRate: String(budget?.clientRatePerTalent ?? ''), cap: String(budget?.capAmount ?? ''),
    plannedRate: String(budget?.plannedCreatorRate ?? ''), marketing: Boolean(budget?.countMarketing), product: Boolean(budget?.countProductBenefit),
  });
  if (actor.product !== 'hq') return null;

  const save = () => {
    try {
      const next: CampaignBudget = { targetTalents: parse(form.targetTalents) ?? Number.NaN };
      const clientRate = parse(form.clientRate), cap = parse(form.cap), planned = parse(form.plannedRate);
      if (clientRate !== undefined) next.clientRatePerTalent = clientRate;
      if (cap !== undefined) next.capAmount = cap;
      if (planned !== undefined) next.plannedCreatorRate = planned;
      if (form.marketing) next.countMarketing = true;
      if (form.product) next.countProductBenefit = true;
      assertBudget(next);
      onChange(row => ({ ...row, budget: next }));
      setError(''); setEditing(false);
    } catch (failure) { setError((failure as Error).message); }
  };
  const field = (id: string, label: string, key: 'targetTalents' | 'clientRate' | 'cap' | 'plannedRate', hint?: string) => (
    <div><label htmlFor={`budget-${id}`} className="mb-1 block text-sm font-medium">{label}</label>
      <Input id={`budget-${id}`} inputMode="numeric" value={form[key]} onChange={event => setForm(current => ({ ...current, [key]: event.target.value }))} />
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}</div>
  );

  return (
    <section aria-labelledby="budget-title" className="space-y-3 rounded-md border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="budget-title" className="font-semibold">Budget campaign</h3>
        {!editing && <Button variant="outline" size="sm" onClick={() => setEditing(true)}>{budget ? 'Ubah budget' : 'Atur budget'}</Button>}
      </div>
      {!budget && !editing && <p className="text-sm text-muted-foreground">Belum ada budget. Atur plafon dan jumlah talent agar sisa budget dan margin terlihat.</p>}

      {editing && (
        <form className="space-y-3" onSubmit={event => { event.preventDefault(); save(); }}>
          <div className="grid gap-3 sm:grid-cols-2">
            {field('talents', 'Jumlah talent dicari', 'targetTalents')}
            {field('client-rate', 'Tarif client per talent (Rp)', 'clientRate', 'Dipakai menghitung pendapatan dan margin. Boleh kosong.')}
            {field('cap', 'Plafon budget (Rp)', 'cap', 'Kosongkan untuk memakai tarif client × jumlah talent. Isi bila budget client berbeda, mis. 25.000.000.')}
            {field('planned', 'Alokasi awal per kreator (Rp)', 'plannedRate', 'Dipakai memproyeksikan tarif yang belum di-ACC.')}
          </div>
          <fieldset className="space-y-1"><legend className="text-sm font-medium">Dihitung sebagai biaya Cineva selain fee</legend>
            <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={form.marketing} onChange={event => setForm(current => ({ ...current, marketing: event.target.checked }))} />Anggaran marketing per kreator</label>
            <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={form.product} onChange={event => setForm(current => ({ ...current, product: event.target.checked }))} />Nilai produk (non-tunai)</label>
          </fieldset>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex gap-2"><Button type="submit">Simpan budget</Button><Button type="button" variant="outline" onClick={() => { setEditing(false); setError(''); }}>Batal</Button></div>
        </form>
      )}
      {!editing && error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {summary && !editing && (
        <div className="space-y-3">
          <p className="text-sm"><span aria-hidden>{statusMark[summary.status]} </span><strong>{statusText[summary.status]}</strong>: realisasi {rupiah(summary.committed)} dari plafon {rupiah(summary.cap)} ({percent(summary.utilization)}).</p>
          <div role="progressbar" aria-label="Pemakaian plafon budget" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(summary.utilization))} className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${Math.min(100, summary.utilization)}%` }} /></div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <Item label="Plafon (batas keras)" value={rupiah(summary.cap)} />
            <Item label="Realisasi (fee disepakati)" value={rupiah(summary.committed)} />
            <Item label={summary.remaining < 0 ? 'Melebihi plafon' : 'Sisa plafon'} value={rupiah(Math.abs(summary.remaining))} />
            <Item label="Sudah dibayar" value={rupiah(summary.paid)} />
            <Item label="Talent" value={`${summary.confirmed} dari ${summary.targetTalents} (${summary.openSlots} slot terbuka)`} />
            <Item label="Rata-rata fee per talent" value={rupiah(summary.averageFee)} />
            <Item label="Pendapatan dari client" value={rupiah(summary.clientRevenue)} />
            <Item label="Margin (pendapatan − realisasi)" value={summary.margin === null ? 'belum tersedia' : `${rupiah(summary.margin)} (${percent(summary.marginPercent)})`} />
            <Item label="Alokasi awal × target" value={rupiah(summary.plannedCreatorCost)} />
          </dl>
          {summary.unsetRates > 0 && (
            <p role="status" className="rounded-md border border-border bg-muted p-3 text-sm">
              {summary.unsetRates} talent belum ditetapkan tarifnya, jadi realisasi belum final.
              {summary.projected !== null && <> Proyeksi bila memakai alokasi awal: {rupiah(summary.projected)}{summary.projectedStatus === 'over' ? ', melebihi plafon. Tinjau tarif sebelum di-ACC.' : ', masih di bawah plafon.'}</>}
            </p>
          )}
          <p className="text-xs text-muted-foreground">Margin adalah selisih pendapatan dan fee yang disepakati, bukan laba bersih. {budget?.countMarketing ? 'Marketing dihitung sebagai biaya. ' : 'Marketing tidak dihitung. '}{budget?.countProductBenefit ? 'Nilai produk dihitung sebagai biaya.' : 'Nilai produk tidak dihitung.'}</p>
        </div>
      )}
    </section>
  );
}
const Item = ({ label, value }: { label: string; value: string }) => <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="font-medium">{value}</dd></div>;
