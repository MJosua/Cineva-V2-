import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { AssessmentReport } from '../cineva-campaigns/AssessmentReport';
import { sampleBands, sampleGoals, samplePosts } from '../cineva-campaigns/assessmentSample';
import { budgetCap, creatorPool, handlingFee, type CampaignBudget } from '../cineva-campaigns/budgetModel';
import { gradeCreator } from '../cineva-campaigns/creatorGrade';
import type { CampaignRegionReach } from '../cineva-campaigns/model';
import { stagePlanCalendar, stageWindowState } from '../cineva-campaigns/stages';
import { kolWorkApi } from '../cineva-kol/kolWorkApi';
import { todayWIB, toStagePlan, type WorkCampaign, type WorkCampaignDetail } from '../cineva-kol/kolWorkModel';
import { BrandShell } from './BrandShell';

interface ApprovalItem {
  id: string;
  campaignTitle: string;
  creatorAlias: string;
  deliverableTitle: string;
  platform: string;
  draftVersion: number;
  draftUrl: string;
  clientStatus: 'pending' | 'approved' | 'revision_requested';
  ownerStatus: 'pending' | 'approved';
  note: string;
}

const SAMPLE_BUDGET: CampaignBudget = {
  targetTalents: 20,
  capAmount: 4_000_000,
  adminFeePerTalent: 35_000,
};

const SAMPLE_REGION_REACH: CampaignRegionReach[] = [
  { region: 'Bandung & Sekitarnya', province: 'Jawa Barat', creators: 8, posts: 12, views: 14_200, note: 'Vapestore tier-1 & komunitas pod' },
  { region: 'Jabodetabek', province: 'DKI & Sekitar', creators: 10, posts: 18, views: 22_800, note: 'Lifestyle, desk-to-gym & commuter' },
  { region: 'Surabaya & Malang', province: 'Jawa Timur', creators: 5, posts: 8, views: 9_400, note: 'Komunitas vape & reviewer lokal' },
  { region: 'Yogyakarta & Semarang', province: 'Jawa Tengah / DIY', creators: 4, posts: 6, views: 6_100, note: 'Kreator kampus & OOTD 18+' },
  { region: 'Denpasar & Badung', province: 'Bali', creators: 3, posts: 5, views: 5_300, note: 'Active lifestyle & beach club' },
  { region: 'Medan', province: 'Sumatera Utara', creators: 2, posts: 3, views: 3_100, note: 'Ekspansi vapestore regional' },
];

const INITIAL_APPROVALS: ApprovalItem[] = [
  {
    id: 'apr-1',
    campaignTitle: 'Vape Liquid Sugoi [ICE SERIES]',
    creatorAlias: 'Kreator 01',
    deliverableTitle: '1x Reels Instagram',
    platform: 'Instagram',
    draftVersion: 2,
    draftUrl: 'https://drive.example.test/brand-preview/kreator-01-v2',
    clientStatus: 'pending',
    ownerStatus: 'approved',
    note: '',
  },
  {
    id: 'apr-2',
    campaignTitle: 'Vape Liquid Sugoi [ICE SERIES]',
    creatorAlias: 'Kreator 02',
    deliverableTitle: '1x TikTok Video',
    platform: 'TikTok',
    draftVersion: 1,
    draftUrl: 'https://drive.example.test/brand-preview/kreator-02-v1',
    clientStatus: 'approved',
    ownerStatus: 'pending',
    note: '',
  },
];

const rupiah = (value: number | null) =>
  value === null ? 'belum tersedia' : `Rp${String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

/**
 * Closed Brand/Client Portal (/brand/*):
 * - Read-only web view for campaign progress, RAB projection, and AssessmentReport (zero download/export buttons).
 * - Dual approval cues (Brand/Client + Owner Cineva) with mandatory revision reason.
 * - Hides KOL PII (address, WhatsApp, bank) and HQ internal margin formulas.
 */
export default function BrandPortalApp() {
  const [campaigns, setCampaigns] = useState<WorkCampaign[]>([]);
  const [activeDetail, setActiveDetail] = useState<WorkCampaignDetail | null>(null);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);

  useEffect(() => {
    const controller = new AbortController();
    kolWorkApi
      .listCampaigns(controller.signal)
      .then(page => {
        if (controller.signal.aborted) return;
        setCampaigns(page.items);
        if (page.items[0]) {
          void kolWorkApi
            .getCampaign(page.items[0].id, controller.signal)
            .then(detail => {
              if (!controller.signal.aborted) setActiveDetail(detail);
            })
            .catch(() => undefined);
        }
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  return (
    <BrandShell>
      <Routes>
        <Route index element={<BrandOverview campaigns={campaigns} activeDetail={activeDetail} approvals={approvals} />} />
        <Route path="approvals" element={<BrandApprovals approvals={approvals} setApprovals={setApprovals} />} />
        <Route path="reports" element={<BrandReports />} />
        <Route path="*" element={<Navigate to="/brand" replace />} />
      </Routes>
    </BrandShell>
  );
}

function BrandOverview({
  campaigns,
  activeDetail,
  approvals,
}: {
  campaigns: WorkCampaign[];
  activeDetail: WorkCampaignDetail | null;
  approvals: ApprovalItem[];
}) {
  const today = todayWIB();
  const stagePlan = toStagePlan(activeDetail?.stagePlan);
  const activeStageText = useMemo(() => {
    if (!stagePlan) return 'Menunggu jadwal tahap dari PIC Campaign';
    try {
      const cal = stagePlanCalendar(stagePlan);
      const open = cal.filter(s => stageWindowState(cal, s.key, today).open);
      return open.length ? `Tahap aktif: ${open.map(s => s.label).join(', ')}` : 'Di luar jendela tahap aktif';
    } catch {
      return 'Jadwal tahap belum tersedia';
    }
  }, [stagePlan, today]);

  const totalViews = samplePosts.reduce((sum, p) => sum + (p.views ?? 0), 0);
  const totalInteractions = samplePosts.reduce(
    (sum, p) => sum + (p.likes ?? 0) + (p.comments ?? 0) + (p.shares ?? 0) + (p.saves ?? 0) + (p.reposts ?? 0),
    0,
  );
  const pendingClientApprovals = approvals.filter(a => a.clientStatus === 'pending').length;

  const cap = budgetCap(SAMPLE_BUDGET);
  const handling = handlingFee(SAMPLE_BUDGET);
  const kolPool = creatorPool(SAMPLE_BUDGET);

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
        Portal Brand tertutup (hanya baca web, tanpa tombol unduh). Data budget RAB &amp; agregasi insight live menunggu persetujuan skema E1/E2 dan target C1.
      </div>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Ringkasan Campaign Brand</h1>
        <p className="mt-1 text-sm text-muted-foreground">Pantau progres campaign, persetujuan dua lapis, dan ringkasan RAB secara read-only.</p>
      </header>

      {/* 4-KPI Summary Strip */}
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="KPI Campaign Brand">
        <KpiCard label="Posting Tayang" value={String(samplePosts.length)} hint="Dari snapshot campaign" />
        <KpiCard label="Total Views" value={totalViews.toLocaleString('id-ID')} hint="Akumulasi tayang" />
        <KpiCard label="Total Interaksi" value={totalInteractions.toLocaleString('id-ID')} hint="Like, komentar, share, save" />
        <KpiCard label="Menunggu ACC Brand" value={String(pendingClientApprovals)} hint="Persetujuan dua lapis" />
      </dl>

      {/* Campaign Progress Cards */}
      <section className="space-y-3" aria-label="Progres campaign">
        <h2 className="text-base font-semibold">Progres Campaign</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {(campaigns.length > 0
            ? campaigns
            : [{ id: 'preview-1', title: 'Vape Liquid Sugoi [ICE SERIES]', brand: 'Vape Liquid Sugoi' }]
          ).map(item => (
            <Card key={item.id} data-cineva-surface="summary">
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">{item.title}</h3>
                    <p className="text-xs text-muted-foreground">{item.brand}</p>
                  </div>
                  <Badge variant="secondary">Aktif (WIB)</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{activeStageText}</p>
                <p className="text-xs text-muted-foreground">
                  Identitas kreator ditampilkan sebagai alias (tanpa data pribadi/kontak KOL).
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Regional Reach for Vape Content (18+, Read-Only) */}
      <section className="space-y-3" aria-label="Jangkauan wilayah konten">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold">Jangkauan Wilayah Konten (Khusus Vape / 18+)</h2>
            <p className="text-xs text-muted-foreground">
              Sebaran wilayah tayang dan target audiens per kota; diperbarui oleh PIC Cineva saat campaign berjalan.
            </p>
          </div>
          <Badge variant="outline">{SAMPLE_REGION_REACH.length} wilayah aktif</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(() => {
            const maxPosts = Math.max(1, ...SAMPLE_REGION_REACH.map(r => r.posts));
            return SAMPLE_REGION_REACH.map(region => {
              const pct = Math.round((region.posts / maxPosts) * 100);
              return (
                <Card key={region.region} data-cineva-surface="summary">
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">{region.region}</h3>
                        {region.province && <p className="text-xs text-muted-foreground">{region.province}</p>}
                      </div>
                      <Badge variant="secondary">{region.posts} post</Badge>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{region.creators} kreator (alias)</span>
                      <span>{region.views ? `${region.views.toLocaleString('id-ID')} views` : 'Menunggu insight'}</span>
                    </div>
                    {region.note && <p className="text-xs text-muted-foreground">{region.note}</p>}
                  </CardContent>
                </Card>
              );
            });
          })()}
        </div>
      </section>

      {/* Read-Only Web RAB Projection (No HQ internal margin, no downloads) */}
      <section className="space-y-3" aria-label="Ringkasan RAB read-only">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Ringkasan RAB (Hanya Baca Web)</h2>
          <Badge variant="outline">Tanpa unduhan</Badge>
        </div>
        <Card>
          <CardContent className="space-y-3 p-4">
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-muted-foreground">Plafon Budget Client</dt>
                <dd className="text-base font-semibold">{rupiah(cap)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Biaya Penanganan / Admin</dt>
                <dd className="text-base font-semibold">{rupiah(handling)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Alokasi Anggaran KOL</dt>
                <dd className="text-base font-semibold">{rupiah(kolPool)}</dd>
              </div>
            </dl>
            <p className="text-xs text-muted-foreground">
              RAB hanya ditampilkan di web tanpa fitur ekspor/unduhan. Dokumen resmi dikirim terpisah setelah ACC final.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function BrandApprovals({
  approvals,
  setApprovals,
}: {
  approvals: ApprovalItem[];
  setApprovals: React.Dispatch<React.SetStateAction<ApprovalItem[]>>;
}) {
  const [params] = useSearchParams();
  const campaignFilter = params.get('campaign');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const decide = (id: string, decision: 'approved' | 'revision_requested') => {
    const note = (notes[id] ?? '').trim();
    if (decision === 'revision_requested' && !note) {
      setError('Alasan revisi wajib diisi sebelum meminta revisi draft.');
      return;
    }
    setError('');
    setApprovals(list =>
      list.map(item => (item.id === id ? { ...item, clientStatus: decision, note } : item)),
    );
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Approval Draft (Dua Lapis)</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Setiap draft memerlukan <strong>Persetujuan Client (Brand)</strong> dan <strong>Kesepakatan Owner Cineva</strong> sebelum lanjut ke tahap posting.
          {campaignFilter ? ` Filter campaign: ${campaignFilter}` : ''}
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {approvals.map(item => {
          const bothApproved = item.clientStatus === 'approved' && item.ownerStatus === 'approved';
          return (
            <Card key={item.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">
                      {item.creatorAlias} · {item.deliverableTitle}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {item.campaignTitle} · {item.platform} · Draft v{item.draftVersion}
                    </p>
                  </div>
                  <Badge variant={bothApproved ? 'default' : 'secondary'}>
                    {bothApproved
                      ? 'Disetujui Keduanya'
                      : item.clientStatus === 'pending'
                        ? 'Menunggu Brand'
                        : item.ownerStatus === 'pending'
                          ? 'Menunggu Owner Cineva'
                          : 'Perlu Revisi'}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge variant={item.clientStatus === 'approved' ? 'default' : 'outline'}>
                    Brand (Client):{' '}
                    {item.clientStatus === 'approved'
                      ? 'Disetujui'
                      : item.clientStatus === 'revision_requested'
                        ? 'Minta Revisi'
                        : 'Menunggu'}
                  </Badge>
                  <Badge variant={item.ownerStatus === 'approved' ? 'default' : 'outline'}>
                    Owner Cineva: {item.ownerStatus === 'approved' ? 'Disetujui' : 'Menunggu'}
                  </Badge>
                </div>

                <p className="text-sm">
                  Pratinjau tautan:{' '}
                  <a href={item.draftUrl} target="_blank" rel="noreferrer" className="text-primary underline">
                    {item.draftUrl}
                  </a>
                </p>

                {item.note && (
                  <p className="rounded-md border border-border bg-muted/40 p-2 text-xs">
                    Catatan Brand: {item.note}
                  </p>
                )}

                {item.clientStatus === 'pending' && (
                  <div className="space-y-2 border-t border-border pt-3">
                    <label className="block text-xs font-medium" htmlFor={`brand-note-${item.id}`}>
                      Catatan approval / alasan revisi (wajib jika minta revisi)
                    </label>
                    <Textarea
                      id={`brand-note-${item.id}`}
                      value={notes[item.id] ?? ''}
                      onChange={e => setNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                      placeholder="Tulis catatan untuk tim Cineva..."
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" className="min-h-[44px]" onClick={() => decide(item.id, 'approved')}>
                        Setujui (Client)
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-[44px]"
                        onClick={() => decide(item.id, 'revision_requested')}
                      >
                        Minta Revisi
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function BrandReports() {
  const gradeSample = useMemo(
    () =>
      gradeCreator(
        samplePosts.map(p => {
          if (!p.views) return null;
          const interactions = (p.likes ?? 0) + (p.comments ?? 0) + (p.shares ?? 0) + (p.saves ?? 0) + (p.reposts ?? 0);
          return (interactions / p.views) * 100;
        }),
      ),
    [],
  );

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
        Laporan web hanya baca (tanpa tombol unduh). Agregasi <code>t_cineva_insight_snapshot</code> &amp; ambang grade C2 menunggu konfirmasi target campaign (C1/C2).
      </div>

      <AssessmentReport
        preview
        title="Assessment Vape Liquid Sugoi [ICE SERIES]"
        brand="Vape Liquid Sugoi"
        objective="Brand awareness & engagement"
        posts={samplePosts}
        goals={sampleGoals}
        bands={sampleBands}
      />

      <section className="grid gap-4 md:grid-cols-2" aria-label="Ringkasan grade dan rekap 14 hari">
        <Card>
          <CardContent className="space-y-2 p-4">
            <h2 className="text-base font-semibold">Grade Performa Creator (Pratinjau)</h2>
            <p className="text-sm">
              Rata-rata ER ({gradeSample.posts} post):{' '}
              <strong>{gradeSample.er !== null ? `${gradeSample.er.toFixed(2)}%` : 'belum tersedia'}</strong> · Grade:{' '}
              <Badge variant="secondary">{gradeSample.grade ?? 'Belum cukup data'}</Badge>
            </p>
            <p className="text-xs text-muted-foreground">
              Skala acuan: Premium ≥ 7%, A ≥ 5%, B ≥ 3%, C &lt; 3% (menunggu konfirmasi final C2).
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-4">
            <h2 className="text-base font-semibold">Rekap 14 Hari Kerja (Hanya Baca)</h2>
            <p className="text-sm text-muted-foreground">
              Rekap final pasca-campaign mencakup performa akun, hasil konten, dan umpan balik kerja sama lanjutan.
            </p>
            <p className="text-xs text-muted-foreground">
              Pembayaran klien diproses dalam 14 hari kerja (Senin–Kamis) setelah rekap &amp; invoice di-ACC.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function KpiCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-md border border-border bg-card p-3" data-cineva-surface="summary">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
      <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
