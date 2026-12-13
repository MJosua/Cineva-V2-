import { useEffect, useState, type ReactNode } from 'react';
import { MoreVertical } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { badgeVariants } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { focusAction } from '../cineva-shared/focus';
import { NextStepCard } from '../cineva-shared/NextStepCard';
import { albumProps } from '../cineva-shared/jobPalette';
import { workflowSteps } from './workflow';
import type { Actor } from '../cineva-inquiries/domain';
import { demoIdentities } from '../cineva-inquiries/repository';
import type { Campaign, TalentAssignment } from './model';
import { campaignRepository, type CampaignRepository } from './repository';
import { CampaignEditor } from './CampaignEditor';
import { AssignmentEditor } from './AssignmentEditor';
import { CampaignSetup, DeliverableEditor } from './CampaignSetup';
import { StagePlanPanel } from './StagePlanPanel';
import { BudgetPanel } from './BudgetPanel';
import { RatingCriteriaEditor, RatingPanel } from './RatingPanel';
import { CreatorWorkflowPanel, WorkflowBoard } from './CreatorWorkflowPanel';
import { ContentPlannerSheetPanel } from './ContentPlannerSheetPanel';
import { RegistrationDesk } from './RegistrationDesk';
import { WorksheetExportMenu } from './WorksheetExportMenu';
import {
  buildRekap2026AoA,
  type MatrixAssignmentExt,
  type MatrixCampaignExt,
} from './worksheetExport';

const isHttpUrl = (value: string) => /^https?:\/\//i.test(value.trim());

const DATA_STATUS_META: Record<'incomplete' | 'in_progress' | 'completed', { label: string; className: string }> = {
  completed: { label: 'Data Lengkap', className: 'bg-primary/15 text-primary' },
  in_progress: { label: 'Data Proses', className: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
  incomplete: { label: 'Data Belum Lengkap', className: 'bg-destructive/15 text-destructive' },
};

const formatRekapRupiah = (value: string | number) =>
  typeof value === 'number' ? `Rp${Math.round(value).toLocaleString('id-ID')}` : String(value || '—');

type DeskTab = 'overview' | 'setup' | 'planner' | 'talent';
const DESK_TABS: readonly DeskTab[] = ['overview', 'setup', 'planner', 'talent'];
const PENDING_QC_FILTER = 'pending_qc';

/** Sama dengan predikat hqMonitoring di CinevaProgram: draft berstatus submitted atau storyline versi terakhir belum direview. */
const needsQc = (assignment: TalentAssignment) => {
  const deliveries = Object.values(assignment.execution?.deliverables ?? {});
  if (deliveries.some(delivery => delivery.status === 'submitted')) return true;
  const storyline = assignment.workflow?.storyline;
  if (!storyline || storyline.submissions.length === 0) return false;
  const latestVersion = storyline.submissions[storyline.submissions.length - 1].version;
  return !storyline.reviews.some(review => review.version === latestVersion);
};

export interface AssignmentPanelProps {
  assignment: TalentAssignment;
  products: Campaign['products'];
  actor: Actor;
  onChange: (update: (latest: TalentAssignment) => TalentAssignment) => void;
  sowFee?: number;
  stagePlan?: Campaign['stagePlan'];
  hideProductPicker?: boolean;
}

export function CampaignDesk({ actor, onIdentityChange, repository = campaignRepository, renderExecution, renderFinance }: {
  actor: Actor;
  onIdentityChange: (id: string) => void;
  repository?: CampaignRepository;
  renderExecution?: (props: AssignmentPanelProps) => ReactNode;
  renderFinance?: (props: AssignmentPanelProps) => ReactNode;
}) {
  const [searchParams] = useSearchParams();
  const [, refresh] = useState(0);
  const [selected, setSelected] = useState(() => searchParams.get('campaign') ?? '');
  const [activeTab, setActiveTab] = useState<DeskTab>(() => {
    const requested = searchParams.get('tab');
    return DESK_TABS.find(tab => tab === requested) ?? 'overview';
  });
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(() =>
    actor.product === 'hq' && searchParams.get('filter') === 'qc' ? PENDING_QC_FILTER : '',
  );
  const [creating, setCreating] = useState(false);
  const [showRekap, setShowRekap] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [batchName, setBatchName] = useState('');

  useEffect(() => repository.subscribe(() => refresh(value => value + 1)), [repository]);

  let rows: Campaign[] = [];
  let readError = '';
  try {
    rows = repository.getCampaigns(actor);
  } catch (failure) {
    readError = (failure as Error).message;
  }

  const campaign = rows.find(row => row.id === selected) ?? rows[0];
  const isHq = actor.product === 'hq';

  /** Repository API mengembalikan Promise; repository lokal sinkron. Galat asinkron ditampilkan setelah selesai. */
  const settle = (result: unknown) => {
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      (result as Promise<unknown>).then(
        () => setError(''),
        failure => setError((failure as Error).message),
      );
    } else {
      setError('');
    }
  };
  const act = (action: () => unknown) => {
    try {
      settle(action());
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  const track = (result: unknown) => {
    if (result && typeof (result as Promise<unknown>).then === 'function') settle(result);
  };

  const selectCampaign = (id: string) => {
    setSelected(id);
    setAdding(false);
    setSelectedAssignmentId('');
    setError('');
  };

  const tabs: Array<{ id: DeskTab; label: string }> = [
    { id: 'overview', label: 'Ringkasan & Jadwal' },
    { id: 'setup', label: isHq ? 'Pendaftar & Setup' : 'Pendaftaran' },
    { id: 'planner', label: 'Content Planner' },
    { id: 'talent', label: `Talent & QC (${campaign?.assignments.length ?? 0})` },
  ];

  const effectiveAssignmentFilter = (() => {
    if (!campaign || !campaign.assignments.length) return '';
    if (isHq) {
      if (!selectedAssignmentId || selectedAssignmentId === 'all') return 'all';
      if (selectedAssignmentId === PENDING_QC_FILTER) return PENDING_QC_FILTER;
      return campaign.assignments.some(item => item.id === selectedAssignmentId) ? selectedAssignmentId : 'all';
    }
    return campaign.assignments.some(item => item.id === selectedAssignmentId)
      ? selectedAssignmentId
      : campaign.assignments[0].id;
  })();

  const pendingQcCount = campaign && isHq ? campaign.assignments.filter(needsQc).length : 0;

  const visibleAssignments = !campaign
    ? []
    : effectiveAssignmentFilter === 'all'
      ? campaign.assignments
      : effectiveAssignmentFilter === PENDING_QC_FILTER
        ? campaign.assignments.filter(needsQc)
        : campaign.assignments.filter(item => item.id === effectiveAssignmentFilter);
  const collapsePerCreator = isHq && visibleAssignments.length > 1;

  // F5 (Creator): langkah berikutnya dari alur kerja assignment yang sedang dipilih.
  // Urutan prioritas: perlu tindakan → sedang berjalan → belum dimulai.
  const creatorNext = (() => {
    if (isHq || !campaign || visibleAssignments.length !== 1) return null;
    const assignment = visibleAssignments[0];
    const steps = workflowSteps(assignment);
    const step =
      steps.find(item => item.state === 'issue') ??
      steps.find(item => item.state === 'active') ??
      steps.find(item => item.state === 'pending');
    return { assignment, step, index: step ? steps.indexOf(step) : -1, done: steps.filter(item => item.state === 'done').length, total: steps.length };
  })();
  // F4/F5 (HQ): langkah berikutnya campaign terpilih — antrean QC dulu, lalu progres seluruh talent.
  const hqNext = (() => {
    if (!isHq || !campaign || !campaign.assignments.length) return null;
    const steps = campaign.assignments.flatMap(item => workflowSteps(item));
    return { done: steps.filter(item => item.state === 'done').length, total: steps.length };
  })();
  const createIsFocus = !creating && !(hqNext && pendingQcCount > 0);
  const reviewQc = () => {
    setActiveTab('talent');
    setSelectedAssignmentId(PENDING_QC_FILTER);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => document.getElementById('campaign-talent')?.scrollIntoView({ block: 'start' })),
    );
  };
  const goToWork = (assignmentId: string) => {
    setActiveTab('talent');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => document.getElementById(`kerjakan-${assignmentId}`)?.scrollIntoView({ block: 'start' })),
    );
  };

  return (
    <section className="space-y-4 min-w-0 max-w-full" aria-label="Campaign operations">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 sm:p-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">
            Kelola brief, jadwal tahap, rencana konten, pendaftaran, dan progres talent dalam satu tampilan campaign.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isHq && (
            <Button
              size="sm"
              variant={createIsFocus ? 'default' : 'outline'}
              className={createIsFocus ? `min-h-[44px] ${focusAction}` : 'min-h-[44px]'}
              onClick={() => setCreating(value => !value)}
            >
              {creating ? 'Tutup form' : 'Buat campaign'}
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Menu lainnya campaign"
                className="min-h-[44px] min-w-[44px]"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              {isHq && rows.length > 0 && (
                <DropdownMenuItem onClick={() => setShowRekap(value => !value)}>
                  {showRekap ? 'Tutup Rekap 2026' : `Rekap 2026 (${rows.length})`}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                Pengaturan demo · akun ({actor.id})
              </DropdownMenuLabel>
              {demoIdentities[actor.product].map(id => (
                <DropdownMenuItem
                  key={id}
                  onClick={() => {
                    onIdentityChange(id);
                    setSelected('');
                    setSelectedAssignmentId('');
                    setCreating(false);
                    setAdding(false);
                    setError('');
                  }}
                >
                  {id === actor.id ? `✓ ${id}` : id}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {hqNext && campaign && (
        <NextStepCard
          testId="hq-campaign-next-step"
          eyebrow={`Langkah berikutnya · ${campaign.title}`}
          title={pendingQcCount ? `${pendingQcCount} talent menunggu QC` : 'Tidak ada antrean QC'}
          detail={
            pendingQcCount
              ? 'Periksa kiriman dan storyline yang belum ditinjau.'
              : `${campaign.assignments.length} talent di campaign ini.`
          }
          progress={{
            done: hqNext.done,
            total: hqNext.total,
            label: `${hqNext.done} dari ${hqNext.total} langkah talent selesai`,
          }}
          action={
            pendingQcCount > 0 && (
              <Button className={`min-h-11 ${focusAction}`} onClick={reviewQc}>
                Tinjau QC
              </Button>
            )
          }
        />
      )}

      {creatorNext && campaign && (
        <NextStepCard
          testId="creator-campaign-next-step"
          eyebrow="Langkah berikutnya"
          title={
            creatorNext.step
              ? `Langkah ${creatorNext.index + 1}: ${creatorNext.step.label} — ${creatorNext.step.detail}`
              : 'Semua langkah selesai'
          }
          detail={
            creatorNext.step
              ? `${campaign.title} · dikerjakan di tab Talent & QC.`
              : 'Tidak ada tugas tersisa untuk assignment ini.'
          }
          progress={{
            done: creatorNext.done,
            total: creatorNext.total,
            label: `${creatorNext.done} dari ${creatorNext.total} langkah selesai`,
          }}
          action={
            creatorNext.step && (
              <Button className={`min-h-11 ${focusAction}`} onClick={() => goToWork(creatorNext.assignment.id)}>
                {creatorNext.step.state === 'issue' ? 'Perbaiki sekarang' : 'Kerjakan sekarang'}
              </Button>
            )
          }
        />
      )}

      {(error || readError) && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error || readError}
        </p>
      )}

      {showRekap && isHq && rows.length > 0 && (() => {
        const rekapAoA = buildRekap2026AoA(rows);
        const rekapHeaders = rekapAoA[1] ?? [];
        const rekapRows = rekapAoA.slice(2);
        return (
          <section
            aria-label="Rekap All Campaign 2026"
            className="space-y-2 rounded-lg border border-border bg-card p-3 sm:p-4"
            data-testid="rekap-2026-panel"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">Rekap All Campaign 2026 ({rows.length} campaign)</h3>
                <p className="text-xs text-muted-foreground">
                  Ringkasan lintas campaign HQ: target vs final talent, deliverable tayang, plafon, realisasi fee, dan piutang produk.
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => setShowRekap(false)}>
                Tutup
              </Button>
            </div>
            <div className="space-y-2 sm:hidden">
              {rekapRows.map((line, rIdx) => {
                const isTotalRow = line[1] === 'TOTAL';
                return (
                  <div
                    key={`m-${line[1]}-${rIdx}`}
                    className={`rounded-md border border-border p-3 text-xs ${isTotalRow ? 'bg-muted/30 font-semibold' : 'bg-background'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">{line[1]}</span>
                      <span className="text-muted-foreground">{line[0]}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1.5 text-muted-foreground">
                      <div>Talent: <span className="text-foreground tabular-nums">{line[3]}/{line[4]}</span></div>
                      <div>Tayang: <span className="text-foreground tabular-nums">{line[5]}/{line[6]}</span></div>
                      <div>Plafon: <span className="text-foreground tabular-nums">{formatRekapRupiah(line[7])}</span></div>
                      <div>Realisasi: <span className="text-foreground tabular-nums">{formatRekapRupiah(line[8])}</span></div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="hidden sm:block w-full max-w-full overflow-x-auto rounded border border-border">
              <table className="min-w-[960px] w-full text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    {rekapHeaders.slice(0, 13).map(header => (
                      <th key={String(header)} className="p-1.5 text-left whitespace-nowrap">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rekapRows.map((line, rIdx) => {
                    const isTotalRow = line[1] === 'TOTAL';
                    return (
                      <tr
                        key={`${line[1]}-${rIdx}`}
                        className={`border-t border-border ${isTotalRow ? 'bg-muted/30 font-semibold' : ''}`}
                      >
                        <td className="p-1.5">{line[0]}</td>
                        <td className="p-1.5">{line[1]}</td>
                        <td className="p-1.5">{line[2]}</td>
                        <td className="p-1.5 tabular-nums">{line[3]}</td>
                        <td className="p-1.5 tabular-nums">{line[4]}</td>
                        <td className="p-1.5 tabular-nums">{line[5]}</td>
                        <td className="p-1.5 tabular-nums">{line[6]}</td>
                        <td className="p-1.5 tabular-nums whitespace-nowrap">{formatRekapRupiah(line[7])}</td>
                        <td className="p-1.5 tabular-nums whitespace-nowrap">{formatRekapRupiah(line[8])}</td>
                        <td className="p-1.5 tabular-nums whitespace-nowrap">{formatRekapRupiah(line[9])}</td>
                        <td className="p-1.5 tabular-nums whitespace-nowrap">{formatRekapRupiah(line[10])}</td>
                        <td className="p-1.5 tabular-nums whitespace-nowrap">{formatRekapRupiah(line[11])}</td>
                        <td className="p-1.5 tabular-nums">{line[12] ? `${line[12]} bln` : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })()}

      {creating && isHq && (
        <CampaignEditor
          ownerId={actor.id}
          onSave={row => {
            track(repository.create(actor, row));
            selectCampaign(row.id);
            setCreating(false);
          }}
        />
      )}

      {rows.length > 0 && (
        <div className="space-y-2">
          <div className="sm:hidden">
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              Pilih campaign aktif
              <select
                aria-label="Pilih campaign"
                className="h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm font-medium text-foreground"
                value={campaign?.id ?? ''}
                onChange={event => selectCampaign(event.target.value)}
              >
                {rows.map(row => (
                  <option key={row.id} value={row.id}>{row.title}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="hidden flex-wrap gap-2 sm:flex" role="list" aria-label="Daftar campaign">
            {rows.map(row => {
              const isActive = campaign?.id === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => selectCampaign(row.id)}
                  className={`max-w-full rounded-md border px-3.5 py-2 text-left text-sm font-medium leading-snug whitespace-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : 'border-border bg-card text-foreground hover:bg-muted'
                  }`}
                >
                  {row.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!campaign && (
        <p className="rounded-md border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
          Belum ada campaign atau assignment untuk akun ini.
        </p>
      )}

      {campaign && (() => {
        const campaignExt = campaign as MatrixCampaignExt;
        const hasRefs = Boolean(
          campaignExt.brandInstagram ||
            campaignExt.briefUrl ||
            campaignExt.driveFolderUrl ||
            campaignExt.assessmentUrl ||
            campaignExt.keepMonths,
        );
        return (
        <article
          key={campaign.id}
          className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-5 min-w-0"
          {...albumProps(campaign.brand, { inset: true })}
        >
          <header className="space-y-3 border-b border-border pb-4">
            <div className="space-y-2">
              {/* Baris 1: judul + badge identitas, aksi Export di kanan (tidak memakan kolom sendiri). */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold leading-snug break-words sm:text-lg">{campaign.title}</h2>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                    {campaign.brand}
                  </span>
                  {campaignExt.keepMonths ? (
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      Keep {campaignExt.keepMonths} bulan
                    </span>
                  ) : null}
                </div>
                {isHq && (
                  <div className="self-start sm:shrink-0">
                    <WorksheetExportMenu campaign={campaign} allCampaigns={rows} />
                  </div>
                )}
              </div>
              {/* Baris 2: deskripsi selebar kartu. */}
              <p className="text-sm text-muted-foreground break-words">{campaign.brief}</p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs" aria-label="Ringkasan singkat campaign">
                  {campaign.jobRules?.sowFee ? (
                    <span className="rounded-md border border-primary/30 bg-primary/5 px-2.5 py-0.5 font-medium text-primary">
                      Fee/Slot: Rp{campaign.jobRules.sowFee.toLocaleString('id-ID')}
                    </span>
                  ) : null}
                  <span className="rounded-md border border-border bg-background px-2.5 py-0.5 text-muted-foreground">
                    Talent: <strong className="text-foreground">{campaign.assignments.length}</strong>
                  </span>
                  <span className="rounded-md border border-border bg-background px-2.5 py-0.5 text-muted-foreground">
                    Produk: <strong className="text-foreground">{campaign.products.length}</strong>
                  </span>
                  {campaign.milestones[0]?.deadline && (
                    <span className="rounded-md border border-border bg-background px-2.5 py-0.5 text-muted-foreground">
                      Mulai: <strong className="text-foreground">{campaign.milestones[0].deadline}</strong>
                    </span>
                  )}
                </div>
                {hasRefs && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    {campaignExt.brandInstagram && (
                      <span className="rounded border border-border bg-background px-2 py-0.5 text-muted-foreground">
                        IG Brand: <strong className="text-foreground">{campaignExt.brandInstagram}</strong>
                      </span>
                    )}
                    {campaignExt.briefUrl && (
                      isHttpUrl(campaignExt.briefUrl) ? (
                        <a
                          href={campaignExt.briefUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded border border-border bg-background px-2 py-0.5 text-primary underline hover:bg-muted"
                        >
                          Brief
                        </a>
                      ) : (
                        <span className="rounded border border-border bg-background px-2 py-0.5 text-muted-foreground">
                          Brief: {campaignExt.briefUrl}
                        </span>
                      )
                    )}
                    {campaignExt.driveFolderUrl && (
                      isHttpUrl(campaignExt.driveFolderUrl) ? (
                        <a
                          href={campaignExt.driveFolderUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded border border-border bg-background px-2 py-0.5 text-primary underline hover:bg-muted"
                        >
                          Drive Rekap
                        </a>
                      ) : (
                        <span className="rounded border border-border bg-background px-2 py-0.5 text-muted-foreground">
                          Drive Rekap: {campaignExt.driveFolderUrl}
                        </span>
                      )
                    )}
                    {campaignExt.assessmentUrl && (
                      isHttpUrl(campaignExt.assessmentUrl) ? (
                        <a
                          href={campaignExt.assessmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded border border-border bg-background px-2 py-0.5 text-primary underline hover:bg-muted"
                        >
                          Assessment
                        </a>
                      ) : (
                        <span className="rounded border border-border bg-background px-2 py-0.5 text-muted-foreground">
                          Assessment: {campaignExt.assessmentUrl}
                        </span>
                      )
                    )}
                  </div>
                )}
            </div>

            <nav className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" aria-label="Bagian campaign" role="tablist">
              {tabs.map(tab => {
                const selectedTab = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedTab}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      selectedTab
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                        : 'border-border bg-background text-foreground hover:bg-muted'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </header>

          {activeTab === 'overview' && (
            <div className="space-y-5">
              <dl className="grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
                <div className="rounded-md border border-border/70 bg-background/60 p-3">
                  <dt className="font-semibold">Objective</dt>
                  <dd className="mt-1 text-muted-foreground break-words">{campaign.objective}</dd>
                </div>
                <div className="rounded-md border border-border/70 bg-background/60 p-3">
                  <dt className="font-semibold">Audience</dt>
                  <dd className="mt-1 text-muted-foreground break-words">{campaign.audience}</dd>
                </div>
                <div className="rounded-md border border-border/70 bg-background/60 p-3">
                  <dt className="font-semibold">Key messaging</dt>
                  <dd className="mt-1 text-muted-foreground break-words">{campaign.messaging}</dd>
                </div>
              </dl>

              <section className="space-y-2 rounded-md border border-border/70 bg-background/60 p-3">
                <h3 className="text-sm font-semibold">Milestone campaign</h3>
                <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  {campaign.milestones.map(item => (
                    <li key={item.id} className="flex items-center justify-between gap-2 rounded border border-border/60 bg-card px-3 py-2">
                      <span className="font-medium break-words">{item.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{item.deadline}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <StagePlanPanel
                campaign={campaign}
                actor={actor}
                onChange={update => act(() => repository.mutate(actor, campaign.id, update, campaign.revision ?? 0))}
              />

              {isHq && (
                <BudgetPanel
                  key={campaign.id}
                  campaign={campaign}
                  actor={actor}
                  onChange={update => act(() => repository.mutate(actor, campaign.id, update, campaign.revision ?? 0))}
                />
              )}
            </div>
          )}

          {activeTab === 'setup' && (
            <div className="space-y-4">
              <RegistrationDesk campaign={campaign} actor={actor} />

              {isHq && (
                <>
                  <RatingCriteriaEditor
                    campaign={campaign}
                    onChange={update => act(() => repository.mutate(actor, campaign.id, update, campaign.revision ?? 0))}
                  />

                  <CampaignSetup
                    products={campaign.products}
                    onChange={update => track(repository.mutate(actor, campaign.id, update, campaign.revision ?? 0))}
                  />

                  <section className="space-y-3 rounded-md border border-border bg-background/60 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-semibold">Batch & Talent Assignment</h3>
                        <p className="text-xs text-muted-foreground">
                          Batch aktif: {campaign.batches.map(batch => batch.name).join(', ')}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setAdding(value => !value)}>
                        {adding ? 'Tutup form assignment' : 'Tambah talent assignment'}
                      </Button>
                    </div>

                    <form
                      className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"
                      onSubmit={event => {
                        event.preventDefault();
                        act(() => {
                          if (!batchName.trim()) throw new Error('Isi nama batch.');
                          const result = repository.mutate(
                            actor,
                            campaign.id,
                            row => ({
                              ...row,
                              batches: [...row.batches, { id: `batch-${crypto.randomUUID()}`, name: batchName.trim() }],
                            }),
                            campaign.revision ?? 0,
                          );
                          setBatchName('');
                          return result;
                        });
                      }}
                    >
                      <label className="block min-w-0 space-y-1 text-sm">
                        <span className="font-medium">Nama batch baru</span>
                        <Input
                          className="w-full min-w-0"
                          aria-label="Nama batch baru"
                          placeholder="Contoh: Batch 2 — Januari 2027"
                          value={batchName}
                          onChange={event => setBatchName(event.target.value)}
                          required
                        />
                      </label>
                      <Button type="submit" variant="outline">Tambah batch</Button>
                    </form>

                    {adding && (
                      <AssignmentEditor
                        campaign={campaign}
                        onSave={assignment => {
                          track(
                            repository.mutate(
                              actor,
                              campaign.id,
                              row => ({ ...row, assignments: [...row.assignments, assignment] }),
                              campaign.revision ?? 0,
                            ),
                          );
                          setAdding(false);
                        }}
                      />
                    )}
                  </section>
                </>
              )}
            </div>
          )}

          {activeTab === 'planner' && (
            <ContentPlannerSheetPanel
              campaign={campaign}
              actor={actor}
              onChange={update => act(() => repository.mutate(actor, campaign.id, update, campaign.revision ?? 0))}
            />
          )}

          {activeTab === 'talent' && <span id="campaign-talent" className="block scroll-mt-24" aria-hidden="true" />}
          {activeTab === 'talent' && (
            <div className="space-y-4">
              {isHq && (
                <details className="rounded-md border border-border bg-background/60 p-3" open>
                  <summary className="cursor-pointer text-sm font-semibold">
                    Ringkasan progres per creator ({campaign.assignments.length})
                  </summary>
                  <div className="mt-3">
                    <WorkflowBoard campaign={campaign} />
                  </div>
                </details>
              )}

              <div className="flex flex-wrap items-end justify-between gap-3 rounded-md border border-border/70 bg-background/60 p-3">
                <div>
                  <h3 className="font-semibold">Talent assignments ({campaign.assignments.length})</h3>
                  <p className="text-xs text-muted-foreground">
                    {isHq
                      ? 'Filter berdasarkan kreator tertentu untuk fokus QC dan payout.'
                      : 'Pilih assignment yang ingin dikerjakan agar tampilan tetap ringkas.'}
                  </p>
                </div>
                {campaign.assignments.length > 0 && (
                  <label className="block w-full space-y-1 text-xs font-medium text-muted-foreground sm:w-64">
                    <span>{isHq ? 'Filter kreator' : 'Pilih assignment'}</span>
                    <select
                      aria-label={isHq ? 'Filter kreator' : 'Pilih assignment'}
                      className="h-11 w-full min-w-0 rounded-md border border-input bg-card px-2.5 font-normal text-foreground"
                      value={effectiveAssignmentFilter}
                      onChange={event => setSelectedAssignmentId(event.target.value)}
                    >
                      {isHq && <option value="all">Semua kreator ({campaign.assignments.length})</option>}
                      {isHq && <option value={PENDING_QC_FILTER}>Menunggu QC ({pendingQcCount})</option>}
                      {campaign.assignments.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.creatorName}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {visibleAssignments.length === 0 ? (
                <p className="rounded-md border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                  {effectiveAssignmentFilter === PENDING_QC_FILTER
                    ? 'Tidak ada assignment yang menunggu QC pada campaign ini.'
                    : 'Belum ada talent assignment pada campaign ini.'}
                </p>
              ) : (
                visibleAssignments.map((assignment, assignmentIndex) => {
                  const defaultExpanded = visibleAssignments.length === 1 || assignmentIndex === 0;
                  const props: AssignmentPanelProps = {
                    assignment,
                    products: campaign.products,
                    actor,
                    sowFee: campaign.jobRules?.sowFee,
                    stagePlan: campaign.stagePlan,
                    hideProductPicker: campaign.products.length > 0,
                    onChange: update => act(() => repository.updateAssignment(actor, campaign.id, assignment.id, update, campaign.revision ?? 0)),
                  };
                  const batchLabel = campaign.batches.find(batch => batch.id === assignment.batchId)?.name;
                  const assignmentExt = assignment as MatrixAssignmentExt;
                  const dataStatusBadge = assignmentExt.dataStatus ? DATA_STATUS_META[assignmentExt.dataStatus] : null;
                  const assignmentSection = (
                    <section
                      key={assignment.id}
                      aria-label={`Assignment ${assignment.creatorName}`}
                      className="space-y-4 rounded-md border border-border bg-background/40 p-3 sm:p-4 min-w-0"
                    >
                      <div className="space-y-2 border-b border-border/70 pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-semibold break-words">
                            {assignment.creatorName}{batchLabel ? ` · ${batchLabel}` : ''}
                          </h4>
                          {dataStatusBadge && (
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${dataStatusBadge.className}`}>
                              {dataStatusBadge.label}
                            </span>
                          )}
                          {assignmentExt.allDataDriveUrl && (
                            isHttpUrl(assignmentExt.allDataDriveUrl) ? (
                              <a
                                href={assignmentExt.allDataDriveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-11 items-center rounded border border-border bg-card px-3 text-xs font-medium text-primary underline hover:bg-muted"
                              >
                                All Data Drive
                              </a>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                Drive: {assignmentExt.allDataDriveUrl}
                              </span>
                            )
                          )}
                        </div>
                        <div className="space-y-1 text-xs text-muted-foreground sm:text-sm">
                          {assignment.socialProfiles.map((profile, index) => (
                            <p key={index} className="break-words">
                              {profile.platform} · {profile.handle} · Followers{' '}
                              {profile.followers === null ? 'Belum tersedia' : profile.followers.toLocaleString('id-ID')} · Snapshot {profile.capturedAt}
                            </p>
                          ))}
                        </div>
                        <ul className="list-inside list-disc space-y-0.5 text-xs sm:text-sm">
                          {assignment.deliverables.map(item => (
                            <li key={item.id} className="break-words">
                              {item.title} · {item.platform} · {item.postingRequired ? 'Posting Creator' : 'Asset brand'} · {item.deadline}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {isHq && <DeliverableEditor onChange={props.onChange} />}

                      <div id={`kerjakan-${assignment.id}`} className="scroll-mt-24">
                      <CreatorWorkflowPanel
                        assignment={assignment}
                        actor={actor}
                        onChange={props.onChange}
                        storylineRequired={campaign.jobRules?.storylineApprovalRequired}
                        products={campaign.products}
                        stagePlan={campaign.stagePlan}
                      />
                      </div>

                      {renderExecution && (
                        <details className="rounded-md border border-border/70 bg-card/60 p-3" open={defaultExpanded}>
                          <summary className="cursor-pointer text-sm font-semibold">
                            Eksekusi, Draft &amp; QC
                          </summary>
                          <div className="mt-3">{renderExecution(props)}</div>
                        </details>
                      )}
                      {renderFinance && (
                        <details className="rounded-md border border-border/70 bg-card/60 p-3" open={defaultExpanded}>
                          <summary className="cursor-pointer text-sm font-semibold">
                            Keuangan, Insight &amp; Penalti
                          </summary>
                          <div className="mt-3">{renderFinance(props)}</div>
                        </details>
                      )}

                      <details className="rounded-md border border-border/70 bg-card/60 p-3" open={defaultExpanded}>
                        <summary className="cursor-pointer text-sm font-semibold">
                          Penilaian &amp; Grade Performa
                        </summary>
                        <div className="mt-3">
                          <RatingPanel
                            assignment={assignment}
                            criteria={campaign.ratingCriteria ?? []}
                            actor={actor}
                            onChange={props.onChange}
                          />
                        </div>
                      </details>
                    </section>
                  );
                  if (!collapsePerCreator) return assignmentSection;
                  return (
                    <details
                      key={assignment.id}
                      open={assignmentIndex === 0}
                      className="space-y-3 rounded-md border border-border bg-background/60 p-3"
                    >
                      <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-2 font-semibold">
                        <span className="break-words">{assignment.creatorName}</span>
                        {needsQc(assignment) && <span className={badgeVariants({ variant: 'secondary' })}>Perlu QC</span>}
                      </summary>
                      <div className="mt-3">{assignmentSection}</div>
                    </details>
                  );
                })
              )}
            </div>
          )}
        </article>
        );
      })()}
    </section>
  );
}
