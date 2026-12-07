import React, { useEffect, useMemo, useState } from 'react';
import { ReusableTableEngine, type ReusableColumn } from '@hots/table-engine';
import { jobMarketplaceService, Assignment } from '@/services/jobMarketplaceService';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, CheckCircle2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CinevaOpsPageShell, type CinevaOpsFilterPill, type CinevaOpsKpi } from '@/features/cineva-shared/CinevaOpsPageShell';
import { createLocalSavedViewsAdapter, exportAdminTableToXlsx } from '@/features/cineva-shared/kolTableAdapter';

type AssignmentRow = Assignment & Record<string, unknown>;
const savedViewsAdapter = createLocalSavedViewsAdapter();

export default function JobMarketplaceTalentAssignments() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    assignment_id: true,
    firstname: true,
    campaign_name: true,
    job_title: true,
    status_visit: true,
  });

  const tableColumns: ReusableColumn<AssignmentRow>[] = useMemo(() => [
    { key: 'assignment_id', label: 'ID', sortable: true, filterable: false, hideable: true, formatter: (r) => <span className="font-mono text-xs text-muted-foreground">#{r.assignment_id}</span> },
    { key: 'firstname', label: 'Talent', sortable: true, filterable: true, hideable: false, formatter: (r) => <span className="font-semibold text-foreground">{r.firstname} {r.lastname}</span> },
    { key: 'campaign_name', label: 'Campaign', sortable: true, filterable: true, hideable: true, formatter: (r) => r.campaign_name || 'Global Campaign' },
    { key: 'job_title', label: 'Job Context', sortable: true, filterable: true, hideable: true, formatter: (r) => r.job_title || 'General Activity' },
    { key: 'status_visit', label: 'Status', sortable: true, filterable: true, hideable: false, formatter: (r) => <Badge variant="secondary">{r.status_visit || 'ACTIVE'}</Badge> },
  ], []);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await jobMarketplaceService.getAssignments();
        setAssignments(res.data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const counts = useMemo(() => {
    let active = 0;
    let completed = 0;
    for (const asn of assignments) {
      const s = (asn.status_visit || 'ACTIVE').toUpperCase();
      if (s === 'DONE' || s === 'COMPLETED') completed += 1;
      else active += 1;
    }
    return { all: assignments.length, active, completed };
  }, [assignments]);

  const filtered = useMemo(() => assignments.filter((asn) => {
    const s = (asn.status_visit || 'ACTIVE').toUpperCase();
    if (statusFilter === 'active') return s !== 'DONE' && s !== 'COMPLETED';
    if (statusFilter === 'completed') return s === 'DONE' || s === 'COMPLETED';
    return true;
  }), [assignments, statusFilter]);

  const kpis: CinevaOpsKpi[] = [
    { key: 'all', label: 'Total Assignments', value: counts.all, active: statusFilter === 'all', onClick: () => setStatusFilter('all') },
    { key: 'active', label: 'Active', value: counts.active, tone: 'accent', active: statusFilter === 'active', onClick: () => setStatusFilter('active') },
    { key: 'completed', label: 'Completed', value: counts.completed, active: statusFilter === 'completed', onClick: () => setStatusFilter('completed') },
  ];

  const filters: CinevaOpsFilterPill[] = [
    { key: 'all', label: 'Semua', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <CinevaOpsPageShell
      title="Talent Flow"
      hint="Assignments and talent performance tracking."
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
        <ReusableTableEngine<AssignmentRow>
          title="Talent Flow"
          reportKey="cineva_jm_assignments"
          savedViewsAdapter={savedViewsAdapter}
          rows={filtered as AssignmentRow[]}
          loading={loading}
          columns={tableColumns}
          visibleColumns={visibleCols}
          onVisibleColumnsChange={setVisibleCols}
          getRowKey={(row) => row.assignment_id}
          enableExport
          onExportExcel={(data, cols) => exportAdminTableToXlsx(data, cols, 'cineva-talent-assignments.xlsx')}
        />
      ) : (
      <div className="grid gap-4">
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)
        ) : filtered.length > 0 ? (
          filtered.map((asn) => (
            <Card key={asn.assignment_id} className="border-border hover:shadow-md transition-all">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-accent flex items-center justify-center shrink-0">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-foreground">{asn.firstname} {asn.lastname}</h3>
                      <p className="text-sm text-muted-foreground">{asn.campaign_name || 'Global Campaign'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-8 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground font-bold uppercase">Status</p>
                      <Badge variant="secondary">
                        <CheckCircle2 className="mr-1 h-3 w-3 text-primary" /> {asn.status_visit || 'ACTIVE'}
                      </Badge>
                    </div>

                    <div className="space-y-1 h-10 border-l border-border pl-8 hidden md:block">
                      <p className="text-xs text-muted-foreground font-bold uppercase">Job Context</p>
                      <p className="font-medium text-foreground truncate max-w-[200px]">{asn.job_title || 'General Activity'}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="min-h-[44px]">Inspect</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="py-20 text-center border-2 border-dashed border-border rounded-3xl">
            <Users className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-muted-foreground">No active talent assignments found.</p>
          </div>
        )}
      </div>
      )}
    </CinevaOpsPageShell>
  );
}
