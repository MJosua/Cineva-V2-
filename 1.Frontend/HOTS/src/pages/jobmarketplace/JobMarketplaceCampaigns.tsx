import React, { useEffect, useMemo, useState } from 'react';
import { ReusableTableEngine, type ReusableColumn } from '@hots/table-engine';
import { jobMarketplaceService, JobItem } from '@/services/jobMarketplaceService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Building2, Users, Megaphone, ChevronRight, Search, Plus, Sparkles, Zap, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { CinevaOpsPageShell, type CinevaOpsFilterPill, type CinevaOpsKpi } from '@/features/cineva-shared/CinevaOpsPageShell';
import { CINEVA_REPORT_KEYS, createLocalSavedViewsAdapter, exportAdminTableToXlsx } from '@/features/cineva-shared/kolTableAdapter';

type JobTableRow = JobItem & Record<string, unknown>;
const savedViewsAdapter = createLocalSavedViewsAdapter();

export default function JobMarketplaceCampaigns() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    job_code: true,
    title: true,
    brand_name: true,
    quota: true,
    deadline_at: true,
    job_status: true,
    actions: true,
  });
  const navigate = useNavigate();

  const tableColumns: ReusableColumn<JobTableRow>[] = useMemo(() => [
    { key: 'job_code', label: 'Code', sortable: true, filterable: true, hideable: true, formatter: (r) => <Badge variant="outline">{r.job_code}</Badge> },
    { key: 'title', label: 'Campaign', sortable: true, filterable: true, hideable: false, formatter: (r) => <span className="font-semibold text-foreground">{r.title}</span> },
    { key: 'brand_name', label: 'Brand', sortable: true, filterable: true, hideable: true, formatter: (r) => r.brand_name || 'Brand TBD' },
    { key: 'quota', label: 'Spots', sortable: true, filterable: false, hideable: true },
    { key: 'deadline_at', label: 'Deadline', sortable: true, filterable: false, hideable: true, formatter: (r) => r.deadline_at ? new Date(r.deadline_at).toLocaleDateString() : 'TBD' },
    { key: 'job_status', label: 'Status', sortable: true, filterable: true, hideable: false, formatter: (r) => <Badge variant={r.job_status === 'open' ? 'default' : 'secondary'}>{r.job_status.toUpperCase()}</Badge> },
    { key: 'actions', label: 'Actions', sortable: false, filterable: false, hideable: false, formatter: (r) => <Button variant="ghost" size="sm" onClick={() => navigate(`/job-marketplace/detail/${r.job_id}`)}>Manage <ChevronRight className="ml-1 h-4 w-4" /></Button> },
  ], [navigate]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await jobMarketplaceService.getJobs({ limit: 100 });
        setJobs(res.data?.jobs || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const counts = useMemo(() => {
    let open = 0;
    let draft = 0;
    let closed = 0;
    let totalQuota = 0;
    for (const job of jobs) {
      const s = (job.job_status || '').toLowerCase();
      if (s === 'open') open += 1;
      else if (s === 'draft') draft += 1;
      else closed += 1;
      totalQuota += Number(job.quota || 0);
    }
    return { all: jobs.length, open, draft, closed, totalQuota };
  }, [jobs]);

  const filtered = useMemo(() => jobs.filter((j) => {
    const matchesSearch = !search.trim()
      || j.title.toLowerCase().includes(search.toLowerCase())
      || (j.brand_name || '').toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    const s = (j.job_status || '').toLowerCase();
    if (statusFilter === 'open') return s === 'open';
    if (statusFilter === 'draft') return s === 'draft';
    if (statusFilter === 'closed') return s !== 'open' && s !== 'draft';
    return true;
  }), [jobs, search, statusFilter]);

  const kpis: CinevaOpsKpi[] = [
    { key: 'all', label: 'Total Campaign', value: counts.all, active: statusFilter === 'all', onClick: () => setStatusFilter('all') },
    { key: 'open', label: 'Open', value: counts.open, tone: 'accent', active: statusFilter === 'open', onClick: () => setStatusFilter('open') },
    { key: 'draft', label: 'Draft', value: counts.draft, tone: 'warning', active: statusFilter === 'draft', onClick: () => setStatusFilter('draft') },
    { key: 'quota', label: 'Total Spots', value: counts.totalQuota, hint: 'Kuota gabungan' },
  ];

  const filters: CinevaOpsFilterPill[] = [
    { key: 'all', label: 'Semua', count: counts.all },
    { key: 'open', label: 'Open', count: counts.open },
    { key: 'draft', label: 'Draft', count: counts.draft },
    { key: 'closed', label: 'Closed', count: counts.closed },
  ];

  const actions = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="min-h-[44px] bg-primary hover:bg-primary/90 text-primary-foreground shrink-0">
          <Plus className="mr-2 h-4 w-4" /> Post Campaign <ChevronDown className="ml-2 h-4 w-4 opacity-80" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[260px] p-2 rounded-2xl shadow-xl border-border">
        <DropdownMenuItem className="flex items-start gap-3 p-3 rounded-xl cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => navigate('/job-marketplace/admin/create?mode=quick')}>
          <div className="bg-accent p-2.5 rounded-full shrink-0">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-bold text-foreground text-sm">Quick Post</span>
            <span className="text-xs text-muted-foreground font-medium tracking-tight">Mobile-friendly, easy mode</span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-start gap-3 p-3 rounded-xl cursor-pointer hover:bg-accent/50 transition-colors mt-1" onClick={() => navigate('/job-marketplace/admin/create?mode=pro')}>
          <div className="bg-accent p-2.5 rounded-full shrink-0">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-bold text-foreground text-sm">Professional Builder</span>
            <span className="text-xs text-muted-foreground font-medium tracking-tight">Advanced drag &amp; drop design</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const toolbarExtra = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="hidden md:flex items-center gap-1 rounded-md border border-border p-0.5">
        <button type="button" onClick={() => setViewMode('cards')} className={`rounded px-2.5 py-1.5 text-xs font-medium ${viewMode === 'cards' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>Cards</button>
        <button type="button" onClick={() => setViewMode('table')} className={`rounded px-2.5 py-1.5 text-xs font-medium ${viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>Table</button>
      </div>
      <div className="relative w-full md:w-72">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search campaigns..."
          className="pl-10 min-h-[44px] bg-background"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
    </div>
  );

  return (
    <CinevaOpsPageShell
      title="Campaign Master"
      hint="Core view for job listing and operational campaigns."
      actions={actions}
      kpis={kpis}
      filters={filters}
      activeFilter={statusFilter}
      onFilterChange={setStatusFilter}
      toolbarExtra={toolbarExtra}
    >
      {viewMode === 'table' ? (
        <ReusableTableEngine<JobTableRow>
          title="Campaign Master"
          reportKey={CINEVA_REPORT_KEYS.jmCampaigns}
          savedViewsAdapter={savedViewsAdapter}
          rows={filtered as JobTableRow[]}
          loading={loading}
          columns={tableColumns}
          visibleColumns={visibleCols}
          onVisibleColumnsChange={setVisibleCols}
          getRowKey={(row) => row.job_id}
          hideSearch
          enableExport
          onExportExcel={(data, cols) => exportAdminTableToXlsx(data, cols, 'cineva-campaigns.xlsx')}
        />
      ) : loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />)}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.length > 0 ? filtered.map((job) => (
            <Card key={job.job_id} className="group hover:shadow-lg transition-all border-border overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <Badge variant="outline" className="text-[10px] uppercase tracking-tighter">{job.job_code}</Badge>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">{job.title}</CardTitle>
                    <CardDescription className="flex items-center gap-1 font-medium">
                      <Building2 className="h-3 w-3" /> {job.brand_name || 'Brand TBD'}
                    </CardDescription>
                  </div>
                  <div className="p-2 bg-accent rounded-lg">
                    <Megaphone className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" />{job.quota} Spots</div>
                  <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />{job.deadline_at ? new Date(job.deadline_at).toLocaleDateString() : 'TBD'}</div>
                </div>
                <div className="pt-4 border-t border-border flex items-center justify-between">
                  <Badge variant={job.job_status === 'open' ? 'default' : 'secondary'}>
                    {job.job_status.toUpperCase()}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={() => navigate(`/job-marketplace/detail/${job.job_id}`)}>
                    Manage <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )) : (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl">
              <p className="text-muted-foreground">No campaigns found.</p>
            </div>
          )}
        </div>
      )}
    </CinevaOpsPageShell>
  );
}
