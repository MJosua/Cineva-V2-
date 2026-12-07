// Styles are inlined from 1.Frontend/HOTS/dist/assets/*.css by the offline demo builder.

import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { Moon, Sparkles, Sun } from 'lucide-react';

import { store } from '@/store';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HeaderProvider } from '@/contexts/HeaderContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { CinevaCoreProvider } from '@/platform/CinevaCoreProvider';

import { CinevaVendorTheme } from '@/features/cineva-shared/CinevaVendorTheme';
import {
  CinevaOpsSidebar,
  CINEVA_OPS_HEADER_SUBTITLE,
  CINEVA_OPS_HEADER_TITLE,
} from '@/features/cineva-shared/CinevaOpsSidebar';
import { OpsTodayPage } from '@/features/cineva-shared/OpsTodayPage';
import { CinevaProgram } from '@/features/cineva-shared/CinevaProgram';
import { CampaignDesk } from '@/features/cineva-campaigns/CampaignDesk';
import { ExecutionPanel } from '@/features/cineva-campaigns/ExecutionPanel';
import { FinancePanel } from '@/features/cineva-campaigns/FinancePanel';
import BrandPortalApp from '@/features/cineva-brand/BrandPortalApp';
import KolPilotApp from '@/features/cineva-kol/KolPilotApp';
import type { Actor } from '@/features/cineva-inquiries/domain';
import { demoIdentities } from '@/features/cineva-inquiries/repository';
import {
  todayWIB,
  type WorkAssignment,
  type WorkCampaignDetail,
} from '@/features/cineva-kol/kolWorkModel';
import type {
  AdminApplicant,
  AdminJob,
  CatalogCard,
  JobDetail,
  MyApplication,
} from '@/features/cineva-kol/kolPilotModel';

// ---------------------------------------------------------------------------
// In-memory offline data & axios adapter (zero network / server / CDN needed)
// ---------------------------------------------------------------------------

function createOfflineStore() {
  const today = todayWIB();

  const catalogJobs: CatalogCard[] = [
    {
      job_id: 101,
      title: 'Vape Liquid Sugoi [ICE SERIES] — Reels Instagram',
      platform: 'Instagram',
      deadline_at: `${today}T17:00:00+07:00`,
      quota: 10,
      fee_idr: 450_000,
      niches: ['Lifestyle', 'Beverage & Flavor'],
      brief_revision: 2,
    },
    {
      job_id: 102,
      title: 'GlowBotanica Vitamin C Serum — TikTok Review',
      platform: 'TikTok',
      deadline_at: `${today}T20:00:00+07:00`,
      quota: 15,
      fee_idr: 600_000,
      niches: ['Beauty', 'Skincare'],
      brief_revision: 1,
    },
    {
      job_id: 103,
      title: 'Kopi Susu Nusantara — YouTube Shorts Unboxing',
      platform: 'YouTube',
      deadline_at: '2026-12-20T17:00:00+07:00',
      quota: 8,
      fee_idr: 550_000,
      niches: ['F&B', 'Daily Vlog'],
      brief_revision: 1,
    },
  ];

  const jobDetails: Record<number, JobDetail> = {
    101: {
      job_id: 101,
      title: 'Vape Liquid Sugoi [ICE SERIES] — Reels Instagram',
      description: 'Konten unboxing & first impression rasa Ice Series dengan hook 3 detik pertama.',
      platform: 'Instagram',
      deadline_at: `${today}T17:00:00+07:00`,
      quota: 10,
      brief_revision: 2,
      brief: {
        sow: 'Buat 1x Reels Instagram (30-45 detik) + 2x IG Story dengan CTA link produk.',
        deliverables: ['1x Reels Instagram', '2x IG Story'],
        deliverable_plan: [
          { title: '1x Reels Instagram', deadline: today, output_owner: 'creator', posting_required: true },
          { title: '2x IG Story', deadline: today, output_owner: 'creator', posting_required: true },
        ],
        fee_idr: 450_000,
        terms: 'Pembayaran H+3 setelah link posting dan insight tercatat.',
        niches: ['Lifestyle', 'Beverage & Flavor'],
        requirements: { min_followers: 5000 },
        form: [
          { key: 'konsep', label: 'Konsep hook singkat', type: 'textarea', required: true },
          { key: 'kota', label: 'Domisili kota', type: 'text', required: true },
        ],
      },
      eligibility: {
        required: true,
        account: { platform: 'Instagram', username: '@nadia.kreator', followers: 28400 },
        min_followers: 5000,
      },
      application: null,
      can_apply: true,
      blocked_reason: null,
    },
    102: {
      job_id: 102,
      title: 'GlowBotanica Vitamin C Serum — TikTok Review',
      description: 'Review tekstur serum pagi hari sebelum beraktivitas.',
      platform: 'TikTok',
      deadline_at: `${today}T20:00:00+07:00`,
      quota: 15,
      brief_revision: 1,
      brief: {
        sow: 'Buat 1x TikTok Video (45 detik) menampilkan tekstur & before-after.',
        deliverables: ['1x TikTok Video'],
        fee_idr: 600_000,
        niches: ['Beauty', 'Skincare'],
      },
      eligibility: {
        required: true,
        account: { platform: 'TikTok', username: '@nadia.glow', followers: 41200 },
        min_followers: 5000,
      },
      application: { status: 'picked' },
      can_apply: false,
      blocked_reason: 'ALREADY_APPLIED',
    },
  };

  const myApplications: MyApplication[] = [
    {
      application_id: 501,
      job_id: 102,
      title: 'GlowBotanica Vitamin C Serum — TikTok Review',
      status: 'picked',
      applied_at: '2026-12-01T09:15:00+07:00',
      deadline_at: `${today}T20:00:00+07:00`,
    },
    {
      application_id: 502,
      job_id: 101,
      title: 'Vape Liquid Sugoi [ICE SERIES] — Reels Instagram',
      status: 'requested',
      applied_at: '2026-12-03T14:20:00+07:00',
      deadline_at: `${today}T17:00:00+07:00`,
    },
    {
      application_id: 503,
      job_id: 103,
      title: 'Kopi Susu Nusantara — YouTube Shorts Unboxing',
      status: 'picked',
      applied_at: '2026-11-25T11:00:00+07:00',
      deadline_at: '2026-12-20T17:00:00+07:00',
    },
  ];

  const adminJobs: AdminJob[] = [
    {
      job_id: 101,
      title: 'Vape Liquid Sugoi [ICE SERIES] — Reels Instagram',
      status: 'open',
      quota: 10,
      deadline_at: `${today}T17:00:00+07:00`,
      platform: 'Instagram',
      brief_revision: 2,
      pending: 3,
      filled: 6,
    },
    {
      job_id: 102,
      title: 'GlowBotanica Vitamin C Serum — TikTok Review',
      status: 'open',
      quota: 15,
      deadline_at: `${today}T20:00:00+07:00`,
      platform: 'TikTok',
      brief_revision: 1,
      pending: 2,
      filled: 11,
    },
  ];

  const applicantsByJob: Record<number, AdminApplicant[]> = {
    101: [
      {
        application_id: 502,
        user_id: 21,
        name: 'Nadia Putri',
        status: 'requested',
        applied_at: '2026-12-03T14:20:00+07:00',
        account: { platform: 'Instagram', username: '@nadia.kreator', followers: 28400 },
        answers: [
          { key: 'konsep', label: 'Konsep hook singkat', value: 'Close-up es batu + transition buka botol dalam 2 detik.' },
          { key: 'kota', label: 'Domisili kota', value: 'Jakarta Selatan' },
        ],
      },
      {
        application_id: 504,
        user_id: 22,
        name: 'Bima Pratama',
        status: 'requested',
        applied_at: '2026-12-03T16:10:00+07:00',
        account: { platform: 'Instagram', username: '@bima.vibe', followers: 19500 },
        answers: [
          { key: 'konsep', label: 'Konsep hook singkat', value: 'POV pulang kerja langsung chill.' },
          { key: 'kota', label: 'Domisili kota', value: 'Bandung' },
        ],
      },
    ],
    102: [
      {
        application_id: 505,
        user_id: 23,
        name: 'Salsa Kirana',
        status: 'requested',
        applied_at: '2026-12-04T08:05:00+07:00',
        account: { platform: 'TikTok', username: '@salsaglow', followers: 52000 },
      },
    ],
  };

  const campaigns: Record<string, WorkCampaignDetail> = {
    'cmp-sugoi-ice': {
      id: 'cmp-sugoi-ice',
      title: 'Vape Liquid Sugoi [ICE SERIES]',
      brand: 'Sugoi Nusantara',
      revision: 3,
      stagePlan: {
        templateId: 'standard-kol',
        startDate: '2026-12-01',
        holidays: [],
        extensions: [],
      },
    },
    'cmp-glow-serum': {
      id: 'cmp-glow-serum',
      title: 'GlowBotanica Vitamin C Launch',
      brand: 'GlowBotanica ID',
      revision: 2,
      stagePlan: {
        templateId: 'standard-kol',
        startDate: '2026-11-28',
        holidays: [],
        extensions: [],
      },
    },
  };

  const assignments: WorkAssignment[] = [
    {
      id: 'pickup-501',
      campaignId: 'cmp-glow-serum',
      creatorName: 'Nadia Putri',
      feeAmount: 600_000,
      paid: 0,
      remaining: 600_000,
      payoutRequestId: null,
      deliverables: [
        {
          id: 'deliv-501-a',
          title: '1x TikTok Video Review Tekstur',
          platform: 'TikTok',
          postingRequired: true,
          outputOwner: 'creator',
          deadline: today,
          status: 'submitted',
          drafts: [
            {
              version: 1,
              url: 'https://drive.example.test/draft/nadia-glow-v1',
              note: 'Sudah disesuaikan dengan hook 3 detik pertama.',
              submittedAt: `${today}T09:10:00+07:00`,
            },
          ],
          reviews: [],
          posting: null,
          lateRequests: [
            {
              id: 701,
              requestedBy: 'Nadia Putri',
              reason: 'Reshoot pencahayaan pagi hari',
              status: 'pending',
              decidedBy: null,
              createdAt: `${today}T08:00:00+07:00`,
            },
          ],
        },
      ],
      payouts: [],
      insights: [],
      paymentGate: {
        open: false,
        satisfied: [],
        missing: ['Semua deliverable Creator sudah disetujui QC', 'Semua posting wajib sudah tayang'],
      },
    },
    {
      id: 'pickup-503',
      campaignId: 'cmp-sugoi-ice',
      creatorName: 'Nadia Putri',
      feeAmount: 550_000,
      paid: 550_000,
      remaining: 0,
      payoutRequestId: 'pr-503',
      deliverables: [
        {
          id: 'deliv-503-a',
          title: '1x Reels Instagram Ice Series',
          platform: 'Instagram',
          postingRequired: true,
          outputOwner: 'creator',
          deadline: '2026-12-02',
          status: 'approved',
          drafts: [
            {
              version: 1,
              url: 'https://drive.example.test/draft/sugoi-v1',
              note: 'Final cut siap tayang.',
            },
          ],
          reviews: [{ draftVersion: 1, decision: 'approved', note: 'Bagus, audio jelas & CTA tepat.' }],
          posting: { url: 'https://instagram.com/reel/demo-sugoi', postedAt: '2026-12-02T19:00:00+07:00' },
          lateRequests: [],
        },
      ],
      payouts: [{ id: 'pay-503', amount: 550_000, paidAt: '2026-12-03', evidence: 'TF-BCA-20261203' }],
      insights: [
        {
          id: 'ins-503',
          deliverableId: 'deliv-503-a',
          capturedAt: '2026-12-03T20:00:00+07:00',
          metrics: { views: 42500, likes: 3120, comments: 184, shares: 95, saves: 410, reposts: 22, reach: 36800 },
        },
      ],
      paymentGate: {
        open: true,
        satisfied: [
          'Semua deliverable Creator sudah disetujui QC',
          'Semua posting wajib sudah tayang',
          'Insight sudah dicatat untuk setiap posting',
        ],
        missing: [],
      },
    },
    {
      id: 'pickup-506',
      campaignId: 'cmp-sugoi-ice',
      creatorName: 'Raka Pratama',
      feeAmount: 450_000,
      paid: 0,
      remaining: 450_000,
      payoutRequestId: null,
      deliverables: [
        {
          id: 'deliv-506-a',
          title: '1x Reels Unboxing Mint Freeze',
          platform: 'Instagram',
          postingRequired: true,
          outputOwner: 'creator',
          deadline: today,
          status: 'submitted',
          drafts: [
            {
              version: 1,
              url: 'https://drive.example.test/draft/raka-mint-v1',
              note: 'Draft pertama sesuai brief.',
            },
          ],
          reviews: [],
          posting: null,
          lateRequests: [],
        },
      ],
      payouts: [],
      insights: [],
      paymentGate: {
        open: false,
        satisfied: [],
        missing: ['Semua deliverable Creator sudah disetujui QC'],
      },
    },
  ];

  const ok = <T,>(data: T, config: InternalAxiosRequestConfig): AxiosResponse => ({
    data: { success: true, data },
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  });

  const parseBody = (data: unknown): Record<string, any> => {
    if (!data) return {};
    if (typeof data === 'string') {
      try {
        return JSON.parse(data) as Record<string, any>;
      } catch {
        return {};
      }
    }
    return data as Record<string, any>;
  };

  return async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
    const rawUrl = config.url ?? '';
    const pathname = rawUrl.replace(/^https?:\/\/[^/]+/i, '').split('?')[0];
    const method = (config.method ?? 'get').toLowerCase();
    const body = parseBody(config.data);

    // Auth fallback
    if (pathname.includes('/hots_auth/logout')) return ok({ loggedOut: true }, config);

    // KOL Pilot endpoints (/hots_jobmarketplace/*)
    if (pathname.endsWith('/hots_jobmarketplace/open-jobs') && method === 'get') {
      const q = String(config.params?.q ?? '').trim().toLowerCase();
      const platform = String(config.params?.platform ?? '').trim().toLowerCase();
      const items = catalogJobs.filter((job) => {
        if (q && !job.title.toLowerCase().includes(q)) return false;
        if (platform && (job.platform ?? '').toLowerCase() !== platform) return false;
        return true;
      });
      return ok({ items, nextCursor: null }, config);
    }

    const openJobMatch = pathname.match(/\/hots_jobmarketplace\/open-jobs\/(\d+)$/);
    if (openJobMatch && method === 'get') {
      const jobId = Number(openJobMatch[1]);
      const detail = jobDetails[jobId] ?? {
        job_id: jobId,
        title: catalogJobs.find((j) => j.job_id === jobId)?.title ?? `Job #${jobId}`,
        description: 'Brief campaign offline demo.',
        platform: 'YouTube',
        deadline_at: '2026-12-20T17:00:00+07:00',
        quota: 8,
        brief_revision: 1,
        brief: { sow: 'Buat 1x YouTube Shorts.', deliverables: ['1x YouTube Shorts'], fee_idr: 550_000 },
        application: null,
        can_apply: true,
        blocked_reason: null,
      };
      return ok(detail, config);
    }

    if (pathname.endsWith('/hots_jobmarketplace/my-applications') && method === 'get') {
      const group = config.params?.group;
      const items = myApplications.filter((app) => {
        if (group === 'lamaran') return app.status === 'requested';
        if (group === 'aktif') return app.status === 'picked';
        if (group === 'selesai') return false;
        return true;
      });
      return ok({ items, nextCursor: null }, config);
    }

    if (pathname.endsWith('/hots_jobmarketplace/take-job') && method === 'post') {
      const jobId = Number(body.job_id);
      const nextId = 600 + myApplications.length;
      myApplications.unshift({
        application_id: nextId,
        job_id: jobId,
        title: catalogJobs.find((j) => j.job_id === jobId)?.title ?? `Job #${jobId}`,
        status: 'requested',
        applied_at: new Date().toISOString(),
        deadline_at: `${today}T17:00:00+07:00`,
      });
      if (jobDetails[jobId]) {
        jobDetails[jobId].can_apply = false;
        jobDetails[jobId].blocked_reason = 'ALREADY_APPLIED';
      }
      return ok({ pickup_id: nextId, ticket_id: `TKT-DEMO-${nextId}` }, config);
    }

    if (pathname.endsWith('/hots_jobmarketplace/admin-jobs') && method === 'get') {
      return ok({ items: adminJobs, nextCursor: null }, config);
    }

    const adminAppsMatch = pathname.match(/\/hots_jobmarketplace\/admin-applicants\/(\d+)$/);
    if (adminAppsMatch && method === 'get') {
      return ok({ items: applicantsByJob[Number(adminAppsMatch[1])] ?? [] }, config);
    }

    if (pathname.endsWith('/hots_jobmarketplace/approve-applicant') && method === 'post') {
      const pickupId = Number(body.pickup_id);
      for (const list of Object.values(applicantsByJob)) {
        const found = list.find((item) => item.application_id === pickupId);
        if (found) found.status = 'picked';
      }
      return ok({ assignment_id: pickupId, ticket_id: `TKT-DEMO-${pickupId}` }, config);
    }

    if (pathname.endsWith('/hots_jobmarketplace/reject-applicant') && method === 'post') {
      const pickupId = Number(body.pickup_id);
      for (const list of Object.values(applicantsByJob)) {
        const found = list.find((item) => item.application_id === pickupId);
        if (found) found.status = 'released';
      }
      return ok({ ticket_id: `TKT-DEMO-${pickupId}` }, config);
    }

    // Cineva Campaign Operations API (/api/cineva/v1/*)
    if (pathname.endsWith('/api/cineva/v1/campaigns') && method === 'get') {
      return ok({ items: Object.values(campaigns) }, config);
    }

    const campAssignMatch = pathname.match(/\/api\/cineva\/v1\/campaigns\/([^/]+)\/assignments$/);
    if (campAssignMatch && method === 'get') {
      const campaignId = decodeURIComponent(campAssignMatch[1]);
      return ok({ items: assignments.filter((a) => a.campaignId === campaignId) }, config);
    }

    const campDetailMatch = pathname.match(/\/api\/cineva\/v1\/campaigns\/([^/]+)$/);
    if (campDetailMatch && method === 'get') {
      const campaignId = decodeURIComponent(campDetailMatch[1]);
      return ok(campaigns[campaignId] ?? Object.values(campaigns)[0], config);
    }

    const assignMatch = pathname.match(/\/api\/cineva\/v1\/assignments\/([^/]+)$/);
    if (assignMatch && method === 'get') {
      const id = decodeURIComponent(assignMatch[1]);
      return ok(assignments.find((a) => a.id === id) ?? assignments[0], config);
    }

    const reviewMatch = pathname.match(/\/api\/cineva\/v1\/deliverables\/([^/]+)\/reviews$/);
    if (reviewMatch && method === 'post') {
      const delivId = decodeURIComponent(reviewMatch[1]);
      for (const assign of assignments) {
        const deliv = assign.deliverables.find((d) => d.id === delivId);
        if (deliv) {
          deliv.status = body.decision === 'approved' ? 'approved' : 'revision_requested';
          deliv.reviews.push({
            draftVersion: Number(body.draftVersion ?? 1),
            decision: body.decision === 'approved' ? 'approved' : 'revision_requested',
            note: String(body.note ?? ''),
          });
        }
      }
      return ok({ ok: true }, config);
    }

    const lateDecisionMatch = pathname.match(/\/api\/cineva\/v1\/late-requests\/(\d+)\/decision$/);
    if (lateDecisionMatch && method === 'post') {
      const reqId = Number(lateDecisionMatch[1]);
      const decision = body.decision === 'approved' ? 'approved' : 'rejected';
      for (const assign of assignments) {
        for (const deliv of assign.deliverables) {
          const req = deliv.lateRequests?.find((r) => r.id === reqId);
          if (req) {
            req.status = decision;
            req.decidedBy = 'Ops Demo';
          }
        }
      }
      return ok({ id: reqId, status: decision }, config);
    }

    return ok({}, config);
  };
}

axios.defaults.adapter = createOfflineStore();

// ---------------------------------------------------------------------------
// Offline Demo Shell + Role/Route Switcher
// ---------------------------------------------------------------------------

const DEMO_ROUTES = [
  { to: '/ops/today', label: 'Ops Today', hint: 'Ringkasan Harian' },
  { to: '/campaigns', label: 'Campaign & Content Planner', hint: 'CampaignDesk + Sheet' },
  { to: '/brand', label: 'Brand Portal', hint: 'Klien / Approval' },
  { to: '/kol/mine', label: 'Creator Space', hint: 'KOL / Job Saya' },
] as const;

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

function OfflineDemoSwitcherBar() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    setDark(next);
  };

  return (
    <div
      className="sticky top-0 z-[60] border-b border-border bg-card/95 px-3 py-2 text-foreground shadow-sm backdrop-blur"
      data-testid="offline-demo-switcher"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold tracking-tight text-primary">
            <Sparkles className="h-4 w-4" aria-hidden />
            Cineva Full Demo
          </span>
          <Badge variant="secondary" className="text-[11px]">
            Offline · Data Dummy
          </Badge>
        </div>

        <nav aria-label="Pilih peran atau halaman demo" className="flex flex-wrap items-center gap-1.5">
          {DEMO_ROUTES.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                    : 'border-border bg-background text-foreground hover:bg-accent',
                ].join(' ')
              }
            >
              <span>{item.label}</span>
              <span className="hidden opacity-75 lg:inline">· {item.hint}</span>
            </NavLink>
          ))}
        </nav>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={toggleTheme}
          aria-label={dark ? 'Tema terang' : 'Tema gelap'}
          className="h-8 gap-1.5 text-xs"
        >
          {dark ? <Sun className="h-3.5 w-3.5" aria-hidden /> : <Moon className="h-3.5 w-3.5" aria-hidden />}
          <span className="hidden sm:inline">{dark ? 'Terang' : 'Gelap'}</span>
        </Button>
      </div>
    </div>
  );
}

function OfflineCampaignDeskView() {
  const [product, setProduct] = useState<'hq' | 'creator'>('hq');
  const [actorId, setActorId] = useState<string>(demoIdentities.hq[0]);
  const actor: Actor = { product, id: actorId };

  const switchRole = (nextProduct: 'hq' | 'creator') => {
    setProduct(nextProduct);
    setActorId(demoIdentities[nextProduct][0]);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Cineva Campaign & Content Planner
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            CampaignDesk &amp; Content Planner Sheet
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola campaign, stage plan, RAB, workflow kreator, dan ekspor/impor Google Sheets Content Planner.
          </p>
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Peran CampaignDesk">
          <Button
            size="sm"
            variant={product === 'hq' ? 'default' : 'outline'}
            onClick={() => switchRole('hq')}
          >
            Mode HQ
          </Button>
          <Button
            size="sm"
            variant={product === 'creator' ? 'default' : 'outline'}
            onClick={() => switchRole('creator')}
          >
            Mode Creator
          </Button>
        </div>
      </div>

      <CampaignDesk
        actor={actor}
        onIdentityChange={setActorId}
        renderExecution={(props) => <ExecutionPanel {...props} />}
        renderFinance={(props) => <FinancePanel {...props} />}
      />
    </div>
  );
}

function OfflineDemoApp() {
  return (
    <CinevaCoreProvider>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <HeaderProvider>
            <ThemeProvider defaultTheme="light" storageKey="cineva-offline-theme">
              <CinevaVendorTheme>
                <HashRouter>
                  <div className="min-h-dvh bg-background text-foreground">
                    <OfflineDemoSwitcherBar />
                    <Routes>
                      <Route path="/" element={<Navigate to="/ops/today" replace />} />
                      <Route
                        path="/ops/today"
                        element={
                          <AppLayout
                            offline
                            sidebar={<CinevaOpsSidebar />}
                            headerTitle={CINEVA_OPS_HEADER_TITLE}
                            headerSubtitle={CINEVA_OPS_HEADER_SUBTITLE}
                          >
                            <OpsTodayPage />
                          </AppLayout>
                        }
                      />
                      <Route
                        path="/campaigns"
                        element={
                          <AppLayout
                            offline
                            sidebar={<CinevaOpsSidebar />}
                            headerTitle={CINEVA_OPS_HEADER_TITLE}
                            headerSubtitle={CINEVA_OPS_HEADER_SUBTITLE}
                          >
                            <OfflineCampaignDeskView />
                          </AppLayout>
                        }
                      />
                      <Route
                        path="/job-marketplace/campaigns"
                        element={<Navigate to="/campaigns" replace />}
                      />
                      <Route path="/brand/*" element={<BrandPortalApp />} />
                      <Route path="/kol/*" element={<KolPilotApp />} />
                      <Route path="/cineva/*" element={<CinevaProgram />} />
                      <Route path="*" element={<Navigate to="/ops/today" replace />} />
                    </Routes>
                    <Toaster />
                  </div>
                </HashRouter>
              </CinevaVendorTheme>
            </ThemeProvider>
          </HeaderProvider>
        </QueryClientProvider>
      </Provider>
    </CinevaCoreProvider>
  );
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<OfflineDemoApp />);
}
