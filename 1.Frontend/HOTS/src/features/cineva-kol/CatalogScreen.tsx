import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MoreVertical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { kolPilotApi } from './kolPilotApi';
import { deadlineLabel, filtersToSearch, formatIdr, searchToFilters, type CatalogCard } from './kolPilotModel';
import { ListState, ScreenTitle } from './KolShell';
import { useCursorList } from './useCursorList';

const QUICK_PLATFORMS = ['TikTok', 'Instagram', 'YouTube', 'Shopee'];
const CURATED_NICHES = ['Beauty', 'Fashion', 'Food & Beverage', 'Tech', 'Lifestyle', 'Parenting', 'Health', 'Gaming'];
const FEE_TIERS = [
  { label: 'Semua Fee', min: 0 },
  { label: '≥ Rp500rb', min: 500_000 },
  { label: '≥ Rp1jt', min: 1_000_000 },
  { label: '≥ Rp3jt', min: 3_000_000 },
] as const;

/** Cari Job: filters live in the URL (shareable, survive back from detail); the server owns visibility. */
export function CatalogScreen() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => searchToFilters(params.toString()), [params]);
  const [text, setText] = useState(filters.q ?? '');

  // Debounce typing into the URL so each keystroke does not hit the API.
  useEffect(() => {
    const timer = setTimeout(() => {
      change(current => (current.q ?? '') === text.trim() ? current : { ...current, q: text });
    }, 300);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Always derive from the latest URL (functional update) so quick successive taps never overwrite each other.
  // The latest params live in a ref: the debounce timer and rapid taps run in closures from older renders, and
  // reading `params` there would replay stale filters (it once cleared a chip tapped within 300 ms of opening).
  const latest = useRef(params);
  latest.current = params;
  const change = (next: (current: typeof filters) => typeof filters) => {
    const current = searchToFilters(latest.current.toString()), before = filtersToSearch(current), after = filtersToSearch(next(current));
    if (before === after) return; // unchanged: do not navigate, so nothing refetches
    latest.current = new URLSearchParams(after); // visible to the next tap before React re-renders
    setParams(latest.current, { replace: true });
  };
  const toggle = (key: 'platform' | 'niche', name: string) => change(current => ({ ...current, [key]: current[key] === name ? '' : name }));
  const [minFee, setMinFee] = useState(0);
  const fetchPage = useCallback((cursor: string | null, signal: AbortSignal) => kolPilotApi.searchJobs(filters, cursor, signal), [filters]);
  const list = useCursorList<CatalogCard>(fetchPage);
  const active = Boolean(filters.q || filters.platform || filters.niche || minFee > 0);
  const niches = useMemo(() => {
    const merged = new Set([...CURATED_NICHES, ...list.items.flatMap(item => item.niches)]);
    if (filters.niche) merged.add(filters.niche);
    return [...merged];
  }, [filters.niche, list.items]);
  const visibleItems = useMemo(
    () => (minFee > 0 ? list.items.filter(item => (item.fee_idr ?? 0) >= minFee) : list.items),
    [list.items, minFee],
  );

  return (
    <section aria-labelledby="catalog-title">
      <ScreenTitle title="Cari Job" hint="Job yang sedang dibuka untuk akun Anda." />
      <h2 id="catalog-title" className="sr-only">Daftar job</h2>
      <div role="search" className="mb-4 space-y-3">
        <label className="block text-sm font-medium" htmlFor="catalog-q">Cari judul job</label>
        <input id="catalog-q" type="search" value={text} onChange={event => setText(event.target.value)} maxLength={100} placeholder="Contoh: Cimol Bandung"
          className="min-h-[44px] w-full rounded-md border border-input bg-background px-3 text-base" />
        <div className="flex flex-wrap gap-2" aria-label="Filter platform">
          {QUICK_PLATFORMS.map(name => <Chip key={name} pressed={filters.platform === name} onClick={() => toggle('platform', name)}>{name}</Chip>)}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Filter niche">
          {niches.map(name => <Chip key={name} pressed={filters.niche === name} onClick={() => toggle('niche', name)}>{name}</Chip>)}
        </div>
        <div className="flex flex-wrap items-center gap-2" aria-label="Filter fee">
          {FEE_TIERS.map(tier => (
            <Chip key={tier.label} pressed={minFee === tier.min} onClick={() => setMinFee(tier.min)}>
              {tier.label}
            </Chip>
          ))}
          {active && <button type="button" onClick={() => { setText(''); setMinFee(0); change(() => ({})); }} className="min-h-[44px] px-3 text-sm text-primary underline">Reset filter</button>}
        </div>
      </div>
      <ListState state={list.state} error={list.error} onRetry={list.reload} isEmpty={visibleItems.length === 0}
        emptyTitle={active ? 'Tidak ada job yang cocok dengan filter.' : 'Belum ada job yang dibuka.'}
        emptyHint={active ? 'Ubah atau reset filter untuk melihat job lain.' : 'Job baru akan muncul di sini begitu diterbitkan.'}>
        <ul className="grid gap-3 md:grid-cols-2" aria-label="Hasil pencarian job">
          {visibleItems.map(job => <li key={job.job_id}><JobCard job={job} search={params.toString()} /></li>)}
        </ul>
        {list.hasMore && <button type="button" disabled={list.loadingMore} onClick={list.loadMore} className="mt-4 min-h-[44px] w-full rounded-md border border-border font-medium">{list.loadingMore ? 'Memuat…' : 'Muat lebih banyak'}</button>}
      </ListState>
    </section>
  );
}

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return <button type="button" aria-pressed={pressed} onClick={onClick}
    className={`min-h-[44px] rounded-full border px-4 text-sm font-medium ${pressed ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}>{children}</button>;
}

function JobCard({ job, search }: { job: CatalogCard; search: string }) {
  const [copied, setCopied] = useState(false);
  const jobUrl = typeof window !== 'undefined' ? `${window.location.origin}/kol/jobs/${job.job_id}` : `/kol/jobs/${job.job_id}`;
  const copyLink = () => {
    void navigator.clipboard?.writeText(jobUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  const shareJob = () => {
    if (navigator.share) {
      void navigator.share({ title: job.title, url: jobUrl }).catch(() => {});
    } else {
      copyLink();
    }
  };
  return (
    <Card>
      <CardContent className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={{ pathname: `/kol/jobs/${job.job_id}`, search: '' }} state={{ from: search }} className="min-w-0 flex-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-semibold">{job.title}</h3>
              <p className="shrink-0 text-base font-semibold text-primary">{formatIdr(job.fee_idr)}</p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{[job.platform, deadlineLabel(job.deadline_at), job.quota != null ? `${job.quota} slot` : null].filter(Boolean).join(' · ')}</p>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Menu aksi untuk ${job.title}`}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MoreVertical aria-hidden className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="min-h-[44px]" onClick={copyLink}>
                {copied ? 'Link disalin' : 'Salin link'}
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-[44px]" onClick={shareJob}>
                Bagikan
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {job.niches.length > 0 && <div className="flex flex-wrap gap-1">{job.niches.map(niche => <Badge key={niche} variant="secondary">{niche}</Badge>)}</div>}
      </CardContent>
    </Card>
  );
}
