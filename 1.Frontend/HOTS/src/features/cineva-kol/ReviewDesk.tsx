import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ReusableTableEngine } from '@hots/table-engine';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CinevaOpsPageShell, type CinevaOpsFilterPill, type CinevaOpsKpi } from '../cineva-shared/CinevaOpsPageShell';
import {
  CINEVA_REPORT_KEYS, buildReviewTableColumns, createLocalSavedViewsAdapter,
  exportAdminTableToXlsx, flattenAssignmentsForTable, type ReviewTableRow,
} from '../cineva-shared/kolTableAdapter';
import { buildAdminApprovalEvents, buildIcsCalendar, downloadIcsFile } from '../cineva-campaigns/ics';
import {
  defaultExtensionRules, defaultStageTemplates, findStageTemplate, maxExtensionDaysPerRequest,
  stagePlanCalendar, stageWindowState,
} from '../cineva-campaigns/stages';
import { kolWorkApi } from './kolWorkApi';
import {
  APPROVALS, gateLabel, lastOf, lateStatusLabel, qcStatusLabel, rupiah, todayWIB, toStagePlan,
  type WorkAssignment, type WorkCampaign, type WorkCampaignDetail, type WorkDeliverable,
} from './kolWorkModel';

const input = 'min-h-[44px] w-full rounded-md border border-input bg-background px-3 text-base';
const primary = 'min-h-[44px] rounded-md bg-primary px-4 font-medium text-primary-foreground disabled:opacity-50';
const outline = 'min-h-[44px] rounded-md border border-border px-4 font-medium disabled:opacity-50';
const windowLabel = { timeline: 'Terbuka', reopen: 'Dibuka ulang PIC', not_started: 'Belum dibuka', closed: 'Tertutup' } as const;
type Act = (run: () => Promise<unknown>, done: string) => Promise<void>;

const savedViewsAdapter = createLocalSavedViewsAdapter();
type PendingInlineDecision = {
  rows: ReviewTableRow[];
  target: 'approved' | 'revision_requested';
  resolve?: () => void;
  reject?: (err: Error) => void;
};

/** Admin: review drafts, decide late requests, manage live stage plan & extensions, export .ics, and record payouts. */
export function ReviewDesk() {
  const [campaigns, setCampaigns] = useState<WorkCampaign[] | null>(null);
  const [campaignId, setCampaignId] = useState('');
  const [campaignDetail, setCampaignDetail] = useState<WorkCampaignDetail | null>(null);
  const [rows, setRows] = useState<WorkAssignment[] | null>(null);
  const [pipelineFilter, setPipelineFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({});
  const [pendingDecision, setPendingDecision] = useState<PendingInlineDecision | null>(null);
  const [decisionTicks, setDecisionTicks] = useState<string[]>([]);
  const [decisionNote, setDecisionNote] = useState('');
  const [icsMode, setIcsMode] = useState<'aggregated' | 'per_task'>('aggregated');
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const pendingRef = useRef<PendingInlineDecision | null>(null);
  pendingRef.current = pendingDecision;

  useEffect(() => {
    const controller = new AbortController();
    kolWorkApi.listCampaigns(controller.signal)
      .then(page => {
        setCampaigns(page.items);
        const preferred = page.items.find(item => !/^campaign-demo/i.test(item.id)) ?? page.items[0];
        setCampaignId(current => (current && page.items.some(item => item.id === current) ? current : preferred?.id || ''));
      })
      .catch(cause => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Gagal memuat campaign.'); });
    return () => controller.abort();
  }, []);
  const load = useCallback(async (signal?: AbortSignal) => {
    if (!campaignId) return;
    try {
      const [assignmentsPage, detail] = await Promise.all([
        kolWorkApi.listAssignments(campaignId, signal),
        kolWorkApi.getCampaign(campaignId, signal),
      ]);
      setRows(assignmentsPage.items);
      setCampaignDetail(detail);
      setError('');
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : 'Gagal memuat pekerjaan KOL.');
    }
  }, [campaignId]);
  useEffect(() => { setRows(null); setCampaignDetail(null); const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const act: Act = async (run, done) => {
    setBusy(true); setMessage(null);
    try { await run(); setMessage({ kind: 'ok', text: done }); }
    catch (cause) { setMessage({ kind: 'error', text: cause instanceof Error ? cause.message : 'Aksi gagal.' }); }
    finally { setBusy(false); await load(); }
  };

  const exportCalendar = () => {
    if (!campaignDetail || !rows) return;
    const events = buildAdminApprovalEvents([{
      campaignId: campaignDetail.id,
      campaignTitle: campaignDetail.title,
      brand: campaignDetail.brand,
      stagePlan: toStagePlan(campaignDetail.stagePlan),
      assignments: rows.map(row => ({ id: row.id, creatorName: row.creatorName, deliverables: row.deliverables })),
    }], { mode: icsMode });
    if (!events.length) {
      setMessage({ kind: 'error', text: 'Belum ada jadwal tahap atau deliverable untuk diekspor.' });
      return;
    }
    const ics = buildIcsCalendar(events, { name: `Cineva Admin — ${campaignDetail.title}` });
    downloadIcsFile(`cineva-admin-${campaignDetail.id}.ics`, ics);
    setMessage({ kind: 'ok', text: 'Jadwal review (.ics) diunduh. Impor ke Google Calendar untuk pengingat approval.' });
  };

  const creatorDeliverables = (row: WorkAssignment) => row.deliverables.filter(item => item.outputOwner === 'creator');
  const hasPendingLate = (row: WorkAssignment) => creatorDeliverables(row).some(item => (item.lateRequests ?? []).some(req => req.status === 'pending'));

  const counts = useMemo(() => {
    const list = rows ?? [];
    let submitted = 0;
    let latePending = 0;
    let revision = 0;
    let payoutPending = 0;
    let paid = 0;
    for (const row of list) {
      const items = creatorDeliverables(row);
      if (items.some(item => item.status === 'submitted')) submitted += 1;
      if (items.some(item => (item.lateRequests ?? []).some(req => req.status === 'pending'))) latePending += 1;
      if (items.some(item => item.status === 'revision_requested')) revision += 1;
      if (row.payoutRequestId !== null && row.remaining > 0) payoutPending += 1;
      if (row.remaining <= 0) paid += 1;
    }
    return { all: list.length, submitted, latePending, revision, payoutPending, paid };
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (!rows) return null;
    switch (pipelineFilter) {
      case 'submitted': return rows.filter(row => creatorDeliverables(row).some(item => item.status === 'submitted'));
      case 'late_pending': return rows.filter(hasPendingLate);
      case 'revision_requested': return rows.filter(row => creatorDeliverables(row).some(item => item.status === 'revision_requested'));
      case 'payout_pending': return rows.filter(row => row.payoutRequestId !== null && row.remaining > 0);
      case 'paid': return rows.filter(row => row.remaining <= 0);
      default: return rows;
    }
  }, [rows, pipelineFilter]);

  const activeStageBadge = useMemo(() => {
    const plan = toStagePlan(campaignDetail?.stagePlan);
    if (!plan) return null;
    try {
      const calendar = stagePlanCalendar(plan);
      const today = todayWIB();
      const current = calendar.find(item => stageWindowState(calendar, item.key, today).open) ?? calendar[0];
      if (!current) return null;
      const state = stageWindowState(calendar, current.key, today);
      return `${current.label}: ${windowLabel[state.open ? state.via : state.why]}`;
    } catch {
      return null;
    }
  }, [campaignDetail]);

  const tableRows = useMemo(
    () => flattenAssignmentsForTable(filteredRows ?? [], activeStageBadge),
    [filteredRows, activeStageBadge],
  );

  const tableColumns = useMemo(() => buildReviewTableColumns({
    renderLateAction: (row) => {
      if (!row.pendingLateRequestId) return <span className="text-xs text-muted-foreground">-</span>;
      const reqId = row.pendingLateRequestId;
      return (
        <div className="space-y-1 text-xs">
          <p className="font-medium text-foreground">{row.pendingLateReason}</p>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => void act(() => kolWorkApi.decideLateSubmission(reqId, { decision: 'approved' }), 'Izin submit terlambat disetujui.')}
              className="rounded bg-primary px-2 py-1 text-xs font-medium text-primary-foreground disabled:opacity-50"
            >
              Setujui
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void act(() => kolWorkApi.decideLateSubmission(reqId, { decision: 'rejected' }), 'Izin submit terlambat ditolak.')}
              className="rounded border border-border px-2 py-1 text-xs font-medium disabled:opacity-50"
            >
              Tolak
            </button>
          </div>
        </div>
      );
    },
  }), [busy]);

  useEffect(() => {
    setVisibleCols(prev => Object.fromEntries(tableColumns.map(c => [String(c.key), prev[String(c.key)] ?? true])));
  }, [tableColumns]);
  useEffect(() => { setSelectedKeys([]); }, [campaignId, pipelineFilter]);

  const selectedTableRows = useMemo(() => {
    const set = new Set(selectedKeys.map(String));
    return tableRows.filter(r => set.has(r.rowKey));
  }, [tableRows, selectedKeys]);

  const selectedSubmitted = useMemo(
    () => selectedTableRows.filter(r => r.status === 'submitted' && r.draftVersion > 0),
    [selectedTableRows],
  );
  const selectedLate = useMemo(
    () => selectedTableRows.filter(r => r.pendingLateRequestId !== null),
    [selectedTableRows],
  );

  const handleCellSave = async (row: ReviewTableRow, field: string, value: string) => {
    if (field === 'deadline') {
      throw new Error('Ubah tenggat lewat Kalender tahap & perpanjangan.');
    }
    if (field === 'draftUrl') {
      await act(() => kolWorkApi.submitDraft(row.deliverableId, { url: value.trim(), note: '' }), 'Link draft diperbarui.');
      return;
    }
    if (field === 'postingUrl' || field === 'postedAt') {
      const url = field === 'postingUrl' ? value.trim() : row.postingUrl;
      const postedAt = field === 'postedAt' ? value.trim() : (row.postedAt || todayWIB());
      if (!url) throw new Error('Link posting wajib diisi.');
      await act(() => kolWorkApi.recordPosting(row.deliverableId, { url, postedAt }), 'Data posting diperbarui.');
      return;
    }
    if (field === 'status') {
      if (value !== 'approved' && value !== 'revision_requested') {
        throw new Error('Pilih Disetujui atau Perlu revisi.');
      }
      if (row.draftVersion <= 0) {
        throw new Error('Belum ada draft untuk direview.');
      }
      setDecisionTicks([]);
      setDecisionNote('');
      await new Promise<void>((resolve, reject) => {
        setPendingDecision({ rows: [row], target: value, resolve, reject });
      });
    }
  };

  const confirmDecision = async () => {
    const current = pendingRef.current;
    if (!current) return;
    if (current.target === 'approved' && !APPROVALS.every(([k]) => decisionTicks.includes(k))) {
      setMessage({ kind: 'error', text: 'Centang persetujuan client dan owner Cineva.' });
      return;
    }
    if (current.target === 'revision_requested' && !decisionNote.trim()) {
      setMessage({ kind: 'error', text: 'Catatan wajib untuk meminta revisi.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    let okCount = 0;
    const failures: string[] = [];
    for (const targetRow of current.rows) {
      try {
        await kolWorkApi.reviewDraft(targetRow.deliverableId, {
          decision: current.target,
          draftVersion: targetRow.draftVersion,
          note: decisionNote.trim(),
          ...(current.target === 'approved' ? { approvals: [...decisionTicks] } : {}),
        });
        okCount += 1;
      } catch (cause) {
        failures.push(`${targetRow.creatorName}: ${cause instanceof Error ? cause.message : 'gagal'}`);
      }
    }
    setBusy(false);
    setPendingDecision(null);
    setSelectedKeys([]);
    await load();
    if (failures.length > 0) {
      setMessage({ kind: 'error', text: `${okCount} diproses, ${failures.length} gagal (${failures[0]}).` });
      current.reject?.(new Error(failures[0]));
    } else {
      setMessage({ kind: 'ok', text: current.target === 'approved' ? `${okCount} draft disetujui.` : `${okCount} permintaan revisi terkirim.` });
      current.resolve?.();
    }
  };

  const cancelDecision = () => {
    const current = pendingRef.current;
    setPendingDecision(null);
    current?.reject?.(new Error('Dibatalkan'));
  };

  const bulkApproveLate = async () => {
    if (selectedLate.length === 0) return;
    setBusy(true); setMessage(null);
    let okCount = 0;
    for (const r of selectedLate) {
      if (r.pendingLateRequestId !== null) {
        try { await kolWorkApi.decideLateSubmission(r.pendingLateRequestId, { decision: 'approved' }); okCount += 1; } catch { /* reported below */ }
      }
    }
    setBusy(false); setSelectedKeys([]); await load();
    setMessage({ kind: 'ok', text: `${okCount} izin submit terlambat disetujui.` });
  };

  const kpis: CinevaOpsKpi[] = [
    { key: 'all', label: 'Total KOL', value: counts.all, active: pipelineFilter === 'all', onClick: () => setPipelineFilter('all') },
    { key: 'submitted', label: 'Menunggu Review', value: counts.submitted, tone: counts.submitted > 0 ? 'accent' : 'default', active: pipelineFilter === 'submitted', onClick: () => setPipelineFilter('submitted') },
    { key: 'late_pending', label: 'Izin Terlambat', value: counts.latePending, tone: counts.latePending > 0 ? 'destructive' : 'default', active: pipelineFilter === 'late_pending', onClick: () => setPipelineFilter('late_pending') },
    { key: 'payout_pending', label: 'Siap Cair', value: counts.payoutPending, tone: counts.payoutPending > 0 ? 'warning' : 'default', active: pipelineFilter === 'payout_pending', onClick: () => setPipelineFilter('payout_pending') },
  ];

  const filters: CinevaOpsFilterPill[] = [
    { key: 'all', label: 'Semua', count: counts.all },
    { key: 'submitted', label: 'Menunggu Review', count: counts.submitted },
    { key: 'late_pending', label: 'Izin Terlambat', count: counts.latePending },
    { key: 'revision_requested', label: 'Perlu Revisi', count: counts.revision },
    { key: 'payout_pending', label: 'Siap Cair', count: counts.payoutPending },
    { key: 'paid', label: 'Lunas', count: counts.paid },
  ];

  return (
    <CinevaOpsPageShell
      wrapTheme={false}
      breadcrumbs={[{ label: 'Operations Desk', to: '/ops/today' }, { label: 'Review & QC' }]}
      title="Review kerja KOL"
      hint="Periksa link draft, izin terlambat, kalender tahap, lalu catat pencairan."
      actions={campaigns && campaigns.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden md:flex items-center gap-1 rounded-md border border-border p-0.5">
            <button type="button" onClick={() => setViewMode('cards')} className={`rounded px-3 py-1.5 text-xs font-medium ${viewMode === 'cards' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>Kartu</button>
            <button type="button" onClick={() => setViewMode('table')} className={`rounded px-3 py-1.5 text-xs font-medium ${viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>Tabel</button>
          </div>
          <button type="button" disabled={!campaignDetail || !rows} onClick={exportCalendar} className={outline}>Unduh Jadwal Review (.ics)</button>
        </div>
      ) : undefined}
      kpis={campaigns && campaigns.length > 0 ? kpis : undefined}
      filters={campaigns && campaigns.length > 0 ? filters : undefined}
      activeFilter={pipelineFilter}
      onFilterChange={setPipelineFilter}
      filterAriaLabel="Filter alur review"
      toolbarExtra={campaigns && campaigns.length > 0 ? (
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-[180px] text-sm font-medium">Campaign
            <select value={campaignId} onChange={event => setCampaignId(event.target.value)} className={input}>{campaigns.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
          </label>
          <label className="text-sm font-medium">Mode kalender
            <select aria-label="Mode kalender" value={icsMode} onChange={event => setIcsMode(event.target.value as 'aggregated' | 'per_task')} className={input}>
              <option value="aggregated">Gabungan per tahap</option>
              <option value="per_task">Per task KOL</option>
            </select>
          </label>
        </div>
      ) : undefined}
    >
      {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
      {campaigns && campaigns.length === 0 && <p className="text-sm text-muted-foreground">Belum ada campaign. Konfirmasi pelamar di tab Admin terlebih dahulu.</p>}
      {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={`mb-3 rounded-md border p-3 text-sm ${message.kind === 'error' ? 'border-destructive text-destructive' : 'border-primary'}`}>{message.text}</p>}
      {campaignDetail && <AdminStagePlanCard campaign={campaignDetail} busy={busy} act={act} />}
      {pendingDecision && (
        <Card className="mb-4 border-primary" aria-label="Konfirmasi keputusan review"><CardContent className="space-y-3 p-4">
          <p className="text-sm font-semibold">
            {pendingDecision.target === 'approved' ? `Setujui ${pendingDecision.rows.length} draft` : `Minta revisi (${pendingDecision.rows.length} draft)`}
          </p>
          {pendingDecision.target === 'approved' && (
            <fieldset className="space-y-1">
              <legend className="text-xs font-medium text-muted-foreground">Persetujuan (keduanya wajib)</legend>
              {APPROVALS.map(([key, label]) => (
                <label key={key} className="flex min-h-[36px] items-center gap-2 text-sm">
                  <input type="checkbox" checked={decisionTicks.includes(key)} onChange={e => setDecisionTicks(cur => e.target.checked ? [...cur, key] : cur.filter(x => x !== key))} className="h-4 w-4" />
                  {label}
                </label>
              ))}
            </fieldset>
          )}
          <label className="block text-sm">
            Catatan {pendingDecision.target === 'revision_requested' ? '(wajib)' : '(opsional)'}
            <textarea value={decisionNote} onChange={e => setDecisionNote(e.target.value)} rows={2} maxLength={2000} className={`${input} py-2`} />
          </label>
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => void confirmDecision()} className={primary}>Konfirmasi</button>
            <button type="button" disabled={busy} onClick={cancelDecision} className={outline}>Batal</button>
          </div>
        </CardContent></Card>
      )}
      {rows === null && campaignId && !error && <p role="status" className="text-sm text-muted-foreground">Memuat pekerjaan KOL…</p>}
      {filteredRows && filteredRows.length === 0 && rows && rows.length > 0 && (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Tidak ada pekerjaan KOL pada filter ini.</p>
      )}
      {viewMode === 'table' && filteredRows ? (
        <ReusableTableEngine<ReviewTableRow>
          title={`Review KOL${campaignDetail ? ` — ${campaignDetail.title}` : ''}`}
          reportKey={CINEVA_REPORT_KEYS.reviewDesk}
          savedViewsAdapter={savedViewsAdapter}
          rows={tableRows}
          columns={tableColumns}
          visibleColumns={visibleCols}
          onVisibleColumnsChange={setVisibleCols}
          getRowKey={(row) => row.rowKey}
          onCellSave={handleCellSave}
          selectable
          selectedRowKeys={selectedKeys}
          onSelectionChange={(keys) => setSelectedKeys(keys)}
          enableExport
          onExportExcel={(data, cols) => exportAdminTableToXlsx(data, cols, `review-kol-${campaignId || 'all'}.xlsx`)}
          headerActions={(selectedSubmitted.length > 0 || selectedLate.length > 0) ? (
            <div className="flex flex-wrap items-center gap-2">
              {selectedSubmitted.length > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => { setDecisionTicks([]); setDecisionNote(''); setPendingDecision({ rows: selectedSubmitted, target: 'approved' }); }}
                  className="min-h-[36px] rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                >
                  Setujui draft ({selectedSubmitted.length})
                </button>
              )}
              {selectedLate.length > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void bulkApproveLate()}
                  className="min-h-[36px] rounded-md border border-primary px-3 text-xs font-semibold text-primary disabled:opacity-50"
                >
                  Setujui izin terlambat ({selectedLate.length})
                </button>
              )}
            </div>
          ) : undefined}
        />
      ) : (
        <div className="space-y-4">{filteredRows?.map(row => <AssignmentCard key={row.id} row={row} stageLabel={activeStageBadge} busy={busy} act={act} />)}</div>
      )}
    </CinevaOpsPageShell>
  );
}

function AdminStagePlanCard({ campaign, busy, act }: { campaign: WorkCampaignDetail; busy: boolean; act: Act }) {
  const plan = toStagePlan(campaign.stagePlan);
  const [templateId, setTemplateId] = useState(plan?.templateId ?? defaultStageTemplates[0].id);
  const [startDate, setStartDate] = useState(plan?.startDate ?? todayWIB());
  const [holidays, setHolidays] = useState(plan?.holidays.join(', ') ?? '');
  const [extStage, setExtStage] = useState('');
  const [extDays, setExtDays] = useState('1');
  const [extReason, setExtReason] = useState('');
  const [extProofText, setExtProofText] = useState('');

  let calendar: ReturnType<typeof stagePlanCalendar> = [];
  if (plan) try { calendar = stagePlanCalendar(plan); } catch { calendar = []; }
  const template = plan ? findStageTemplate(plan.templateId) : undefined;
  const usedDays = plan?.extensions.reduce((sum, item) => sum + item.days, 0) ?? 0;
  const extensionLeft = Math.max(0, defaultExtensionRules.maxTotalDays - usedDays);
  const requestsLeft = Math.max(0, (defaultExtensionRules.maxRequests ?? 0) - (plan?.extensions.length ?? 0));
  const today = todayWIB();

  const savePlan = (event: FormEvent) => {
    event.preventDefault();
    const list = holidays.split(/[\s,;]+/).filter(Boolean);
    void act(() => kolWorkApi.setStagePlan(campaign.id, { templateId, startDate, holidays: list, expectedRevision: campaign.revision }), 'Kalender tahap campaign tersimpan.');
  };
  const saveExtension = (event: FormEvent) => {
    event.preventDefault();
    const stageKey = extStage || template?.stages[0]?.key || '';
    void act(
      () => kolWorkApi.addExtension(campaign.id, { stageKey, days: Number(extDays), reason: extReason.trim(), proof: { kind: 'text', text: extProofText.trim() } }),
      'Perpanjangan waktu tahap tercatat.',
    ).then(() => { setExtReason(''); setExtProofText(''); });
  };

  return (
    <Card className="mb-4" aria-label="Kalender tahap campaign"><CardContent className="space-y-3 p-4">
      <h2 className="text-base font-semibold">Kalender tahap &amp; perpanjangan</h2>
      {!plan && (
        <form onSubmit={savePlan} className="grid gap-3 sm:grid-cols-3" aria-label="Susun kalender tahap live">
          <label className="text-sm">Template tahap
            <select value={templateId} onChange={event => setTemplateId(event.target.value)} className={input}>
              {defaultStageTemplates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="text-sm">Tanggal mulai tahap
            <input type="date" required value={startDate} onChange={event => setStartDate(event.target.value)} className={input} />
          </label>
          <label className="text-sm">Hari libur (YYYY-MM-DD, pisah koma)
            <input value={holidays} onChange={event => setHolidays(event.target.value)} className={input} placeholder="Opsional" />
          </label>
          <div className="sm:col-span-3"><button type="submit" disabled={busy} className={primary}>Simpan kalender tahap</button></div>
        </form>
      )}
      {plan && (
        <>
          <ol className="space-y-1 text-sm">
            {calendar.map(item => {
              const state = stageWindowState(calendar, item.key, today);
              const extra = plan.extensions.filter(ext => ext.stageKey === item.key).reduce((sum, ext) => sum + ext.days, 0);
              return (
                <li key={item.key} className="flex flex-wrap items-center justify-between gap-2">
                  <span><span className="font-medium">{item.label}</span> · {item.start} s/d {item.end}{extra > 0 ? ` (+${extra} hari)` : ''}</span>
                  <Badge variant={state.open ? 'default' : 'secondary'}>{windowLabel[state.open ? state.via : state.why]}</Badge>
                </li>
              );
            })}
          </ol>
          <p className="text-xs text-muted-foreground">Perpanjangan tersisa: {extensionLeft} hari, {requestsLeft} pengajuan (maks {maxExtensionDaysPerRequest} hari per izin).</p>
          {template && extensionLeft > 0 && requestsLeft > 0 && (
            <form onSubmit={saveExtension} className="space-y-2 border-t border-border pt-3" aria-label="Catat perpanjangan waktu">
              <p className="text-sm font-medium">Catat perpanjangan waktu</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-sm">Tahap diperpanjang
                  <select value={extStage || template.stages[0]?.key || ''} onChange={event => setExtStage(event.target.value)} className={input}>
                    {template.stages.map(stage => <option key={stage.key} value={stage.key}>{stage.label}</option>)}
                  </select>
                </label>
                <label className="text-sm">Tambahan hari (1–{Math.min(extensionLeft, maxExtensionDaysPerRequest)})
                  <input type="number" min="1" max={Math.min(extensionLeft, maxExtensionDaysPerRequest)} step="1" required value={extDays} onChange={event => setExtDays(event.target.value)} className={input} />
                </label>
              </div>
              <label className="block text-sm">Alasan perpanjangan
                <input required maxLength={500} value={extReason} onChange={event => setExtReason(event.target.value)} className={input} placeholder="Mis. sakit / bencana" />
              </label>
              <label className="block text-sm">Bukti perpanjangan (teks)
                <input required maxLength={500} value={extProofText} onChange={event => setExtProofText(event.target.value)} className={input} placeholder="Mis. Surat dokter terverifikasi" />
              </label>
              <button type="submit" disabled={busy || !extReason.trim() || !extProofText.trim()} className={outline}>Simpan perpanjangan</button>
            </form>
          )}
        </>
      )}
    </CardContent></Card>
  );
}

function AssignmentCard({ row, stageLabel, busy, act }: { row: WorkAssignment; stageLabel: string | null; busy: boolean; act: Act }) {
  const [amount, setAmount] = useState(String(Math.max(0, row.remaining))), [paidAt, setPaidAt] = useState(todayWIB()), [evidence, setEvidence] = useState('');
  const pending = row.payoutRequestId !== null && row.remaining > 0;
  const gateText = row.paymentGate.open
    ? 'Gate Pencairan: Terbuka'
    : `Gate: Kurang ${row.paymentGate.missing.map(key => gateLabel[key] ?? key).join(', ')}`;
  return (
    <Card aria-label={`KOL ${row.creatorName}`}><CardContent className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">{row.creatorName}</h3>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {stageLabel && <Badge variant="outline">{stageLabel}</Badge>}
            <Badge variant={row.paymentGate.open ? 'default' : 'secondary'}>{gateText}</Badge>
          </div>
        </div>
        <Badge variant={row.remaining <= 0 ? 'default' : 'secondary'}>{row.remaining <= 0 ? 'Lunas' : pending ? 'Pencairan diajukan' : `Fee ${rupiah(row.feeAmount)}`}</Badge>
      </div>
      {row.deliverables.filter(item => item.outputOwner === 'creator').map(item => <ReviewItem key={item.id} item={item} busy={busy} act={act} />)}
      {pending && (
        <form className="space-y-2 border-t border-border pt-3" aria-label={`Catat pencairan ${row.creatorName}`} onSubmit={event => { event.preventDefault(); void act(() => kolWorkApi.recordPayout(row.id, { id: crypto.randomUUID(), amount: Number(amount), paidAt, evidence: evidence.trim() }), `Pencairan ${row.creatorName} tercatat.`); }}>
          <p className="text-sm font-medium">Catat pencairan (Finance)</p>
          <label className="block text-sm">Nominal (Rp)<input type="number" min="1" step="1" required value={amount} onChange={event => setAmount(event.target.value)} className={input} /></label>
          <label className="block text-sm">Tanggal bayar<input type="date" required value={paidAt} onChange={event => setPaidAt(event.target.value)} className={input} /></label>
          <label className="block text-sm">Referensi bukti transfer<input required value={evidence} onChange={event => setEvidence(event.target.value)} className={input} /></label>
          <button type="submit" disabled={busy} className={primary}>Catat pencairan</button>
        </form>
      )}
    </CardContent></Card>
  );
}

function ReviewItem({ item, busy, act }: { item: WorkDeliverable; busy: boolean; act: Act }) {
  const [note, setNote] = useState(''), [ticked, setTicked] = useState<string[]>([]);
  const draft = lastOf(item.drafts);
  const both = APPROVALS.every(([key]) => ticked.includes(key));
  const lateRequests = item.lateRequests ?? [];
  return (
    <div className="space-y-2 rounded-md border border-border p-3" aria-label={`Review ${item.title}`}>
      <div className="flex items-center justify-between gap-3"><p className="text-sm font-medium">{item.title} · Tenggat {item.deadline}</p><Badge variant="secondary">{qcStatusLabel[item.status]}</Badge></div>
      {lateRequests.length > 0 && (
        <div className="space-y-2 rounded-md border border-border bg-muted/30 p-2 text-sm">
          <p className="font-medium">Pengajuan submit terlambat</p>
          {lateRequests.map(req => (
            <div key={req.id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>Alasan KOL: {req.reason}</span>
                <Badge variant={req.status === 'approved' ? 'default' : 'secondary'}>{lateStatusLabel[req.status]}</Badge>
              </div>
              {req.status === 'pending' && (
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={() => void act(() => kolWorkApi.decideLateSubmission(req.id, { decision: 'approved' }), 'Izin submit terlambat disetujui.')} className={primary}>Setujui izin terlambat</button>
                  <button type="button" disabled={busy} onClick={() => void act(() => kolWorkApi.decideLateSubmission(req.id, { decision: 'rejected' }), 'Izin submit terlambat ditolak.')} className={outline}>Tolak izin terlambat</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {draft && <p className="text-sm">Draft v{draft.version}: <a href={draft.url} target="_blank" rel="noreferrer" className="underline">{draft.url}</a>{draft.note && <> · {draft.note}</>}</p>}
      {item.posting && <p className="text-sm">Posting {item.posting.postedAt}: <a href={item.posting.url} target="_blank" rel="noreferrer" className="underline">{item.posting.url}</a></p>}
      {item.status === 'submitted' && draft && (
        <div className="space-y-2">
          <label className="block text-sm">Catatan review<textarea value={note} maxLength={2000} onChange={event => setNote(event.target.value)} className={`${input} py-2`} /></label>
          <fieldset className="space-y-1"><legend className="text-sm font-medium">Persetujuan (keduanya wajib untuk menyetujui)</legend>
            {APPROVALS.map(([key, label]) => (
              <label key={key} className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={ticked.includes(key)} onChange={event => setTicked(current => (event.target.checked ? [...current, key] : current.filter(entry => entry !== key)))} className="h-5 w-5" />{label}</label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy || !note.trim()} onClick={() => void act(() => kolWorkApi.reviewDraft(item.id, { decision: 'revision_requested', draftVersion: draft.version, note: note.trim() }), 'Permintaan revisi terkirim ke KOL.')} className={outline}>Minta revisi</button>
            <button type="button" disabled={busy || !both} onClick={() => void act(() => kolWorkApi.reviewDraft(item.id, { decision: 'approved', draftVersion: draft.version, note: note.trim(), approvals: [...ticked] }), 'Draft disetujui.')} className={primary}>Setujui draft</button>
          </div>
          {!note.trim() && <p className="text-xs text-muted-foreground">Catatan wajib untuk meminta revisi.</p>}
        </div>
      )}
    </div>
  );
}
