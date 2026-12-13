import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { focusAction } from '../cineva-shared/focus';
import { Input } from '@/components/ui/input';
import { HotsForm } from '../cineva-shared/HotsForm';
import { JobEditor } from '../cineva-shared/JobEditor';
import { estimateBudget, money, type ProjectType } from '../cineva-shared/model';
import {
  assertCancellationProof,
  brandCancellationOptions,
  cancellationDeciders,
  cancellationReasonLabels,
  cancellationSettlementDays,
  defaultCancellationPolicy,
  defaultKolRateCard,
  estimateKolBudget,
  evaluateProjectCancellation,
} from '../cineva-services/policies';

type EstimatorTab = 'budget' | 'kol' | 'cancellation';

const tabItems: Array<{ id: EstimatorTab; label: string }> = [
  { id: 'budget', label: 'Budget estimator' },
  { id: 'kol', label: 'Estimasi campaign KOL' },
  { id: 'cancellation', label: 'Simulasi pembatalan' },
];

const tierLabels: Record<string, string> = {
  nano: 'Nano (1–9,9K)',
  mikro: 'Mikro (10K–99,9K)',
  makro: 'Makro (100K ke atas)',
};

const parties: Record<string, string> = {
  brand: 'Brand / client',
  crew: 'Kru',
  creator: 'Creator',
};

const toInt = (value: string) => (value.trim() === '' ? 0 : Number(value));
const selectClass =
  'mt-1 block h-10 w-full min-w-0 max-w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function KolEstimatorTab() {
  const [counts, setCounts] = useState<Record<string, string>>({ nano: '0', mikro: '0', makro: '0' });
  let result: ReturnType<typeof estimateKolBudget> | null = null;
  let error = '';
  try {
    result = estimateKolBudget(Object.keys(defaultKolRateCard.tiers).map(tier => ({ tier, count: toInt(counts[tier]) })));
  } catch (reason) {
    error = (reason as Error).message;
  }

  return (
    <Card data-testid="kol-estimate">
      <CardHeader>
        <CardTitle>Estimasi awal campaign KOL</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Acuan awal per tier: Nano Rp300 rb, Mikro Rp700 rb, Makro mulai Rp800 rb. Harga final disepakati per orang sesuai SOW.
        </p>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          {Object.keys(defaultKolRateCard.tiers).map(tier => (
            <label key={tier} className="block min-w-0 space-y-1.5 text-sm font-medium">
              <span>{tierLabels[tier]}</span>
              <Input
                className="min-w-0 w-full max-w-full"
                aria-label={`Jumlah KOL ${tier}`}
                type="number"
                min="0"
                step="1"
                value={counts[tier]}
                onChange={event => setCounts(current => ({ ...current, [tier]: event.target.value }))}
              />
            </label>
          ))}
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {result && (
          <div data-testid="kol-estimate-result" className="rounded-lg border border-border bg-muted/30 p-4">
            <p className="text-xs text-muted-foreground">Perkiraan minimal budget KOL</p>
            <p className="mt-1 text-2xl font-semibold">
              {result.openEnded ? `Mulai dari ${money(result.min)} (tanpa batas atas untuk Makro)` : money(result.min)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Nilai estimasi awal, bukan penawaran resmi.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CancellationSimulatorTab() {
  const [party, setParty] = useState('brand');
  const [kind, setKind] = useState<'campaign' | 'production'>('campaign');
  const [reason, setReason] = useState('');
  const [totalDeal, setTotalDeal] = useState('0');
  const [note, setNote] = useState('');
  const [proofText, setProofText] = useState('');
  const [deposit, setDeposit] = useState('0');
  const [fee, setFee] = useState('0');
  const [product, setProduct] = useState('0');
  const [paid, setPaid] = useState('0');

  const rule = defaultCancellationPolicy.parties[party];
  const reasons = Object.keys(rule.reasons ?? {});
  const activeReason = reason && reasons.includes(reason) ? reason : '';

  let result: ReturnType<typeof evaluateProjectCancellation> | null = null;
  let error = '';
  try {
    result = evaluateProjectCancellation({
      party,
      deposit: toInt(deposit),
      amounts: { totalFee: toInt(fee), amountPaid: toInt(paid) },
      extraCharges: { productReplacement: toInt(product) },
      ...(activeReason ? { reason: activeReason } : {}),
    });
  } catch (failure) {
    error = (failure as Error).message;
  }

  const decider = cancellationDeciders[kind];
  let brandPenalty: number | null = null;
  if (party === 'brand' && !activeReason) {
    try {
      brandPenalty = brandCancellationOptions({ deposit: toInt(deposit), totalDeal: toInt(totalDeal) }).penalty15.total;
    } catch (failure) {
      error ||= (failure as Error).message;
    }
  }

  let proofIssue = '';
  try {
    assertCancellationProof(note, proofText.trim() ? { kind: 'text', text: proofText } : undefined);
  } catch (failure) {
    proofIssue = (failure as Error).message;
  }

  return (
    <Card data-testid="cancellation-simulator">
      <CardHeader>
        <CardTitle>Simulasi pembatalan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block min-w-0 text-sm font-medium">
            Pihak yang membatalkan
            <select
              aria-label="Pihak yang membatalkan"
              className={selectClass}
              value={party}
              onChange={event => {
                setParty(event.target.value);
                setReason('');
              }}
            >
              {Object.keys(parties).map(key => (
                <option key={key} value={key}>{parties[key]}</option>
              ))}
            </select>
          </label>

          <label className="block min-w-0 text-sm font-medium">
            Jenis project
            <select
              aria-label="Jenis project"
              className={selectClass}
              value={kind}
              onChange={event => setKind(event.target.value as 'campaign' | 'production')}
            >
              <option value="campaign">Campaign</option>
              <option value="production">Produksi</option>
            </select>
          </label>

          <label className="block min-w-0 text-sm font-medium">
            Alasan pembatalan
            <select
              aria-label="Alasan pembatalan"
              className={selectClass}
              value={activeReason}
              onChange={event => setReason(event.target.value)}
            >
              <option value="">{party === 'brand' ? 'Tanpa alasan khusus' : 'Sudah menyanggupi, tanpa alasan khusus'}</option>
              {reasons.map(key => (
                <option key={key} value={key}>{cancellationReasonLabels[key]}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block min-w-0 space-y-1.5 text-sm font-medium">
            <span>DP diterima (Rp)</span>
            <Input className="min-w-0 w-full max-w-full" aria-label="DP diterima" type="number" min="0" step="1" value={deposit} onChange={event => setDeposit(event.target.value)} />
          </label>

          {rule.penaltyPercent !== undefined && (
            <label className="block min-w-0 space-y-1.5 text-sm font-medium">
              <span>Total fee yang diterima (Rp)</span>
              <Input className="min-w-0 w-full max-w-full" aria-label="Total fee" type="number" min="0" step="1" value={fee} onChange={event => setFee(event.target.value)} />
            </label>
          )}

          {rule.extraChargeKeys?.length ? (
            <label className="block min-w-0 space-y-1.5 text-sm font-medium">
              <span>Biaya pergantian produk (Rp)</span>
              <Input className="min-w-0 w-full max-w-full" aria-label="Biaya pergantian produk" type="number" min="0" step="1" value={product} onChange={event => setProduct(event.target.value)} />
            </label>
          ) : null}

          {party === 'brand' && !activeReason && (
            <label className="block min-w-0 space-y-1.5 text-sm font-medium">
              <span>Total nilai deal (Rp)</span>
              <Input className="min-w-0 w-full max-w-full" aria-label="Total nilai deal" type="number" min="0" step="1" value={totalDeal} onChange={event => setTotalDeal(event.target.value)} />
            </label>
          )}

          {activeReason === 'force_majeure' && party === 'brand' && (
            <label className="block min-w-0 space-y-1.5 text-sm font-medium">
              <span>Total yang sudah dibayarkan (Rp)</span>
              <Input className="min-w-0 w-full max-w-full" aria-label="Total dibayarkan" type="number" min="0" step="1" value={paid} onChange={event => setPaid(event.target.value)} />
            </label>
          )}
        </div>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <label className="block min-w-0 space-y-1.5 text-sm font-medium">
            <span>Alasan batal (wajib)</span>
            <Input className="min-w-0 w-full max-w-full" aria-label="Alasan batal" value={note} maxLength={2000} onChange={event => setNote(event.target.value)} />
          </label>
          <label className="block min-w-0 space-y-1.5 text-sm font-medium">
            <span>Lampiran alasan (wajib; teks atau keterangan berkas PNG/JPEG)</span>
            <Input className="min-w-0 w-full max-w-full" aria-label="Lampiran alasan" value={proofText} maxLength={2000} onChange={event => setProofText(event.target.value)} />
          </label>
        </div>

        {proofIssue && <p data-testid="cancellation-proof-issue" className="text-sm text-destructive">{proofIssue}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

        {result && (
          <div data-testid="cancellation-result" className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-4 text-sm">
            {result.depositForfeited > 0 && <p>DP hangus: {money(result.depositForfeited)}</p>}
            {result.penalty && <p>Denda {result.penalty.percent}% dari total fee: {money(result.penalty.amount)}</p>}
            {result.extraCharges.productReplacement > 0 && <p>Biaya pergantian produk: {money(result.extraCharges.productReplacement)}</p>}
            {result.refund && <p>Perkiraan pengembalian dana ({result.refund.percent}% dari total dibayarkan): {money(result.refund.amount)}</p>}
            {result.requiresReplacement && <p>Wajib mencarikan pengganti.</p>}
            {brandPenalty !== null ? (
              <div data-testid="brand-options" className="space-y-1">
                <p className="font-semibold">Opsi A, DP hangus: {money(result.total)}</p>
                <p className="font-semibold">Opsi B, denda 15% dari total deal: {money(brandPenalty)}</p>
                <p className="text-xs text-muted-foreground">
                  Opsi konsekuensi (DP hangus atau denda 15% dari total deal) ditentukan oleh PIC/owner sesuai evaluasi pembatalan.
                </p>
              </div>
            ) : (
              <p className="font-semibold">Total konsekuensi: {money(result.total)}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Kewajiban diselesaikan paling lambat {cancellationSettlementDays} hari setelah project selesai.
            </p>
            {activeReason === 'force_majeure' && (
              <p className="text-xs text-muted-foreground">
                Keadaan di luar kendali manusia didiskusikan: biasanya penjadwalan ulang atau pengembalian setengah dari total yang dibayarkan.
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Evaluasi pihak terkait dilakukan oleh {decider.decider}; persetujuan akhir oleh {decider.final}.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function EstimatorView() {
  const [activeTab, setActiveTab] = useState<EstimatorTab>('budget');
  const [result, setResult] = useState<ReturnType<typeof estimateBudget> | null>(null);
  const [type, setType] = useState<ProjectType>('Content Shoot');
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  return (
    <section className="space-y-5 min-w-0" aria-label="Estimator & simulasi">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {/* L6/F4: judul halaman sudah "Budget estimator"; ini hanya label kelompok alat. */}
          <h2 className="text-base font-semibold">Estimator &amp; simulasi</h2>
          <p className="text-sm text-muted-foreground">Hitung estimasi budget produksi, campaign KOL, atau simulasi pembatalan.</p>
        </div>
      </div>

      <div role="tablist" aria-label="Alat estimasi" className="flex flex-wrap gap-2 rounded-lg border border-border bg-muted/40 p-1.5">
        {tabItems.map(item => (
          <Button
            key={item.id}
            role="tab"
            aria-selected={activeTab === item.id}
            size="sm"
            variant={activeTab === item.id ? 'default' : 'ghost'}
            onClick={() => setActiveTab(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {activeTab === 'budget' && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <Card className="min-w-0">
            <CardHeader>
              {/* F4: sebelum ada hasil, fokus = form; setelah dihitung, fokus pindah ke total estimasi. */}
              <CardTitle className={result ? 'text-base' : 'text-2xl sm:text-3xl'}>Isi kebutuhan shoot</CardTitle>
            </CardHeader>
            <CardContent className="[&_select]:block [&_select]:w-full [&_select]:min-w-0 [&_select]:max-w-full">
              <p className="mb-4 text-sm text-muted-foreground">
                Tarif acuan estimasi: crew Rp350.000/orang/hari; gear Rp250.000/unit/hari. Bukan quotation produksi resmi.
              </p>
              <HotsForm
                schema={{
                  title: 'Estimasi',
                  fields: [
                    { name: 'type', label: 'Jenis shoot', type: 'select', required: true, options: ['Campaign', 'Production', 'Content Shoot'] },
                    { name: 'crew', label: 'Jumlah crew', type: 'number', required: true, minnumber: 1, maxnumber: 100 },
                    { name: 'days', label: 'Durasi (hari)', type: 'number', required: true, minnumber: 1, maxnumber: 365 },
                    { name: 'gear', label: 'Unit gear', type: 'number', required: true, minnumber: 0, maxnumber: 100 },
                  ],
                }}
                initialValues={{ type: 'Content Shoot', crew: 2, days: 1, gear: 1 }}
                focusSubmit={!result}
                submitLabel="Hitung estimasi"
                onSubmit={values => {
                  try {
                    const nextType = String(values.type) as ProjectType;
                    setResult(estimateBudget(nextType, Number(values.crew), Number(values.days), Number(values.gear)));
                    setType(nextType);
                    setError('');
                  } catch (failure) {
                    setError((failure as Error).message);
                  }
                }}
              />
              {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle className="text-base">Rincian penawaran</CardTitle>
            </CardHeader>
            <CardContent>
              {result ? (
                <div className="space-y-4" data-testid="estimate-result">
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="rounded-md border border-border p-3">
                      <p className="text-xs text-muted-foreground">Base</p>
                      <p className="mt-1 font-medium tabular-nums">{money(result.base)}</p>
                    </div>
                    <div className="rounded-md border border-border p-3">
                      <p className="text-xs text-muted-foreground">Crew</p>
                      <p className="mt-1 font-medium tabular-nums">{money(result.crew)}</p>
                    </div>
                    <div className="rounded-md border border-border p-3">
                      <p className="text-xs text-muted-foreground">Gear</p>
                      <p className="mt-1 font-medium tabular-nums">{money(result.gear)}</p>
                    </div>
                  </div>
                  <div className="border-t border-border pt-4">
                    <p className="text-xs text-muted-foreground">Total estimasi</p>
                    <p className="text-3xl font-semibold tabular-nums">{money(result.total)}</p>
                  </div>
                  <Button className={focusAction} onClick={() => setOpen(true)}>Gunakan untuk project</Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Isi kebutuhan shoot untuk melihat rincian.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'kol' && <KolEstimatorTab />}
      {activeTab === 'cancellation' && <CancellationSimulatorTab />}

      {open && result && <JobEditor open draft={{ type, fee: result.total }} onClose={() => setOpen(false)} />}
    </section>
  );
}
