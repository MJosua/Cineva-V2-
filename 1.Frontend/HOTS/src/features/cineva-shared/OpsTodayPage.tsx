import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, ClipboardCheck, ClockAlert, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { kolPilotApi } from '@/features/cineva-kol/kolPilotApi';
import type { AdminJob } from '@/features/cineva-kol/kolPilotModel';
import { kolWorkApi } from '@/features/cineva-kol/kolWorkApi';
import { todayWIB, type WorkAssignment, type WorkCampaign } from '@/features/cineva-kol/kolWorkModel';
import { CinevaOpsPageShell, type CinevaOpsFilterPill, type CinevaOpsKpi } from './CinevaOpsPageShell';

type TodayCategory = 'all' | 'applicants' | 'reviews' | 'late' | 'deadlines';
type ItemCategory = Exclude<TodayCategory, 'all'>;
type Tone = 'default' | 'accent' | 'warning' | 'destructive';

/** Campaigns whose assignments are scanned for the daily summary (one request per campaign, so the scan is capped). */
const CAMPAIGN_SCAN_LIMIT = 20;

interface TodayBadge {
  label: string;
  tone: Tone;
}

/** One actionable row. A deliverable that is both awaiting review and past deadline is ONE item with several badges. */
interface TodayItem {
  id: string;
  categories: ItemCategory[];
  title: string;
  subtitle: string;
  badges: TodayBadge[];
  to: string;
  ctaLabel: string;
  /** Lower = more urgent. Items are listed by ascending priority. */
  priority: number;
}

const PRIORITY = { late: 0, overdue: 1, review: 2, dueToday: 3, applicants: 4 } as const;

const withQuery = (path: string, params: Record<string, string | undefined>) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  const text = query.toString();
  return text ? `${path}?${text}` : path;
};

export function OpsTodayPage() {
  const [filter, setFilter] = useState<TodayCategory>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [campaigns, setCampaigns] = useState<WorkCampaign[]>([]);
  const [assignments, setAssignments] = useState<WorkAssignment[]>([]);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError('');
    try {
      const [jobPage, campaignRes] = await Promise.all([
        kolPilotApi.adminJobs(undefined, undefined, signal),
        kolWorkApi.listCampaigns(signal),
      ]);
      if (signal?.aborted) return;
      setJobs(jobPage.items);
      setCampaigns(campaignRes.items);

      const assignmentLists = await Promise.all(
        campaignRes.items.slice(0, CAMPAIGN_SCAN_LIMIT).map((campaign) =>
          kolWorkApi.listAssignments(campaign.id, signal).catch(() => ({ items: [] as WorkAssignment[] })),
        ),
      );
      if (signal?.aborted) return;
      setAssignments(assignmentLists.flatMap((res) => res.items));
    } catch (err) {
      if (signal?.aborted) return;
      setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan tugas hari ini.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const today = todayWIB();

  const items = useMemo<TodayItem[]>(() => {
    const campaignTitleById = new Map(campaigns.map((c) => [c.id, c.title]));
    const next: TodayItem[] = [];

    for (const job of jobs) {
      if (job.pending > 0) {
        next.push({
          id: `app-${job.job_id}`,
          categories: ['applicants'],
          title: job.title,
          subtitle: `${job.pending} pelamar menunggu konfirmasi · Terisi ${job.filled}/${job.quota ?? '-'}`,
          badges: [{ label: `${job.pending} pelamar`, tone: 'accent' }],
          to: withQuery('/kol/admin', { jobId: String(job.job_id) }),
          ctaLabel: 'Tinjau pelamar',
          priority: PRIORITY.applicants,
        });
      }
    }

    for (const assignment of assignments) {
      const campaignName = campaignTitleById.get(assignment.campaignId) ?? assignment.campaignId;
      for (const deliv of assignment.deliverables) {
        // Review Desk lists Creator-owned outputs only; a brand-owned row would be a dead-end link.
        if (deliv.outputOwner !== 'creator') continue;

        const awaitingReview = deliv.status === 'submitted';
        const pendingLate = (deliv.lateRequests ?? []).filter((req) => req.status === 'pending');
        const hasDeadlineIssue = Boolean(deliv.deadline) && deliv.deadline <= today && deliv.status !== 'approved';
        if (!awaitingReview && pendingLate.length === 0 && !hasDeadlineIssue) continue;

        const overdue = hasDeadlineIssue && deliv.deadline < today;
        const categories: ItemCategory[] = [];
        const badges: TodayBadge[] = [];
        const notes: string[] = [];
        let priority: number = PRIORITY.applicants;

        if (pendingLate.length > 0) {
          categories.push('late');
          badges.push({ label: `${pendingLate.length} izin telat`, tone: 'warning' });
          notes.push(pendingLate[0].reason || 'Permintaan submit terlambat');
          priority = Math.min(priority, PRIORITY.late);
        }
        if (awaitingReview) {
          categories.push('reviews');
          badges.push({ label: 'Menunggu review', tone: 'accent' });
          notes.push('Draft menunggu review QC');
          priority = Math.min(priority, PRIORITY.review);
        }
        if (hasDeadlineIssue) {
          categories.push('deadlines');
          badges.push({ label: overdue ? 'Lewat deadline' : 'Deadline hari ini', tone: overdue ? 'destructive' : 'warning' });
          notes.push(`Deadline WIB ${deliv.deadline}`);
          priority = Math.min(priority, overdue ? PRIORITY.overdue : PRIORITY.dueToday);
        }

        const focus = pendingLate.length > 0 ? 'late' : awaitingReview ? 'review' : undefined;
        next.push({
          id: `deliv-${assignment.id}-${deliv.id}`,
          categories,
          title: `${assignment.creatorName} · ${deliv.title}`,
          subtitle: `${campaignName} · ${notes.join(' · ')}`,
          badges,
          to: withQuery('/kol/admin/review', { campaignId: assignment.campaignId, assignmentId: assignment.id, focus }),
          ctaLabel: pendingLate.length > 0 ? 'Putuskan izin' : awaitingReview ? 'Buka Review' : 'Cek progres',
          priority,
        });
      }
    }

    return next.sort((a, b) => a.priority - b.priority);
  }, [assignments, campaigns, jobs, today]);

  const counts = useMemo(() => {
    const has = (category: ItemCategory) => items.filter((item) => item.categories.includes(category)).length;
    return {
      all: items.length,
      applicants: has('applicants'),
      reviews: has('reviews'),
      late: has('late'),
      deadlines: has('deadlines'),
    };
  }, [items]);

  const visibleItems = useMemo(
    () => (filter === 'all' ? items : items.filter((item) => item.categories.includes(filter))),
    [filter, items],
  );

  const toggle = (category: ItemCategory) => () => setFilter((prev) => (prev === category ? 'all' : category));

  const kpis: CinevaOpsKpi[] = [
    {
      key: 'applicants',
      label: 'Pelamar Menunggu',
      value: jobs.reduce((sum, job) => sum + job.pending, 0),
      hint: `${counts.applicants} job aktif`,
      tone: 'accent',
      active: filter === 'applicants',
      onClick: toggle('applicants'),
    },
    {
      key: 'reviews',
      label: 'Review Draft',
      value: counts.reviews,
      hint: 'Siap diperiksa QC',
      tone: 'default',
      active: filter === 'reviews',
      onClick: toggle('reviews'),
    },
    {
      key: 'late',
      label: 'Izin Terlambat',
      value: counts.late,
      hint: 'Menunggu keputusan',
      tone: counts.late > 0 ? 'warning' : 'default',
      active: filter === 'late',
      onClick: toggle('late'),
    },
    {
      key: 'deadlines',
      label: 'Deadline WIB',
      value: counts.deadlines,
      hint: `Per ${today} WIB`,
      tone: counts.deadlines > 0 ? 'destructive' : 'default',
      active: filter === 'deadlines',
      onClick: toggle('deadlines'),
    },
  ];

  const filters: CinevaOpsFilterPill[] = [
    { key: 'all', label: 'Semua', count: counts.all },
    { key: 'applicants', label: 'Pelamar', count: counts.applicants },
    { key: 'reviews', label: 'Review Draft', count: counts.reviews },
    { key: 'late', label: 'Izin Terlambat', count: counts.late },
    { key: 'deadlines', label: 'Deadline Hari Ini', count: counts.deadlines },
  ];

  const scanTruncated = campaigns.length > CAMPAIGN_SCAN_LIMIT;

  return (
    <CinevaOpsPageShell
      wrapTheme={false}
      title="Ringkasan: Yang perlu dikerjakan hari ini"
      hint={`Prioritas harian operasional Cineva per ${today} WIB. Ketuk satu baris untuk langsung ke job atau KOL yang dimaksud.`}
      actions={
        <>
          <Button asChild variant="outline" className="min-h-[44px]">
            <Link to="/kol/admin">
              <Users className="mr-2 h-4 w-4" />
              Kelola Job
            </Link>
          </Button>
          <Button asChild className="min-h-[44px]">
            <Link to="/kol/admin/review">
              <ClipboardCheck className="mr-2 h-4 w-4" />
              Buka Review Desk
            </Link>
          </Button>
        </>
      }
      kpis={kpis}
      filters={filters}
      activeFilter={filter}
      onFilterChange={(next) => setFilter(next as TodayCategory)}
    >
      {loading && (
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">
          Memuat ringkasan harian…
        </p>
      )}

      {!loading && error && (
        <div role="alert" className="rounded-md border border-destructive p-4 text-sm">
          <p className="text-destructive">{error}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-3 min-h-[44px]"
            onClick={() => void load()}
          >
            Coba lagi
          </Button>
        </div>
      )}

      {!loading && !error && scanTruncated && (
        <p role="status" className="mb-3 rounded-md border border-amber-500/40 bg-amber-50/50 p-3 text-xs text-foreground dark:bg-amber-950/20">
          Review, izin terlambat, dan deadline hanya dipindai dari {CAMPAIGN_SCAN_LIMIT} campaign pertama dari {campaigns.length}. Buka Review Desk untuk campaign lainnya.
        </p>
      )}

      {!loading && !error && visibleItems.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center">
            <p className="font-medium text-foreground">Semua tugas pada kategori ini sudah tertangani.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Gunakan pintasan di atas untuk membuka daftar job atau Review Desk lengkap.
            </p>
          </CardContent>
        </Card>
      )}

      {!loading && !error && visibleItems.length > 0 && (
        <div className="space-y-3">
          {visibleItems.map((item) => (
            <Card key={item.id} className="border-border bg-card">
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.categories.includes('late') && <ClockAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />}
                    {item.categories.includes('deadlines') && <CalendarClock className="h-4 w-4 text-destructive" aria-hidden="true" />}
                    <p className="min-w-0 break-words font-medium text-foreground">{item.title}</p>
                    {item.badges.map((badge) => (
                      <Badge key={badge.label} variant={badge.tone === 'destructive' ? 'destructive' : 'secondary'}>
                        {badge.label}
                      </Badge>
                    ))}
                  </div>
                  <p className="break-words text-sm text-muted-foreground">{item.subtitle}</p>
                </div>
                <Button asChild variant="outline" className="min-h-[44px] w-full shrink-0 sm:w-auto">
                  <Link to={item.to}>
                    {item.ctaLabel}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </CinevaOpsPageShell>
  );
}

export default OpsTodayPage;
