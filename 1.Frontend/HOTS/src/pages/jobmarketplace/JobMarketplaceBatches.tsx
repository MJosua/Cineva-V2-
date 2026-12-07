import React, { useEffect, useMemo, useState } from 'react';
import { ReusableTableEngine, type ReusableColumn } from '@hots/table-engine';
import { jobMarketplaceService, Batch } from '@/services/jobMarketplaceService';
import { Badge } from '@/components/ui/badge';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CinevaOpsPageShell, type CinevaOpsKpi } from '@/features/cineva-shared/CinevaOpsPageShell';
import { createLocalSavedViewsAdapter, exportAdminTableToXlsx } from '@/features/cineva-shared/kolTableAdapter';

type BatchRow = Batch & Record<string, unknown>;
const savedViewsAdapter = createLocalSavedViewsAdapter();

export default function JobMarketplaceBatches() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    batch_id: true,
    batch_name: true,
    campaign_name: true,
    batch_order: true,
    actions: true,
  });

  const load = async () => {
    try {
      setLoading(true);
      const res = await jobMarketplaceService.getBatches();
      setBatches(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const columns: ReusableColumn<BatchRow>[] = useMemo(() => [
    { key: 'batch_id', label: 'ID', sortable: true, filterable: false, hideable: true, formatter: (row) => <span className="font-mono text-xs text-muted-foreground">#{row.batch_id}</span> },
    { key: 'batch_name', label: 'Batch Name', sortable: true, filterable: true, hideable: false, formatter: (row) => <span className="font-semibold text-foreground">{row.batch_name}</span> },
    { key: 'campaign_name', label: 'Campaign', sortable: true, filterable: true, hideable: true, formatter: (row) => row.campaign_name || '-' },
    { key: 'batch_order', label: 'Order', sortable: true, filterable: false, hideable: true, formatter: (row) => <Badge variant="secondary">Batch {row.batch_order}</Badge> },
    { key: 'actions', label: 'Actions', sortable: false, filterable: false, hideable: false, formatter: () => <Button variant="ghost" size="sm"><ArrowUpRight className="h-4 w-4" /></Button> },
  ], []);

  const kpis: CinevaOpsKpi[] = [
    { key: 'total', label: 'Total Batches', value: batches.length },
    { key: 'campaigns', label: 'Campaigns', value: new Set(batches.map(b => b.campaign_id)).size, tone: 'accent' },
  ];

  return (
    <CinevaOpsPageShell
      title="Execution Batches"
      hint="Timeline and batch groups for campaign execution."
      kpis={kpis}
    >
      <ReusableTableEngine<BatchRow>
        title="All Batches"
        description="Master list of operational batches."
        reportKey="cineva_jm_batches"
        savedViewsAdapter={savedViewsAdapter}
        rows={batches as BatchRow[]}
        loading={loading}
        columns={columns}
        visibleColumns={visibleCols}
        onVisibleColumnsChange={setVisibleCols}
        getRowKey={(row) => row.batch_id}
        onRefresh={() => void load()}
        enableExport
        onExportExcel={(data, cols) => exportAdminTableToXlsx(data, cols, 'cineva-batches.xlsx')}
      />
    </CinevaOpsPageShell>
  );
}
