import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Layers, BriefcaseBusiness, Clock, Sparkles } from 'lucide-react';
import { createAppStorage } from '@hots/app-core';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AppLayout } from '@/components/layout/AppLayout';
import { cn } from '@/lib/utils';
import { ReferenceAccounts } from '../cineva-reference/ReferenceAccounts';
import { StudioPreview } from '../content-studio/Studio';
import { ServiceDesk } from '../cineva-inquiries/ServiceDesk';
import { CampaignSourceDesk } from '../cineva-campaigns/CampaignSourceDesk';
import { campaignRepository } from '../cineva-campaigns/repository';
import { PlansMock } from '../cineva-hq/PlansMock';
import { ExecutionPanel } from '../cineva-campaigns/ExecutionPanel';
import { FinancePanel } from '../cineva-campaigns/FinancePanel';
import { AssessmentReport } from '../cineva-campaigns/AssessmentReport';
import { sampleBands, sampleGoals, samplePosts } from '../cineva-campaigns/assessmentSample';
import type { Actor } from '../cineva-inquiries/domain';
import { demoIdentities } from '../cineva-inquiries/repository';
import { createDummyRepository } from './dummyRepository';
import { WorkspaceProvider, useWorkspace } from './WorkspaceContext';
import { ProductSidebar } from './ProductSidebar';
import { CinevaBottomNav, getPrimaryNav } from './CinevaBottomNav';
import { PageActions, PageActionsProvider } from './PageActions';
import { NextStepCard } from './NextStepCard';
import { focusAction } from './focus';
import { HeaderActions } from './HeaderActions';
import { ScreenTabs } from './ScreenTabs';
import { AccountMenu, ReminderBell } from '../creator-space/CreatorHeader';
import { productNavigation } from './navigation';
import { SummaryCards } from './SummaryCards';
import { JobCards } from './JobCards';
import { JobDetail } from './JobDetail';
import { CalendarView } from './CalendarView';
import { ClientsView } from '../cineva-hq/ClientsView';
import { EstimatorView } from '../cineva-hq/EstimatorView';
import {
  AssistantView,
  CreatorGreeting,
  NextScheduleCard,
  PaymentsView,
  RemindersView,
  SubscriptionView,
} from '../creator-space/CreatorViews';
import { financials, money, type CinevaRepository, type Product } from './model';

const dummyRepository = createDummyRepository();
const identityStorage = createAppStorage('cineva_demo_identity_v1');

export function CinevaProgram({
  basePath = '/cineva',
  repository = dummyRepository,
  headerExtras,
}: {
  basePath?: string;
  repository?: CinevaRepository;
  /** Aksi tambahan di kanan header (mis. tombol tema pada preview). */
  headerExtras?: ReactNode;
}) {
  const location = useLocation();
  const [product, screen = 'dashboard'] = location.pathname
    .slice(basePath.length)
    .split('/')
    .filter(Boolean);
  const [identities, setIdentities] = useState(() => {
    const saved = identityStorage.get<{ hq: string; creator: string }>('selected');
    return {
      hq: saved && demoIdentities.hq.includes(saved.hq) ? saved.hq : 'hq-1',
      creator: saved && demoIdentities.creator.includes(saved.creator) ? saved.creator : 'creator-1',
    };
  });

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  const activeProduct: Product = product === 'creator' ? 'creator' : 'hq';
  const actor: Actor = { product: activeProduct, id: identities[activeProduct] };
  const activeRepository = useMemo(
    () => (actor.id.endsWith('-1') ? repository : createDummyRepository(`cineva_dummy_v1_${actor.id}`)),
    [actor.id, repository]
  );

  const onIdentityChange = (id: string) => {
    if (!demoIdentities[activeProduct].includes(id)) return;
    setIdentities((current) => {
      const next = { ...current, [activeProduct]: id };
      identityStorage.set('selected', next);
      return next;
    });
  };

  if (product !== 'hq' && product !== 'creator') {
    return <Navigate to={`${basePath}/hq/dashboard`} replace />;
  }

  return (
    <WorkspaceProvider key={actor.id} product={product} repository={activeRepository}>
      <AppLayout
        sidebar={<ProductSidebar product={product} basePath={basePath} />}
        headerTitle={product === 'hq' ? 'Cineva HQ' : 'Cineva Creator Space'}
        headerSubtitle={product === 'hq' ? 'Internal Operations Workspace' : 'Creator Collaboration Workspace'}
        offline
      >
        <WorkspaceScreen
          product={product}
          screen={screen}
          basePath={basePath}
          actor={actor}
          onIdentityChange={onIdentityChange}
          hasBottomNav={getPrimaryNav(product).length > 0}
          headerExtras={headerExtras}
        />
        <CinevaBottomNav product={product} basePath={basePath} />
      </AppLayout>
    </WorkspaceProvider>
  );
}

function WorkspaceScreen({
  product,
  screen,
  basePath,
  actor,
  onIdentityChange,
  hasBottomNav = false,
  headerExtras,
}: {
  product: Product;
  screen: string;
  basePath: string;
  actor: Actor;
  onIdentityChange: (id: string) => void;
  hasBottomNav?: boolean;
  headerExtras?: ReactNode;
}) {
  const location = useLocation();
  const { data, loading, busy, error, notice, reset } = useWorkspace();
  const [selected, setSelected] = useState<string | null>(null);
  const [actionsSlot, setActionsSlot] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [location.pathname]);

  const hqMonitoring = useMemo(() => {
    const empty: {
      activeCampaigns: number;
      pendingQc: number;
      qcCampaign: { id: string; title: string } | null;
    } = { activeCampaigns: 0, pendingQc: 0, qcCampaign: null };
    if (product !== 'hq') return empty;
    try {
      const campaigns = campaignRepository.getCampaigns(actor);
      let pendingQc = 0;
      let qcCampaign: { id: string; title: string } | null = null;
      let qcCampaignCount = 0;
      for (const campaign of campaigns) {
        let campaignPending = 0;
        for (const assignment of campaign.assignments) {
          const deliveries = Object.values(assignment.execution?.deliverables ?? {});
          for (const delivery of deliveries) {
            if (delivery.status === 'submitted') campaignPending += 1;
          }
          const storyline = assignment.workflow?.storyline;
          if (storyline && storyline.submissions.length > 0) {
            const latestVersion = storyline.submissions[storyline.submissions.length - 1].version;
            const reviewed = storyline.reviews.some((rev) => rev.version === latestVersion);
            if (!reviewed) campaignPending += 1;
          }
        }
        pendingQc += campaignPending;
        if (campaignPending > qcCampaignCount) {
          qcCampaignCount = campaignPending;
          qcCampaign = { id: campaign.id, title: campaign.title };
        }
      }
      return { activeCampaigns: campaigns.length, pendingQc, qcCampaign };
    } catch {
      return empty;
    }
  }, [product, actor]);

  const base = `${basePath}/${product}`;
  const headerActions = (
    <HeaderActions>
      {product === 'creator' && <ReminderBell base={base} onSelect={(job) => setSelected(job.id)} />}
      {product === 'creator' && <AccountMenu base={base} />}
      {headerExtras}
    </HeaderActions>
  );

  const bottomPad = hasBottomNav ? 'pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0' : '';

  if (loading)
    return (
      <div role="status" aria-live="polite" className={cn('space-y-3', bottomPad)}>
        {headerActions}
        <span className="sr-only">Memuat workspace...</span>
        <div className="h-24 animate-pulse rounded-md bg-muted" />
        <div className="h-24 animate-pulse rounded-md bg-muted" />
        <div className="h-24 animate-pulse rounded-md bg-muted" />
      </div>
    );
  if (!data)
    return (
      <div className={cn('space-y-3', bottomPad)}>
        {headerActions}
        <p role="alert">{error || 'Workspace tidak tersedia.'}</p>
        <Button onClick={() => window.location.reload()}>Coba lagi</Button>
      </div>
    );

  const qcLink = `${basePath}/hq/campaigns?tab=talent&filter=qc${
    hqMonitoring.qcCampaign ? `&campaign=${encodeURIComponent(hqMonitoring.qcCampaign.id)}` : ''
  }`;
  const title = productNavigation[product].find((item) => item.key === screen)?.label;
  const activeJobsCount = data.jobs.filter((j) => !j.archived && j.status !== 'done').length;
  const unpaidJobsCount = data.jobs.filter((j) => !j.archived && j.paid < j.fee).length;
  // 3C/V8: uang ditampilkan sebagai Rupiah, bukan jumlah job (angka Rp lebih bermakna dan memicu tindakan).
  const unpaidAmount = financials(data.jobs.filter((j) => !j.archived)).unpaid;

  return (
    <PageActionsProvider value={actionsSlot}>
    {headerActions}
    <div
      className={cn('w-full max-w-none space-y-5 text-foreground', bottomPad)}
      data-testid={`workspace-${product}`}
    >
      {/* Identitas produk sudah ada di header aplikasi; di sini cukup judul halaman (tanpa pita kosong di kanan). */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* F4: judul halaman = orientasi, bukan titik fokus; dibuat setara 24px agar kartu langkah berikutnya yang dominan. */}
        <h1 className="text-lg font-semibold tracking-tight sm:text-xl">{title ?? 'Halaman tidak ditemukan'}</h1>
        {/* Slot aksi halaman (L3): diisi layar lewat <PageActions>; hilang bila kosong. */}
        <div ref={setActionsSlot} className="flex w-full flex-wrap items-center gap-2 empty:hidden sm:w-auto" />
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      )}

      {screen === 'dashboard' && (
        <section className="space-y-4" aria-label="Ringkasan dashboard">
          {/* F4/F5: kartu "langkah berikutnya" adalah titik fokus dashboard (menggantikan kartu sapaan/slogan). */}
          {product === 'creator' && <CreatorGreeting />}
          {product === 'creator' && <NextScheduleCard onSelect={(job) => setSelected(job.id)} />}
          {product === 'hq' &&
            (hqMonitoring.pendingQc > 0 ? (
              <NextStepCard
                testId="hq-next-step"
                eyebrow="Langkah berikutnya · QC"
                title={`${hqMonitoring.pendingQc} kiriman menunggu QC`}
                detail={hqMonitoring.qcCampaign ? `Terbanyak di ${hqMonitoring.qcCampaign.title}` : undefined}
                action={
                  <Button asChild className={`min-h-11 ${focusAction}`}>
                    <Link to={qcLink}>Buka antrean QC</Link>
                  </Button>
                }
              />
            ) : (
              <NextStepCard
                testId="hq-next-step"
                eyebrow="Langkah berikutnya"
                title="Tidak ada antrean QC"
                detail={`${hqMonitoring.activeCampaigns} campaign berjalan di Campaign Operations.`}
                action={
                  <Button asChild className={`min-h-11 ${focusAction}`}>
                    <Link to={`${basePath}/hq/campaigns`}>Buka Campaign Operations</Link>
                  </Button>
                }
              />
            ))}

          {product === 'hq' && (
            <div
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4"
              data-testid="hq-team-monitoring"
              data-cineva-surface="summary"
            >
              <Card className="min-w-0">
                <CardContent className="p-3 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <p className="text-xs font-medium leading-tight sm:truncate sm:text-sm">Campaign aktif</p>
                    <Layers className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight sm:mt-3 sm:text-2xl">
                    {hqMonitoring.activeCampaigns}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Berjalan di Campaign Operations</p>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardContent className="p-3 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <p className="text-xs font-medium leading-tight sm:truncate sm:text-sm">Job aktif</p>
                    <BriefcaseBusiness className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight sm:mt-3 sm:text-2xl">
                    {activeJobsCount}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Berjalan &amp; menunggu pembayaran</p>
                </CardContent>
              </Card>
              <Card className="col-span-2 min-w-0 sm:col-span-1" data-highlight={unpaidJobsCount > 0 ? 'true' : undefined}>
                <CardContent className="p-3 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <p className="text-xs font-medium leading-tight sm:truncate sm:text-sm">Sisa pembayaran</p>
                    <Clock className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
                  </div>
                  <p
                    className="mt-2 whitespace-nowrap text-xl font-semibold tabular-nums tracking-tight sm:mt-3 sm:text-2xl"
                    data-testid="hq-unpaid-amount"
                  >
                    {money(unpaidAmount)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {unpaidJobsCount} job perlu pelunasan fee cash
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {product === 'hq' ? (
            <details className="rounded-lg border border-border">
              <summary className="flex min-h-11 cursor-pointer items-center px-4 font-medium">
                Ringkasan keuangan
              </summary>
              <div className="p-4 pt-0">
                <SummaryCards jobs={data.jobs} />
              </div>
            </details>
          ) : (
            <SummaryCards jobs={data.jobs} />
          )}
          <JobCards onSelect={(job) => setSelected(job.id)} />
        </section>
      )}

      {screen === 'reference' && product === 'creator' && <ReferenceAccounts basePath={basePath} />}
      {screen === 'studio' && <StudioPreview actor={actor} />}
      {product === 'creator' && ['jobs', 'archive'].includes(screen) && (
        <PageActions>
          <ScreenTabs
            label="Status kolaborasi"
            tabs={[
              { to: `${base}/jobs`, label: 'Aktif' },
              { to: `${base}/archive`, label: 'Arsip selesai' },
            ]}
          />
          <Button asChild variant="outline" className="min-h-11 sm:min-h-9">
            <Link to={`${base}/assistant`}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Cineva Assistant
            </Link>
          </Button>
        </PageActions>
      )}
      {product === 'creator' && ['services', 'support'].includes(screen) && (
        <PageActions>
          <ScreenTabs
            label="Bagian bantuan"
            tabs={[
              { to: `${base}/services`, label: 'Layanan Cineva' },
              { to: `${base}/support`, label: 'Bantuan & CS' },
            ]}
          />
        </PageActions>
      )}
      {['projects', 'jobs', 'archive'].includes(screen) && (
        <JobCards standalone archived={screen === 'archive'} onSelect={(job) => setSelected(job.id)} />
      )}
      {screen === 'clients' && product === 'hq' && <ClientsView />}
      {screen === 'estimator' && product === 'hq' && <EstimatorView />}
      {['services', 'support'].includes(screen) && (
        <ServiceDesk
          actor={actor}
          onIdentityChange={onIdentityChange}
          supportOnly={screen === 'support'}
        />
      )}
      {screen === 'plans' && product === 'hq' && <PlansMock />}
      {screen === 'assessment' && product === 'hq' && (
        <AssessmentReport
          preview
          title="Assessment Vape Liquid Sugoi Ice"
          brand="Vape Liquid Sugoi [ICE SERIES]"
          objective="Brand awareness & engagement Liquid Sugoi Ice"
          posts={samplePosts}
          goals={sampleGoals}
          bands={sampleBands}
        />
      )}
      {screen === 'campaigns' && (
        <CampaignSourceDesk
          actor={actor}
          onIdentityChange={onIdentityChange}
          renderExecution={(props) => <ExecutionPanel {...props} />}
          renderFinance={(props) => <FinancePanel {...props} />}
        />
      )}
      {screen === 'calendar' && (
        <CalendarView actorId={actor.id} onSelect={(job) => setSelected(job.id)} />
      )}
      {screen === 'payments' && <PaymentsView onSelect={(job) => setSelected(job.id)} />}
      {screen === 'reminders' && product === 'creator' && (
        <RemindersView onSelect={(job) => setSelected(job.id)} />
      )}
      {screen === 'assistant' && product === 'creator' && <AssistantView />}
      {screen === 'subscription' && product === 'creator' && <SubscriptionView />}
      {!title && (
        <Link className="text-primary underline" to={`${basePath}/${product}/dashboard`}>
          Kembali ke dashboard
        </Link>
      )}
      {product === 'hq' && screen === 'projects' && basePath === '/cineva' && (
        <p className="text-sm text-muted-foreground">
          Halaman existing tetap tersedia:{' '}
          <Link className="text-primary underline" to="/job-marketplace/campaigns">
            Campaign
          </Link>{' '}
          ·{' '}
          <Link className="text-primary underline" to="/job-marketplace/batches">
            Batch
          </Link>{' '}
          ·{' '}
          <Link className="text-primary underline" to="/job-marketplace/locations">
            Lokasi
          </Link>
          .
        </p>
      )}
      {/* T7/F4: alat demo tidak boleh ikut bersaing merebut perhatian. */}
      {screen !== 'reference' && (
        <details className="text-xs text-muted-foreground">
          <summary className="flex min-h-11 cursor-pointer items-center">Pengaturan demo</summary>
          <div className="pt-2">
            <Button variant="outline" disabled={busy} onClick={() => void reset()}>
              Reset data lokal
            </Button>
          </div>
        </details>
      )}
      {selected && <JobDetail id={selected} onClose={() => setSelected(null)} />}
    </div>
    </PageActionsProvider>
  );
}
