import React, { useEffect, useMemo, useState } from 'react';
import { ReusableTableEngine, type ReusableColumn } from '@hots/table-engine';
import { jobMarketplaceService } from '@/services/jobMarketplaceService';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Workflow, ExternalLink, MessageSquare, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CinevaOpsPageShell, type CinevaOpsFilterPill, type CinevaOpsKpi } from '@/features/cineva-shared/CinevaOpsPageShell';
import { createLocalSavedViewsAdapter, exportAdminTableToXlsx } from '@/features/cineva-shared/kolTableAdapter';

type ContentLogRow = Record<string, any>;
const savedViewsAdapter = createLocalSavedViewsAdapter();

export default function JobMarketplaceContentWorkflow() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    content_log_id: true,
    assignment_id: true,
    draft_link: true,
    content_status: true,
  });

  const tableColumns: ReusableColumn<ContentLogRow>[] = useMemo(() => [
    { key: 'content_log_id', label: 'Log ID', sortable: true, filterable: false, hideable: true, formatter: (r) => <span className="font-mono text-xs text-muted-foreground">#{r.content_log_id}</span> },
    { key: 'assignment_id', label: 'Assignment', sortable: true, filterable: true, hideable: false, formatter: (r) => `Assignment #${r.assignment_id || '-'}` },
    { key: 'draft_link', label: 'Draft Link', sortable: false, filterable: true, hideable: true, formatter: (r) => r.draft_link ? <a href={r.draft_link} target="_blank" rel="noreferrer" className="text-primary underline">Open Draft</a> : '-' },
    { key: 'content_status', label: 'Status', sortable: true, filterable: true, hideable: false, formatter: (r) => <Badge variant={r.content_status === 'approved' ? 'default' : 'outline'}>{r.content_status || 'PENDING'}</Badge> },
  ], []);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await jobMarketplaceService.getContentLogs();
        setLogs(res.data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let revision = 0;
    for (const log of logs) {
      const s = (log.content_status || 'pending').toLowerCase();
      if (s === 'approved') approved += 1;
      else if (s.includes('revision')) revision += 1;
      else pending += 1;
    }
    return { all: logs.length, pending, approved, revision };
  }, [logs]);

  const filtered = useMemo(() => logs.filter((log) => {
    const s = (log.content_status || 'pending').toLowerCase();
    if (statusFilter === 'approved') return s === 'approved';
    if (statusFilter === 'revision') return s.includes('revision');
    if (statusFilter === 'pending') return s !== 'approved' && !s.includes('revision');
    return true;
  }), [logs, statusFilter]);

  const kpis: CinevaOpsKpi[] = [
    { key: 'all', label: 'Total Submissions', value: counts.all, active: statusFilter === 'all', onClick: () => setStatusFilter('all') },
    { key: 'pending', label: 'Pending Review', value: counts.pending, tone: 'warning', active: statusFilter === 'pending', onClick: () => setStatusFilter('pending') },
    { key: 'revision', label: 'Revision', value: counts.revision, tone: 'destructive', active: statusFilter === 'revision', onClick: () => setStatusFilter('revision') },
    { key: 'approved', label: 'Approved', value: counts.approved, tone: 'accent', active: statusFilter === 'approved', onClick: () => setStatusFilter('approved') },
  ];

  const filters: CinevaOpsFilterPill[] = [
    { key: 'all', label: 'Semua', count: counts.all },
    { key: 'pending', label: 'Pending', count: counts.pending },
    { key: 'revision', label: 'Revision', count: counts.revision },
    { key: 'approved', label: 'Approved', count: counts.approved },
  ];

  return (
    <CinevaOpsPageShell
      title="Content Flow"
      hint="Real-time monitoring of content drafts and approvals."
      kpis={kpis}
      filters={filters}
      activeFilter={statusFilter}
      onFilterChange={setStatusFilter}
      toolbarExtra={(
        <div className="hidden md:flex items-center gap-1 rounded-md border border-border p-0.5">
          <button type="button" onClick={() => setViewMode('cards')} className={`rounded px-2.5 py-1.5 text-xs font-medium ${viewMode === 'cards' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>Cards</button>
          <button type="button" onClick={() => setViewMode('table')} className={`rounded px-2.5 py-1.5 text-xs font-medium ${viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>Table</button>
        </div>
      )}
    >
      {viewMode === 'table' ? (
        <ReusableTableEngine<ContentLogRow>
          title="Content Flow"
          reportKey="cineva_jm_content"
          savedViewsAdapter={savedViewsAdapter}
          rows={filtered}
          loading={loading}
          columns={tableColumns}
          visibleColumns={visibleCols}
          onVisibleColumnsChange={setVisibleCols}
          getRowKey={(row) => row.content_log_id}
          enableExport
          onExportExcel={(data, cols) => exportAdminTableToXlsx(data, cols, 'cineva-content-workflow.xlsx')}
        />
      ) : (
      <div className="grid gap-4">
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />)
        ) : filtered.length > 0 ? (
          filtered.map((log) => (
            <Card key={log.content_log_id} className="border-border">
              <CardHeader className="bg-muted/40 border-b border-border">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Workflow className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-mono text-muted-foreground">LOG #{log.content_log_id}</span>
                  </div>
                  <Badge variant={log.content_status === 'approved' ? 'default' : 'outline'}>
                    {log.content_status || 'PENDING'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="grid md:grid-cols-3 gap-6 items-center">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-bold uppercase">Source Assignment</p>
                    <p className="font-bold text-foreground">Assignment #{log.assignment_id || '-'}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground font-bold uppercase">Assets</p>
                    <div className="flex gap-2">
                      {log.draft_link ? (
                        <Button size="sm" variant="outline" className="min-h-[44px]" asChild>
                          <a href={log.draft_link} target="_blank" rel="noreferrer">
                            <ExternalLink className="mr-1.5 h-3.5 w-3.5" /> Draft
                          </a>
                        </Button>
                      ) : <span className="text-xs text-muted-foreground italic">No draft yet</span>}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button size="sm" className="min-h-[44px] bg-primary hover:bg-primary/90 text-primary-foreground">
                      <MessageSquare className="mr-1.5 h-3.5 w-3.5" /> Review
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="py-20 text-center border-2 border-dashed border-border rounded-3xl">
            <Clock className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-muted-foreground font-medium">Waiting for content submissions...</p>
            <p className="text-xs text-muted-foreground mt-1">Logs will appear here once talent starts uploading drafts.</p>
          </div>
        )}
      </div>
      )}
    </CinevaOpsPageShell>
  );
}
