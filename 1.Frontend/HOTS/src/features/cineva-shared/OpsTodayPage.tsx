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

interface TodayItem {
  id: string;
  category: Exclude<TodayCategory, 'all'>;
  title: string;
  subtitle: string;
  badge: string;
  tone: 'default' | 'accent' | 'warning' | 'destructive';
  to: string;
  ctaLabel: string;
}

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
        campaignRes.items.slice(0, 20).map((campaign) =>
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
          category: 'applicants',
          title: job.title,
          subtitle: `${job.pending} pelamar menunggu konfirmasi · Terisi ${job.filled}/${job.quota ?? '-'}`,
          badge: `${job.pending} pelamar`,
          tone: 'accent',
          to: '/kol/admin',
          ctaLabel: 'Tinjau pelamar',
        });
      }
    }

    for (const assignment of assignments) {
      const campaignName = campaignTitleById.get(assignment.campaignId) ?? assignment.campaignId;
      for (const deliv of assignment.deliverables) {
        if (deliv.status === 'submitted') {
          next.push({
            id: `rev-${assignment.id}-${deliv.id}`,
            category: 'reviews',
            title: `${assignment.creatorName} · ${deliv.title}`,
            subtitle: `${campaignName} · Draft menunggu review QC`,
            badge: 'Menunggu review',
            tone: 'accent',
            to: '/kol/admin/review',
            ctaLabel: 'Buka Review',
          });
        }

        const pendingLate = (deliv.lateRequests ?? []).filter((req) => req.status === 'pending');
        if (pendingLate.length > 0) {
          next.push({
            id: `late-${assignment.id}-${deliv.id}`,
            category: 'late',
            title: `${assignment.creatorName} · ${deliv.title}`,
            subtitle: `${campaignName} · ${pendingLate[0].reason || 'Permintaan submit terlambat'}`,
            badge: `${pendingLate.length} izin telat`,
            tone: 'warning',
            to: '/kol/admin/review',
            ctaLabel: 'Putuskan izin',
          });
        }

        if (deliv.deadline && deliv.deadline <= today && deliv.status !== 'approved') {
          const overdue = deliv.deadline < today;
          next.push({
            id: `ddl-${assignment.id}-${deliv.id}`,
            category: 'deadlines',
            title: `${assignment.creatorName} · ${deliv.title}`,
            subtitle: `${campaignName} · Deadline WIB ${deliv.deadline}`,
            badge: overdue ? 'Lewat deadline' : 'Deadline hari ini',
            tone: overdue ? 'destructive' : 'warning',
            to: '/kol/admin/review',
            ctaLabel: 'Cek progres',
          });
        }
      }
    }

    return next;
  }, [assignments, campaigns, jobs, today]);

  const counts = useMemo(() => ({
    all: items.length,
    applicants: items.filter((i) => i.category === 'applicants').length,
    reviews: items.filter((i) => i.category === 'reviews').length,
    late: items.filter((i) => i.category === 'late').length,
    deadlines: items.filter((i) => i.category === 'deadlines').length,
  }), [items]);

  const visibleItems = useMemo(
    () => (filter === 'all' ? items : items.filter((item) => item.category === filter)),
    [filter, items],
  );

  const kpis: CinevaOpsKpi[] = [
    {
      key: 'applicants',
      label: 'Pelamar Menunggu',
      value: jobs.reduce((sum, job) => sum + job.pending, 0),
      hint: `${counts.applicants} job aktif`,
      tone: 'accent',
      active: filter === 'applicants',
      onClick: () => setFilter((prev) => (prev === 'applicants' ? 'all' : 'applicants')),
    },
    {
      key: 'reviews',
      label: 'Review Draft',
      value: counts.reviews,
      hint: 'Siap diperiksa QC',
      tone: 'default',
      active: filter === 'reviews',
      onClick: () => setFilter((prev) => (prev === 'reviews' ? 'all' : 'reviews')),
    },
    {
      key: 'late',
      label: 'Izin Terlambat',
      value: counts.late,
      hint: 'Menunggu keputusan',
      tone: counts.late > 0 ? 'warning' : 'default',
      active: filter === 'late',
      onClick: () => setFilter((prev) => (prev === 'late' ? 'all' : 'late')),
    },
    {
      key: 'deadlines',
      label: 'Deadline WIB',
      value: counts.deadlines,
      hint: `Per ${today} WIB`,
      tone: counts.deadlines > 0 ? 'destructive' : 'default',
      active: filter === 'deadlines',
      onClick: () => setFilter((prev) => (prev === 'deadlines' ? 'all' : 'deadlines')),
    },
  ];

  const filters: CinevaOpsFilterPill[] = [
    { key: 'all', label: 'Semua', count: counts.all },
    { key: 'applicants', label: 'Pelamar', count: counts.applicants },
    { key: 'reviews', label: 'Review Draft', count: counts.reviews },
    { key: 'late', label: 'Izin Terlambat', count: counts.late },
    { key: 'deadlines', label: 'Deadline Hari Ini', count: counts.deadlines },
  ];

  return (
    <CinevaOpsPageShell
      wrapTheme={false}
      title="Ringkasan: Yang perlu dikerjakan hari ini"
      hint={`Prioritas harian operasional Cineva per ${today} WIB.`}
      actions={
        <>
          <Button asChild variant="outline">
            <Link to="/kol/admin">
              <Users className="mr-2 h-4 w-4" />
              Kelola Job
            </Link>
          </Button>
          <Button asChild>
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

      {!loading && !error && visibleItems.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center">
            <p className="font-medium text-foreground">Semua tugas pada kategori ini sudah tertangani.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Gunakan pintasan di atas untuk membuka daftar campaign atau review lengkap.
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
                    {item.category === 'late' && <ClockAlert className="h-4 w-4 text-amber-600" />}
                    {item.category === 'deadlines' && <CalendarClock className="h-4 w-4 text-destructive" />}
                    <p className="font-medium text-foreground">{item.title}</p>
                    <Badge variant={item.tone === 'destructive' ? 'destructive' : 'secondary'}>
                      {item.badge}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.subtitle}</p>
                </div>
                <Button asChild variant="outline" className="min-h-[44px] shrink-0">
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
