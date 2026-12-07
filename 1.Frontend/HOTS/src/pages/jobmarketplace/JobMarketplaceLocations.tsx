import React, { useEffect, useMemo, useState } from 'react';
import { ReusableTableEngine, type ReusableColumn } from '@hots/table-engine';
import { jobMarketplaceService, Location } from '@/services/jobMarketplaceService';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CinevaOpsPageShell, type CinevaOpsKpi } from '@/features/cineva-shared/CinevaOpsPageShell';
import { createLocalSavedViewsAdapter, exportAdminTableToXlsx } from '@/features/cineva-shared/kolTableAdapter';

type LocationRow = Location & Record<string, unknown>;
const savedViewsAdapter = createLocalSavedViewsAdapter();

export default function JobMarketplaceLocations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    outlet_name: true,
    address: true,
    batch_name: true,
    gmaps_url: true,
  });

  const load = async () => {
    try {
      setLoading(true);
      const res = await jobMarketplaceService.getLocations();
      setLocations(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const columns: ReusableColumn<LocationRow>[] = useMemo(() => [
    { key: 'outlet_name', label: 'Outlet Name', sortable: true, filterable: true, hideable: false, formatter: (row) => <span className="font-semibold text-foreground">{row.outlet_name}</span> },
    { key: 'address', label: 'Address', sortable: false, filterable: true, hideable: true, formatter: (row) => <span className="text-xs text-muted-foreground">{row.address}</span> },
    { key: 'batch_name', label: 'Batch Context', sortable: true, filterable: true, hideable: true, formatter: (row) => <span className="font-mono text-xs">{row.batch_name || '-'}</span> },
    {
      key: 'gmaps_url',
      label: 'Maps',
      sortable: false,
      filterable: false,
      hideable: false,
      formatter: (row) => row.gmaps_url ? (
        <Button variant="ghost" size="sm" asChild>
          <a href={row.gmaps_url} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4 text-primary" />
          </a>
        </Button>
      ) : '-',
    },
  ], []);

  const kpis: CinevaOpsKpi[] = [
    { key: 'total', label: 'Total Outlets', value: locations.length },
    { key: 'mapped', label: 'With Maps URL', value: locations.filter(l => Boolean(l.gmaps_url)).length, tone: 'accent' },
  ];

  return (
    <CinevaOpsPageShell
      title="Outlet Locations"
      hint="Target outlets and campaign visit locations."
      kpis={kpis}
    >
      <ReusableTableEngine<LocationRow>
        title="Location Directory"
        description="Master list of visitable outlets."
        reportKey="cineva_jm_locations"
        savedViewsAdapter={savedViewsAdapter}
        rows={locations as LocationRow[]}
        loading={loading}
        columns={columns}
        visibleColumns={visibleCols}
        onVisibleColumnsChange={setVisibleCols}
        getRowKey={(row) => row.location_id}
        onRefresh={() => void load()}
        enableExport
        onExportExcel={(data, cols) => exportAdminTableToXlsx(data, cols, 'cineva-locations.xlsx')}
      />
    </CinevaOpsPageShell>
  );
}
