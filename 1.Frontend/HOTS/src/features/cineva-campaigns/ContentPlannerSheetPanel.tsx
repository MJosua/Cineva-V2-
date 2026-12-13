import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Actor } from '../cineva-inquiries/domain';
import type { Campaign } from './model';
import {
  CONTENT_FORMATS,
  CONTENT_GOALS,
  CONTENT_PILLARS,
  CONTENT_TYPES,
  EDITOR_PROGRESS_HEADERS,
  fromContentPlannerRows,
  parseContentPlannerCsv,
  toContentPlannerCsv,
  toContentPlannerRows,
  toContentPlannerTsv,
  toEditorProgressRows,
  toEditorProgressTsv,
  type ContentPlannerRow,
  type EditorialMeta,
} from './contentPlannerSheet';
import { parseMatrixTemplateText } from './worksheetExport';
import { ContentPlannerGridView } from './ContentPlannerGridView';

type PlannerViewMode = 'kol' | 'editor';

type Change = (update: (row: Campaign) => Campaign) => void;

interface EditingTarget {
  assignmentId: string;
  deliverableId: string;
  title: string;
  creatorName: string;
  platform: string;
}

const formatNumber = (value: number | null) => (value === null ? '—' : value.toLocaleString('id-ID'));

const isHttpUrl = (value: string) => /^https?:\/\//i.test(value.trim());

function buildInsightsMap(campaign: Campaign): Record<string, Record<string, number | null>> {
  const map: Record<string, Record<string, number | null>> = {};
  for (const assignment of campaign.assignments) {
    for (const snapshot of assignment.finance?.insights ?? []) {
      map[`${assignment.id}:${snapshot.deliverableId}`] = snapshot.metrics as Record<string, number | null>;
    }
  }
  return map;
}

function mergeEditorialMeta(current: EditorialMeta | undefined, incoming: EditorialMeta): EditorialMeta {
  const next: EditorialMeta = { ...(current ?? {}) };
  if (incoming.publishTime) next.publishTime = incoming.publishTime;
  if (incoming.contentType) next.contentType = incoming.contentType;
  if (incoming.format) next.format = incoming.format;
  if (incoming.contentPillar) next.contentPillar = incoming.contentPillar;
  if (incoming.goal) next.goal = incoming.goal;
  if (incoming.hook) next.hook = incoming.hook;
  if (incoming.caption) next.caption = incoming.caption;
  if (incoming.referenceUrl) next.referenceUrl = incoming.referenceUrl;
  if (incoming.briefLink) next.briefLink = incoming.briefLink;
  if (incoming.reach !== undefined && incoming.reach !== null) next.reach = incoming.reach;
  if (incoming.batchName) next.batchName = incoming.batchName;
  if (incoming.copywritingScript) next.copywritingScript = incoming.copywritingScript;
  if (incoming.shotlist) next.shotlist = incoming.shotlist;
  if (incoming.editorNote) next.editorNote = incoming.editorNote;
  if (incoming.editorName) next.editorName = incoming.editorName;
  if (incoming.revisionDeadline) next.revisionDeadline = incoming.revisionDeadline;
  if (incoming.eLink) next.eLink = incoming.eLink;
  return next;
}

/**
 * Panel Content Planner (Rencana Konten) untuk campaign aktif, selaras dengan format Google Sheets.
 * Mendukung salin TSV, unduh CSV, impor CSV/TSV dengan pratinjau, serta editor metadata editorial.
 */
export function ContentPlannerSheetPanel({
  campaign,
  actor,
  onChange,
}: {
  campaign: Campaign;
  actor: Actor;
  onChange: Change;
}) {
  const canEdit = actor.product === 'hq';
  const [viewMode, setViewMode] = useState<PlannerViewMode>('kol');
  const [showGridMode, setShowGridMode] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [editing, setEditing] = useState<EditingTarget | null>(null);
  const [metaForm, setMetaForm] = useState<{
    publishTime: string;
    contentType: string;
    format: string;
    contentPillar: string;
    goal: string;
    referenceUrl: string;
    briefLink: string;
    hook: string;
    caption: string;
    reach: string;
    batchName: string;
    copywritingScript: string;
    shotlist: string;
    editorNote: string;
    editorName: string;
    revisionDeadline: string;
    eLink: string;
  }>({
    publishTime: '',
    contentType: '',
    format: '',
    contentPillar: '',
    goal: '',
    referenceUrl: '',
    briefLink: '',
    hook: '',
    caption: '',
    reach: '',
    batchName: '',
    copywritingScript: '',
    shotlist: '',
    editorNote: '',
    editorName: '',
    revisionDeadline: '',
    eLink: '',
  });

  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [showMatrixImport, setShowMatrixImport] = useState(false);
  const [matrixImportText, setMatrixImportText] = useState('');
  const [matrixFileName, setMatrixFileName] = useState('');
  const [importFileName, setImportFileName] = useState('');

  const insightsMap = useMemo(() => buildInsightsMap(campaign), [campaign]);
  const rows = useMemo(() => toContentPlannerRows(campaign, insightsMap), [campaign, insightsMap]);
  const editorRows = useMemo(() => toEditorProgressRows(campaign), [campaign]);
  const matrixPreview = useMemo(
    () => (matrixImportText.trim() ? parseMatrixTemplateText(matrixImportText) : null),
    [matrixImportText],
  );
  const deliverablePostingMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const assignment of campaign.assignments) {
      for (const deliverable of assignment.deliverables) {
        map[`${assignment.id}:${deliverable.id}`] = deliverable.postingRequired && deliverable.outputOwner !== 'brand';
      }
    }
    return map;
  }, [campaign.assignments]);

  const parsedImport = useMemo(() => {
    if (!importText.trim()) return [] as ContentPlannerRow[];
    return parseContentPlannerCsv(importText);
  }, [importText]);

  const importPreview = useMemo(() => {
    const items = fromContentPlannerRows(parsedImport);
    return items.map(item => {
      const matched = campaign.assignments.some(assignment =>
        assignment.deliverables.some(deliverable => {
          if (item.deliverableId && deliverable.id === item.deliverableId) return true;
          const sameTitle = deliverable.title.trim().toLowerCase() === item.title.trim().toLowerCase();
          const samePlatform =
            !item.platform || deliverable.platform.trim().toLowerCase() === item.platform.trim().toLowerCase();
          const samePic =
            !item.pic || assignment.creatorName.trim().toLowerCase() === item.pic.trim().toLowerCase();
          return sameTitle && samePlatform && samePic;
        }),
      );
      return { item, matched };
    });
  }, [parsedImport, campaign.assignments]);

  const copyTsv = async () => {
    setError('');
    setNotice('');
    try {
      const tsv = viewMode === 'editor' ? toEditorProgressTsv(campaign) : toContentPlannerTsv(rows);
      const count = viewMode === 'editor' ? editorRows.length : rows.length;
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(tsv);
        setNotice(
          `${count} baris (${viewMode === 'editor' ? 'Progress Konten Editor' : 'Content Planner'}) disalin dalam format TSV (siap tempel ke Google Sheets).`,
        );
      } else {
        throw new Error('Clipboard browser tidak tersedia di lingkungan ini.');
      }
    } catch (failure) {
      setError((failure as Error).message || 'Gagal menyalin TSV.');
    }
  };

  const downloadCsv = () => {
    setError('');
    setNotice('');
    try {
      const csv = '\uFEFF' + toContentPlannerCsv(rows);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `content-planner-${campaign.id}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setNotice(`CSV diunduh (${rows.length} baris).`);
    } catch (failure) {
      setError((failure as Error).message || 'Gagal mengunduh CSV.');
    }
  };

  const openEditor = (row: ContentPlannerRow) => {
    if (!row.assignmentId || !row.deliverableId) return;
    setError('');
    setNotice('');
    setEditing({
      assignmentId: row.assignmentId,
      deliverableId: row.deliverableId,
      title: row.title,
      creatorName: row.pic,
      platform: row.platform,
    });
    setMetaForm({
      publishTime: row.publishTime,
      contentType: row.contentType,
      format: row.format,
      contentPillar: row.contentPillar,
      goal: row.goal,
      referenceUrl: row.referenceUrl,
      briefLink: row.briefLink,
      hook: row.hook,
      caption: row.caption,
      reach: row.reach === null ? '' : String(row.reach),
      batchName: row.batchName ?? '',
      copywritingScript: row.copywritingScript ?? '',
      shotlist: row.shotlist ?? '',
      editorNote: row.editorNote ?? '',
      editorName: row.editorName ?? '',
      revisionDeadline: row.revisionDeadline ?? '',
      eLink: row.eLink ?? '',
    });
  };

  const saveEditor = () => {
    if (!editing) return;
    setError('');
    const reachTrimmed = metaForm.reach.trim().replace(/[.,\s]/g, '');
    let reachValue: number | null | undefined;
    if (reachTrimmed === '') {
      reachValue = undefined;
    } else if (/^\d{1,12}$/.test(reachTrimmed)) {
      reachValue = Number(reachTrimmed);
    } else {
      setError('Reach harus berupa bilangan bulat non-negatif.');
      return;
    }

    const nextMeta: EditorialMeta = {};
    if (metaForm.publishTime.trim()) nextMeta.publishTime = metaForm.publishTime.trim();
    if (metaForm.contentType.trim()) nextMeta.contentType = metaForm.contentType.trim();
    if (metaForm.format.trim()) nextMeta.format = metaForm.format.trim();
    if (metaForm.contentPillar.trim()) nextMeta.contentPillar = metaForm.contentPillar.trim();
    if (metaForm.goal.trim()) nextMeta.goal = metaForm.goal.trim();
    if (metaForm.referenceUrl.trim()) nextMeta.referenceUrl = metaForm.referenceUrl.trim();
    if (metaForm.briefLink.trim()) nextMeta.briefLink = metaForm.briefLink.trim();
    if (metaForm.hook.trim()) nextMeta.hook = metaForm.hook.trim();
    if (metaForm.caption.trim()) nextMeta.caption = metaForm.caption.trim();
    if (reachValue !== undefined) nextMeta.reach = reachValue;
    if (metaForm.batchName.trim()) nextMeta.batchName = metaForm.batchName.trim();
    if (metaForm.copywritingScript.trim()) nextMeta.copywritingScript = metaForm.copywritingScript.trim();
    if (metaForm.shotlist.trim()) nextMeta.shotlist = metaForm.shotlist.trim();
    if (metaForm.editorNote.trim()) nextMeta.editorNote = metaForm.editorNote.trim();
    if (metaForm.editorName.trim()) nextMeta.editorName = metaForm.editorName.trim();
    if (metaForm.revisionDeadline.trim()) nextMeta.revisionDeadline = metaForm.revisionDeadline.trim();
    if (metaForm.eLink.trim()) nextMeta.eLink = metaForm.eLink.trim();

    onChange(prev => ({
      ...prev,
      assignments: prev.assignments.map(assignment =>
        assignment.id !== editing.assignmentId
          ? assignment
          : {
              ...assignment,
              deliverables: assignment.deliverables.map(deliverable =>
                deliverable.id !== editing.deliverableId
                  ? deliverable
                  : { ...deliverable, editorialMeta: nextMeta },
              ),
            },
      ),
    }));

    setNotice(`Metadata editorial "${editing.title}" diperbarui.`);
    setEditing(null);
  };

  const applyImport = () => {
    setError('');
    setNotice('');
    if (!importPreview.length) {
      setError('Tidak ada baris valid untuk diterapkan.');
      return;
    }

    const matchedItems = importPreview.filter(entry => entry.matched).map(entry => entry.item);
    if (!matchedItems.length) {
      setError('Tidak ada baris impor yang cocok dengan deliverable pada campaign ini.');
      return;
    }

    onChange(prev => ({
      ...prev,
      assignments: prev.assignments.map(assignment => ({
        ...assignment,
        deliverables: assignment.deliverables.map(deliverable => {
          const match = matchedItems.find(item => {
            if (item.deliverableId && deliverable.id === item.deliverableId) return true;
            const sameTitle = deliverable.title.trim().toLowerCase() === item.title.trim().toLowerCase();
            const samePlatform =
              !item.platform || deliverable.platform.trim().toLowerCase() === item.platform.trim().toLowerCase();
            const samePic =
              !item.pic || assignment.creatorName.trim().toLowerCase() === item.pic.trim().toLowerCase();
            return sameTitle && samePlatform && samePic;
          });
          if (!match) return deliverable;
          return {
            ...deliverable,
            editorialMeta: mergeEditorialMeta(deliverable.editorialMeta, match.editorialMeta),
          };
        }),
      })),
    }));

    setNotice(`Impor diterapkan ke ${matchedItems.length} deliverable.`);
    setImportText('');
    setShowImport(false);
  };

  return (
    <section
      className="space-y-3 rounded-md border border-border p-4"
      aria-label="Content Planner"
      data-testid="content-planner-sheet"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold">Content Planner ({rows.length})</h3>
          <p className="text-xs text-muted-foreground">
            Tampilan Rencana Konten selaras Google Sheets: metadata editorial, status QC, dan metrik insight.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={copyTsv} disabled={!rows.length}>
            Copy TSV (Google Sheets)
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={downloadCsv} disabled={!rows.length}>
            Download CSV
          </Button>
          {canEdit && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowImport(value => !value);
                  setShowMatrixImport(false);
                }}
              >
                {showImport ? 'Tutup Import' : 'Import CSV/TSV'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowMatrixImport(value => !value);
                  setShowImport(false);
                }}
              >
                {showMatrixImport ? 'Tutup Matrix 2026' : 'Import Matrix 2026'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowGridMode(value => !value)}
              >
                {showGridMode ? 'Tutup Grid Excel' : 'Edit Grid (Excel)'}
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Mode tampilan Content Planner">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'kol'}
          onClick={() => setViewMode('kol')}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
            viewMode === 'kol'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-background text-foreground hover:bg-muted'
          }`}
        >
          Mode KOL Campaign
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'editor'}
          onClick={() => setViewMode('editor')}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
            viewMode === 'editor'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-background text-foreground hover:bg-muted'
          }`}
        >
          Mode Produksi Editor
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-primary">
          {notice}
        </p>
      )}

      {showMatrixImport && canEdit && (
        <div className="space-y-3 rounded-md border border-border bg-muted/30 p-3" aria-label="Import Matrix 2026">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-medium">Import Matrix 2026 (Template 3-Blok)</h4>
              <p className="text-xs text-muted-foreground">
                Tempel baris dari TEMPLATE MATRIX (IC 100 LIQUID / DJIWA ICE LIQUID) untuk pratinjau campaign, KOL, dan ER.
              </p>
            </div>
            <div className="space-y-1 text-xs">
              <span className="block">Unggah (.tsv / .csv)</span>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-input px-4 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-primary">
                  Pilih berkas
                  <input
                    aria-label="Unggah berkas Matrix 2026"
                    type="file"
                    accept=".tsv,.csv,.txt"
                    className="sr-only"
                    onChange={event => {
                      const file = event.target.files?.[0];
                      setMatrixFileName(file?.name ?? '');
                      if (file) file.text().then(setMatrixImportText).catch(() => setError('Gagal membaca berkas Matrix 2026.'));
                    }}
                  />
                </label>
                <span className="min-w-0 break-all text-muted-foreground">{matrixFileName || 'Belum ada berkas'}</span>
              </div>
            </div>
          </div>
          <label className="block space-y-1 text-xs">
            Tempel data 3-blok Matrix (TSV/CSV)
            <Textarea
              aria-label="Teks Matrix 2026"
              rows={4}
              className="w-full min-w-0"
              value={matrixImportText}
              onChange={event => setMatrixImportText(event.target.value)}
              placeholder="Tempel salinan dari tab Matrix Campaign (Detail & Budget, Tabel KOL, Penilaian ER)..."
            />
          </label>
          <Button type="button" variant="outline" size="sm" onClick={() => { setMatrixImportText(''); setShowMatrixImport(false); }}>
            Tutup
          </Button>
          {matrixPreview && (
            <div className="space-y-2 rounded-md border border-border bg-background p-3 text-xs">
              <div className="flex flex-wrap gap-2">
                <span className="rounded bg-primary/15 px-2 py-0.5 font-medium text-primary">Baris terbaca: {matrixPreview.totalLines}</span>
                <span className="rounded bg-muted px-2 py-0.5 font-medium">KOL: {matrixPreview.kols.length}</span>
                <span className="rounded bg-muted px-2 py-0.5 font-medium">Penilaian ER: {matrixPreview.erRows.length}</span>
              </div>
              {(matrixPreview.campaignMeta.title || matrixPreview.campaignMeta.brand || matrixPreview.campaignMeta.dealBudget !== undefined) && (
                <p className="text-muted-foreground">
                  <strong className="text-foreground">{matrixPreview.campaignMeta.title || '—'}</strong> · {matrixPreview.campaignMeta.brand || '—'}
                  {matrixPreview.campaignMeta.brandInstagram ? ` (${matrixPreview.campaignMeta.brandInstagram})` : ''}
                  {matrixPreview.campaignMeta.keepMonths ? ` · Keep ${matrixPreview.campaignMeta.keepMonths} bln` : ''}
                  {matrixPreview.campaignMeta.dealBudget !== undefined ? ` · Deal Rp${matrixPreview.campaignMeta.dealBudget.toLocaleString('id-ID')}` : ''}
                  {matrixPreview.campaignMeta.finalBudget !== undefined ? ` / Final Rp${matrixPreview.campaignMeta.finalBudget.toLocaleString('id-ID')}` : ''}
                </p>
              )}
              {matrixPreview.kols.length > 0 && (
                <div className="overflow-x-auto rounded border border-border">
                  <table className="min-w-[480px] w-full text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="p-1.5 text-left">Nama KOL</th>
                        <th className="p-1.5 text-left">Platform / Akun</th>
                        <th className="p-1.5 text-right">Followers</th>
                        <th className="p-1.5 text-right">Fee</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matrixPreview.kols.slice(0, 10).map((kol, idx) => (
                        <tr key={`${kol.name}-${idx}`} className="border-t border-border">
                          <td className="p-1.5 font-medium">{kol.name}</td>
                          <td className="p-1.5">{[kol.platform, kol.handle].filter(Boolean).join(' · ') || '—'}</td>
                          <td className="p-1.5 text-right tabular-nums">{formatNumber(kol.followers)}</td>
                          <td className="p-1.5 text-right tabular-nums">{kol.fee === null ? '—' : `Rp${kol.fee.toLocaleString('id-ID')}`}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {showImport && canEdit && (
        <div className="space-y-3 rounded-md border border-border bg-muted/30 p-3" aria-label="Import Content Planner">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-medium">Import CSV / TSV dari Google Sheets</h4>
            <div className="space-y-1 text-xs">
              <span className="block">Unggah berkas (.csv / .tsv)</span>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-input px-4 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-primary">
                  Pilih berkas
                  <input
                    aria-label="Unggah berkas CSV atau TSV"
                    type="file"
                    accept=".csv,.tsv,.txt"
                    className="sr-only"
                    onChange={event => {
                      const file = event.target.files?.[0];
                      setImportFileName(file?.name ?? '');
                      if (!file) return;
                      file.text().then(text => setImportText(text)).catch(() => setError('Gagal membaca berkas impor.'));
                    }}
                  />
                </label>
                <span className="min-w-0 break-all text-muted-foreground">{importFileName || 'Belum ada berkas'}</span>
              </div>
            </div>
          </div>
          <label className="block space-y-1 text-xs">
            Tempel isi CSV atau TSV (baris pertama harus header kolom Content Planner)
            <Textarea
              aria-label="Teks CSV atau TSV"
              rows={4}
              className="w-full min-w-0"
              value={importText}
              onChange={event => setImportText(event.target.value)}
              placeholder="Tanggal Posting&#9;Jam Posting&#9;Akun&#9;Sosial Media&#9;Tipe Konten&#9;..."
            />
          </label>
          <p className="text-xs text-muted-foreground">
            Langkah: salin tabel dari Google Sheets (atau unggah berkas .csv/.tsv), periksa pratinjau kecocokan di bawah, lalu klik <strong>Pratinjau / Terapkan Import</strong>.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={applyImport}
              disabled={!importText.trim()}
            >
              Pratinjau / Terapkan Import
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setImportText('');
                setShowImport(false);
                setError('');
              }}
            >
              Batal
            </Button>
            {importText.trim() && importPreview.length === 0 && (
              <span className="text-xs text-destructive">Header atau baris data belum dikenali. Pastikan baris pertama memuat nama kolom Content Planner.</span>
            )}
          </div>
          {importPreview.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                Pratinjau: {importPreview.length} baris terbaca ·{' '}
                {importPreview.filter(entry => entry.matched).length} cocok dengan deliverable aktif.
              </p>
              <div className="w-full max-w-full overflow-x-auto rounded border border-border bg-background">
                <table className="min-w-[640px] w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="p-1.5 text-left">Kecocokan</th>
                      <th className="min-w-[220px] p-1.5 text-left">Judul Konten</th>
                      <th className="p-1.5 text-left">Sosial Media</th>
                      <th className="p-1.5 text-left">PIC</th>
                      <th className="p-1.5 text-left">Tipe</th>
                      <th className="p-1.5 text-left">Format</th>
                      <th className="p-1.5 text-left">Pillar</th>
                      <th className="p-1.5 text-left">Goals</th>
                    </tr>
                  </thead>
                  <tbody>
                    {importPreview.map(({ item, matched }, idx) => (
                      <tr key={`${item.title}-${idx}`} className="border-t border-border">
                        <td className="p-1.5">
                          <span
                            className={`rounded px-1.5 py-0.5 ${
                              matched ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {matched ? 'Cocok' : 'Tidak cocok'}
                          </span>
                        </td>
                        <td className="min-w-[220px] p-1.5 font-medium">{item.title || '—'}</td>
                        <td className="p-1.5">{item.platform || '—'}</td>
                        <td className="p-1.5">{item.pic || '—'}</td>
                        <td className="p-1.5">{item.editorialMeta.contentType || '—'}</td>
                        <td className="p-1.5">{item.editorialMeta.format || '—'}</td>
                        <td className="p-1.5">{item.editorialMeta.contentPillar || '—'}</td>
                        <td className="p-1.5">{item.editorialMeta.goal || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {editing && canEdit && (
        <form
          className="space-y-3 rounded-md border border-border bg-muted/20 p-3"
          aria-label={`Editor metadata ${editing.title}`}
          onSubmit={event => {
            event.preventDefault();
            saveEditor();
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold">
              Edit Metadata Editorial: {editing.title} ({editing.creatorName} · {editing.platform})
            </h4>
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
              Tutup
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs">
              Tipe Konten
              <select
                aria-label="Tipe Konten"
                className="mt-1 block h-11 w-full rounded-md border border-input bg-background px-2 text-sm"
                value={metaForm.contentType}
                onChange={event => setMetaForm(prev => ({ ...prev, contentType: event.target.value }))}
              >
                <option value="">Pilih tipe...</option>
                {CONTENT_TYPES.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              Format Konten
              <select
                aria-label="Format Konten"
                className="mt-1 block h-11 w-full rounded-md border border-input bg-background px-2 text-sm"
                value={metaForm.format}
                onChange={event => setMetaForm(prev => ({ ...prev, format: event.target.value }))}
              >
                <option value="">Pilih format...</option>
                {CONTENT_FORMATS.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              Content Pillar
              <select
                aria-label="Content Pillar"
                className="mt-1 block h-11 w-full rounded-md border border-input bg-background px-2 text-sm"
                value={metaForm.contentPillar}
                onChange={event => setMetaForm(prev => ({ ...prev, contentPillar: event.target.value }))}
              >
                <option value="">Pilih pillar...</option>
                {CONTENT_PILLARS.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              Goals
              <select
                aria-label="Goals"
                className="mt-1 block h-11 w-full rounded-md border border-input bg-background px-2 text-sm"
                value={metaForm.goal}
                onChange={event => setMetaForm(prev => ({ ...prev, goal: event.target.value }))}
              >
                <option value="">Pilih goal...</option>
                {CONTENT_GOALS.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              Jam Posting
              <Input
                aria-label="Jam Posting"
                placeholder="19:00"
                className="mt-1 h-11"
                value={metaForm.publishTime}
                onChange={event => setMetaForm(prev => ({ ...prev, publishTime: event.target.value }))}
              />
            </label>
            <label className="text-xs">
              Reach
              <Input
                aria-label="Reach"
                inputMode="numeric"
                placeholder="0"
                className="mt-1 h-11"
                value={metaForm.reach}
                onChange={event => setMetaForm(prev => ({ ...prev, reach: event.target.value }))}
              />
            </label>
            <label className="text-xs sm:col-span-2 lg:col-span-1">
              Referensi (URL)
              <Input
                aria-label="Referensi URL"
                placeholder="https://..."
                className="mt-1 h-11"
                value={metaForm.referenceUrl}
                onChange={event => setMetaForm(prev => ({ ...prev, referenceUrl: event.target.value }))}
              />
            </label>
            <label className="text-xs sm:col-span-2">
              Brief Content (Link / Ringkasan)
              <Input
                aria-label="Brief Content"
                placeholder="https://... atau catatan singkat"
                className="mt-1 h-11"
                value={metaForm.briefLink}
                onChange={event => setMetaForm(prev => ({ ...prev, briefLink: event.target.value }))}
              />
            </label>
            <label className="text-xs sm:col-span-2 lg:col-span-3">
              Hook
              <Textarea
                aria-label="Hook"
                rows={2}
                className="mt-1"
                value={metaForm.hook}
                onChange={event => setMetaForm(prev => ({ ...prev, hook: event.target.value }))}
              />
            </label>
            <label className="text-xs sm:col-span-2 lg:col-span-3">
              Caption
              <Textarea aria-label="Caption" rows={2} className="mt-1" value={metaForm.caption} onChange={e => setMetaForm(p => ({ ...p, caption: e.target.value }))} />
            </label>
            <label className="text-xs">
              Batch (Editor)
              <Input aria-label="Batch Editor" placeholder="Batch 1" className="mt-1 h-11" value={metaForm.batchName} onChange={e => setMetaForm(p => ({ ...p, batchName: e.target.value }))} />
            </label>
            <label className="text-xs">
              Editor
              <Input aria-label="Nama Editor" placeholder="Nama video editor" className="mt-1 h-11" value={metaForm.editorName} onChange={e => setMetaForm(p => ({ ...p, editorName: e.target.value }))} />
            </label>
            <label className="text-xs">
              DL Revision
              <Input aria-label="DL Revision" placeholder="YYYY-MM-DD" className="mt-1 h-11" value={metaForm.revisionDeadline} onChange={e => setMetaForm(p => ({ ...p, revisionDeadline: e.target.value }))} />
            </label>
            <label className="text-xs sm:col-span-2">
              E-Link (Hasil Edit / Drive)
              <Input aria-label="E-Link" placeholder="https://drive.google.com/..." className="mt-1 h-11" value={metaForm.eLink} onChange={e => setMetaForm(p => ({ ...p, eLink: e.target.value }))} />
            </label>
            <label className="text-xs sm:col-span-2 lg:col-span-3">
              Copywriting / Script
              <Textarea aria-label="Copywriting Script" rows={2} className="mt-1" value={metaForm.copywritingScript} onChange={e => setMetaForm(p => ({ ...p, copywritingScript: e.target.value }))} />
            </label>
            <label className="text-xs sm:col-span-2 lg:col-span-3">
              Shotlist
              <Textarea aria-label="Shotlist" rows={2} className="mt-1" value={metaForm.shotlist} onChange={e => setMetaForm(p => ({ ...p, shotlist: e.target.value }))} />
            </label>
            <label className="text-xs sm:col-span-2 lg:col-span-3">
              Note for Editor
              <Textarea aria-label="Note for Editor" rows={2} className="mt-1" value={metaForm.editorNote} onChange={e => setMetaForm(p => ({ ...p, editorNote: e.target.value }))} />
            </label>
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm">
              Simpan metadata
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
              Batal
            </Button>
          </div>
        </form>
      )}

      {!rows.length ? (
        <p className="text-sm text-muted-foreground">
          Belum ada deliverable pada campaign ini. Tambahkan talent assignment dan deliverable untuk mengisi Content Planner.
        </p>
      ) : showGridMode && canEdit ? (
        <ContentPlannerGridView rows={rows} onChange={onChange} onSaved={msg => { setNotice(msg); setShowGridMode(false); }} />
      ) : viewMode === 'editor' ? (
        <div className="w-full max-w-full overflow-x-auto rounded-md border border-border" data-testid="editor-progress-table">
          <table className="min-w-[1100px] w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {EDITOR_PROGRESS_HEADERS.map(header => (
                  <th key={header} className="p-1.5 text-left">
                    {header}
                  </th>
                ))}
                {canEdit && <th className="p-1.5 text-left">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {editorRows.map((eRow, idx) => {
                const matchingRow = rows[idx];
                return (
                  <tr key={`${eRow.assignmentId}-${eRow.deliverableId}`} className="border-t border-border">
                    <td className="p-1.5 whitespace-nowrap">{eRow.batchName || '—'}</td>
                    <td className="p-1.5 whitespace-nowrap">{eRow.format || '—'}</td>
                    <td className="p-1.5 font-medium">{eRow.hookCover || '—'}</td>
                    <td className="p-1.5 max-w-[220px] whitespace-pre-wrap break-words">{eRow.copywritingScript || '—'}</td>
                    <td className="p-1.5 max-w-[200px] whitespace-pre-wrap break-words">{eRow.shotlist || '—'}</td>
                    <td className="p-1.5 max-w-[200px] whitespace-pre-wrap break-words">{eRow.editorNote || '—'}</td>
                    <td className="p-1.5 whitespace-nowrap">{eRow.editorName || '—'}</td>
                    <td className="p-1.5 whitespace-nowrap">{eRow.revisionDeadline || '—'}</td>
                    <td className="p-1.5 whitespace-nowrap">
                      <span className="rounded bg-primary/15 px-1.5 py-0.5 text-primary">{eRow.status}</span>
                    </td>
                    <td className="p-1.5">
                      {eRow.eLink ? (
                        isHttpUrl(eRow.eLink) ? (
                          <a className="underline text-primary" href={eRow.eLink} target="_blank" rel="noreferrer">
                            E-Link
                          </a>
                        ) : (
                          eRow.eLink
                        )
                      ) : (
                        '—'
                      )}
                    </td>
                    {canEdit && (
                      <td className="p-1.5">
                        {matchingRow && (
                          <Button type="button" variant="outline" size="sm" onClick={() => openEditor(matchingRow)}>
                            Edit
                          </Button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto rounded-md border border-border">
          <table className="min-w-[1200px] w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="p-1.5 text-left">Tanggal Posting / Target</th>
                <th className="p-1.5 text-left">Akun</th>
                <th className="p-1.5 text-left">Sosial Media</th>
                <th className="p-1.5 text-left">Tipe Konten</th>
                <th className="p-1.5 text-left">Format Konten</th>
                <th className="min-w-[220px] p-1.5 text-left">Judul Konten</th>
                <th className="p-1.5 text-left">PIC</th>
                <th className="p-1.5 text-left">Referensi</th>
                <th className="p-1.5 text-left">Content Pillar</th>
                <th className="p-1.5 text-left">Goals</th>
                <th className="p-1.5 text-left">Brief Content</th>
                <th className="p-1.5 text-left">Status</th>
                <th className="p-1.5 text-right">Views</th>
                <th className="p-1.5 text-right">Likes</th>
                <th className="p-1.5 text-right">Comments</th>
                <th className="p-1.5 text-right">Shares</th>
                <th className="p-1.5 text-right">Saves</th>
                <th className="p-1.5 text-right">Reposts</th>
                <th className="p-1.5 text-right">Reach</th>
                {canEdit && <th className="p-1.5 text-left">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => {
                const key = `${row.assignmentId ?? ''}:${row.deliverableId ?? ''}`;
                const requiresPosting = deliverablePostingMap[key] ?? true;
                return (
                <tr key={`${row.assignmentId ?? row.pic}-${row.deliverableId ?? row.title}`} className="border-t border-border">
                  <td className="p-1.5 whitespace-nowrap">
                    <div>
                      {row.publishDate || '—'}
                      {row.publishTime ? ` ${row.publishTime}` : ''}
                    </div>
                    {!requiresPosting && (
                      <span className="mt-0.5 inline-block rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                        Asset brand (tanpa posting)
                      </span>
                    )}
                  </td>
                  <td className="p-1.5">{row.account || '—'}</td>
                  <td className="p-1.5">{row.platform || '—'}</td>
                  <td className="p-1.5">{row.contentType || '—'}</td>
                  <td className="p-1.5">{row.format || '—'}</td>
                  <td className="p-1.5 font-medium">{row.title}</td>
                  <td className="p-1.5">{row.pic}</td>
                  <td className="p-1.5">
                    {row.referenceUrl ? (
                      isHttpUrl(row.referenceUrl) ? (
                        <a className="underline text-primary" href={row.referenceUrl} target="_blank" rel="noreferrer">
                          Link
                        </a>
                      ) : (
                        row.referenceUrl
                      )
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="p-1.5">{row.contentPillar || '—'}</td>
                  <td className="p-1.5">{row.goal || '—'}</td>
                  <td className="p-1.5">
                    {row.briefLink ? (
                      isHttpUrl(row.briefLink) ? (
                        <a className="underline text-primary" href={row.briefLink} target="_blank" rel="noreferrer">
                          Brief
                        </a>
                      ) : (
                        row.briefLink
                      )
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="p-1.5 whitespace-nowrap">
                    <span className="rounded bg-primary/15 px-1.5 py-0.5 text-primary">{row.status}</span>
                  </td>
                  <td className="p-1.5 text-right tabular-nums">{formatNumber(row.views)}</td>
                  <td className="p-1.5 text-right tabular-nums">{formatNumber(row.likes)}</td>
                  <td className="p-1.5 text-right tabular-nums">{formatNumber(row.comments)}</td>
                  <td className="p-1.5 text-right tabular-nums">{formatNumber(row.shares)}</td>
                  <td className="p-1.5 text-right tabular-nums">{formatNumber(row.saves)}</td>
                  <td className="p-1.5 text-right tabular-nums">{formatNumber(row.reposts)}</td>
                  <td className="p-1.5 text-right tabular-nums">{formatNumber(row.reach)}</td>
                  {canEdit && (
                    <td className="p-1.5">
                      <Button type="button" variant="outline" size="sm" onClick={() => openEditor(row)}>
                        Edit
                      </Button>
                    </td>
                  )}
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
