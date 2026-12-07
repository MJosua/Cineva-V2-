import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Layers, ClipboardCheck, BriefcaseBusiness, Clock } from 'lucide-react';
import { createAppStorage } from '@hots/app-core';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { AppLayout } from '@/components/layout/AppLayout';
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
import { productNavigation } from './navigation';
import { SummaryCards } from './SummaryCards';
import { JobCards } from './JobCards';
import { JobDetail } from './JobDetail';
import { CalendarView } from './CalendarView';
import { ClientsView } from '../cineva-hq/ClientsView';
import { EstimatorView } from '../cineva-hq/EstimatorView';
import { AssistantView, PaymentsView, RemindersView, SubscriptionView } from '../creator-space/CreatorViews';
import type { CinevaRepository, Product } from './model';

const dummyRepository = createDummyRepository();
const identityStorage = createAppStorage('cineva_demo_identity_v1');

export function CinevaProgram({
  basePath = '/cineva',
  repository = dummyRepository,
}: {
  basePath?: string;
  repository?: CinevaRepository;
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
        />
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
}: {
  product: Product;
  screen: string;
  basePath: string;
  actor: Actor;
  onIdentityChange: (id: string) => void;
}) {
  const location = useLocation();
  const { data, loading, busy, error, notice, reset } = useWorkspace();
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [location.pathname]);

  const hqMonitoring = useMemo(() => {
    if (product !== 'hq') return { activeCampaigns: 0, pendingQc: 0 };
    try {
      const campaigns = campaignRepository.getCampaigns(actor);
      let pendingQc = 0;
      for (const campaign of campaigns) {
        for (const assignment of campaign.assignments) {
          const deliveries = Object.values(assignment.execution?.deliverables ?? {});
          for (const delivery of deliveries) {
            if (delivery.status === 'submitted') pendingQc += 1;
          }
          const storyline = assignment.workflow?.storyline;
          if (storyline && storyline.submissions.length > 0) {
            const latestVersion = storyline.submissions[storyline.submissions.length - 1].version;
            const reviewed = storyline.reviews.some((rev) => rev.version === latestVersion);
            if (!reviewed) pendingQc += 1;
          }
        }
      }
      return { activeCampaigns: campaigns.length, pendingQc };
    } catch {
      return { activeCampaigns: 0, pendingQc: 0 };
    }
  }, [product, actor]);

  if (loading) return <p role="status">Memuat workspace...</p>;
  if (!data) return <p role="alert">{error || 'Workspace tidak tersedia.'}</p>;

  const title = productNavigation[product].find((item) => item.key === screen)?.label;
  const activeJobsCount = data.jobs.filter((j) => !j.archived && j.status !== 'done').length;
  const unpaidJobsCount = data.jobs.filter((j) => !j.archived && j.paid < j.fee).length;

  return (
    <div className="w-full max-w-none space-y-5 text-foreground" data-testid={`workspace-${product}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {product === 'hq' ? 'Cineva HQ · Internal Operations' : 'Cineva · Creator Space'}
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            {title ?? 'Halaman tidak ditemukan'}
          </h1>
        </div>
        {screen !== 'reference' && (
          <Button size="sm" variant="outline" disabled={busy} onClick={() => void reset()}>
            Reset data lokal
          </Button>
        )}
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
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <h2 className="text-xl font-semibold">
                  {product === 'hq' ? 'Produksi terencana, tim selaras.' : 'Hai, Creator.'}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {activeJobsCount} job aktif · {unpaidJobsCount} dengan sisa pembayaran.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">
                  {product === 'hq'
                    ? 'Campaign · Production · Content Shoot'
                    : data.plan === 'pro'
                      ? 'Creator Pro'
                      : 'Starter'}
                </Badge>
                {product === 'creator' ? (
                  <Button asChild size="sm" variant="outline">
                    <Link to={`${basePath}/creator/reference?account=ref-1`}>
                      Lihat 3 akun dari Excel
                    </Link>
                  </Button>
                ) : (
                  <Button asChild size="sm" variant="outline">
                    <Link to={`${basePath}/hq/campaigns`}>Buka Campaign Operations</Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {product === 'hq' && (
            <div
              className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
              data-testid="hq-team-monitoring"
              data-cineva-surface="summary"
            >
              <Card className="min-w-0">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <p className="truncate text-xs font-medium sm:text-sm">Campaign aktif</p>
                    <Layers className="h-4 w-4 shrink-0" />
                  </div>
                  <p className="mt-2 text-lg font-semibold tracking-tight sm:mt-3 sm:text-2xl">
                    {hqMonitoring.activeCampaigns}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Berjalan di Campaign Operations</p>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <p className="truncate text-xs font-medium sm:text-sm">Menunggu QC</p>
                    <ClipboardCheck className="h-4 w-4 shrink-0" />
                  </div>
                  <p className="mt-2 text-lg font-semibold tracking-tight sm:mt-3 sm:text-2xl">
                    {hqMonitoring.pendingQc}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Draft &amp; storyline perlu review</p>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <p className="truncate text-xs font-medium sm:text-sm">Job aktif</p>
                    <BriefcaseBusiness className="h-4 w-4 shrink-0" />
                  </div>
                  <p className="mt-2 text-lg font-semibold tracking-tight sm:mt-3 sm:text-2xl">
                    {activeJobsCount}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Running &amp; menunggu pembayaran</p>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <p className="truncate text-xs font-medium sm:text-sm">Sisa pembayaran</p>
                    <Clock className="h-4 w-4 shrink-0" />
                  </div>
                  <p className="mt-2 text-lg font-semibold tracking-tight sm:mt-3 sm:text-2xl">
                    {unpaidJobsCount} job
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Perlu pelunasan fee cash</p>
                </CardContent>
              </Card>
            </div>
          )}

          <SummaryCards jobs={data.jobs} />
          <JobCards onSelect={(job) => setSelected(job.id)} />
        </section>
      )}

      {screen === 'payments' && <SummaryCards jobs={data.jobs} />}
      {screen === 'reference' && product === 'creator' && <ReferenceAccounts basePath={basePath} />}
      {screen === 'studio' && <StudioPreview actor={actor} />}
      {['projects', 'jobs', 'archive'].includes(screen) && (
        <JobCards archived={screen === 'archive'} onSelect={(job) => setSelected(job.id)} />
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
      {selected && <JobDetail id={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
