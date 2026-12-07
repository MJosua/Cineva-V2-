import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { kolPilotApi } from './kolPilotApi';
import { applicationStatusLabel, deadlineLabel, type ApplicationGroup, type MyApplication } from './kolPilotModel';
import { ListState, ScreenTitle } from './KolShell';
import { useCursorList } from './useCursorList';

const GROUPS: Array<{ key: ApplicationGroup; label: string; empty: string }> = [
  { key: 'lamaran', label: 'Lamaran', empty: 'Belum ada lamaran yang menunggu keputusan.' },
  { key: 'aktif', label: 'Aktif', empty: 'Belum ada job aktif. Slot muncul di sini setelah PIC mengonfirmasi.' },
  { key: 'selesai', label: 'Selesai', empty: 'Belum ada job selesai atau dibatalkan.' },
];

type GroupCounts = Partial<Record<ApplicationGroup, { count: number; hasMore: boolean }>>;

/** Job Saya: the caller's own applications grouped by stage with live counters; the group is kept in the URL. */
export function MyJobsScreen() {
  const [params, setParams] = useSearchParams();
  const group = (GROUPS.find(item => item.key === params.get('group'))?.key ?? 'lamaran') as ApplicationGroup;
  const fetchPage = useCallback((cursor: string | null, signal: AbortSignal) => kolPilotApi.listMyApplications(group, cursor, signal), [group]);
  const list = useCursorList<MyApplication>(fetchPage);
  const current = GROUPS.find(item => item.key === group)!;
  const [counts, setCounts] = useState<GroupCounts>({});
  const explicitGroup = params.get('group');

  useEffect(() => {
    if (list.state === 'ready') {
      setCounts(prev => ({ ...prev, [group]: { count: list.items.length, hasMore: list.hasMore } }));
    }
  }, [group, list.hasMore, list.items.length, list.state]);

  useEffect(() => {
    if (!explicitGroup && counts.lamaran?.count === 0 && (counts.aktif?.count ?? 0) > 0) {
      setParams({ group: 'aktif' }, { replace: true });
    }
  }, [counts.aktif?.count, counts.lamaran?.count, explicitGroup, setParams]);

  useEffect(() => {
    const controller = new AbortController();
    const others = GROUPS.map(g => g.key).filter(k => k !== group);
    void Promise.all(others.map(async key => {
      try {
        const page = await kolPilotApi.listMyApplications(key, null, controller.signal);
        if (!controller.signal.aborted) {
          setCounts(prev => ({ ...prev, [key]: { count: page.items.length, hasMore: Boolean(page.nextCursor) } }));
        }
      } catch {
        // Ignore background counter errors; active tab owns error display.
      }
    }));
    return () => controller.abort();
  }, [group]);

  const countLabel = (key: ApplicationGroup) => {
    const entry = counts[key];
    return entry ? `${entry.count}${entry.hasMore ? '+' : ''}` : '…';
  };

  return (
    <section className="min-w-0">
      <ScreenTitle title="Job Saya" hint="Lamaran dan job yang sedang Anda jalankan." />
      <div className="mb-4 grid grid-cols-3 gap-2" aria-label="Ringkasan status job">
        {GROUPS.map(item => (
          <button
            key={item.key}
            type="button"
            onClick={() => setParams({ group: item.key }, { replace: true })}
            className={`min-h-[44px] rounded-md border p-2 text-left transition-colors ${item.key === group ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}
          >
            <span className="block text-xs text-muted-foreground">{item.label}</span>
            <span className="block text-lg font-semibold tabular-nums">{countLabel(item.key)}</span>
          </button>
        ))}
      </div>
      <div role="tablist" aria-label="Kelompok job" className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        {GROUPS.map(item => (
          <button key={item.key} type="button" role="tab" aria-selected={item.key === group} onClick={() => setParams({ group: item.key }, { replace: true })}
            className={`min-h-[44px] rounded-md px-1 text-sm font-medium ${item.key === group ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
            {item.label} ({countLabel(item.key)})
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={current.label}>
        <ListState state={list.state} error={list.error} onRetry={list.reload} isEmpty={list.items.length === 0} emptyTitle={current.empty} emptyHint={group === 'lamaran' ? 'Mulai dari Cari Job.' : undefined}>
          <ul className="space-y-3">
            {list.items.map(item => (
              <li key={item.application_id}>
                <Link to={item.status === 'picked' ? `/kol/mine/${item.application_id}` : `/kol/jobs/${item.job_id}`} className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Card><CardContent className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0"><h3 className="text-base font-semibold">{item.title}</h3><p className="text-sm text-muted-foreground">Dilamar {new Date(item.applied_at).toLocaleDateString('id-ID')} · {deadlineLabel(item.deadline_at)}</p>{item.reason && <p className="mt-1 text-sm">Alasan dari PIC: {item.reason}</p>}</div>
                    <Badge variant={item.status === 'picked' ? 'default' : 'secondary'} className="shrink-0">{applicationStatusLabel(item.status)}</Badge>
                  </CardContent></Card>
                </Link>
              </li>
            ))}
          </ul>
          {list.hasMore && <button type="button" disabled={list.loadingMore} onClick={list.loadMore} className="mt-4 min-h-[44px] w-full rounded-md border border-border font-medium">{list.loadingMore ? 'Memuat…' : 'Muat lebih banyak'}</button>}
        </ListState>
      </div>
    </section>
  );
}
