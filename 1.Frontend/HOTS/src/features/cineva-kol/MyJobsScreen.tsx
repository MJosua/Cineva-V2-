import { useCallback } from 'react';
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

/** Job Saya: the caller's own applications grouped by stage; the group is kept in the URL. */
export function MyJobsScreen() {
  const [params, setParams] = useSearchParams();
  const group = (GROUPS.find(item => item.key === params.get('group'))?.key ?? 'lamaran') as ApplicationGroup;
  const fetchPage = useCallback((cursor: string | null, signal: AbortSignal) => kolPilotApi.listMyApplications(group, cursor, signal), [group]);
  const list = useCursorList<MyApplication>(fetchPage);
  const current = GROUPS.find(item => item.key === group)!;

  return (
    <section>
      <ScreenTitle title="Job Saya" hint="Lamaran dan job yang sedang Anda jalankan." />
      <div role="tablist" aria-label="Kelompok job" className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        {GROUPS.map(item => (
          <button key={item.key} type="button" role="tab" aria-selected={item.key === group} onClick={() => setParams({ group: item.key }, { replace: true })}
            className={`min-h-[44px] rounded-md text-sm font-medium ${item.key === group ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>{item.label}</button>
        ))}
      </div>
      <div role="tabpanel" aria-label={current.label}>
        <ListState state={list.state} error={list.error} onRetry={list.reload} isEmpty={list.items.length === 0} emptyTitle={current.empty} emptyHint={group === 'lamaran' ? 'Mulai dari Cari Job.' : undefined}>
          <ul className="space-y-3">
            {list.items.map(item => (
              <li key={item.application_id}>
                <Link to={item.status === 'picked' ? `/kol/mine/${item.application_id}` : `/kol/jobs/${item.job_id}`} className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Card><CardContent className="flex items-center justify-between gap-3 p-4">
                    <div><h3 className="text-base font-semibold">{item.title}</h3><p className="text-sm text-muted-foreground">Dilamar {new Date(item.applied_at).toLocaleDateString('id-ID')} · {deadlineLabel(item.deadline_at)}</p>{item.reason && <p className="mt-1 text-sm">Alasan dari PIC: {item.reason}</p>}</div>
                    <Badge variant={item.status === 'picked' ? 'default' : 'secondary'}>{applicationStatusLabel(item.status)}</Badge>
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
