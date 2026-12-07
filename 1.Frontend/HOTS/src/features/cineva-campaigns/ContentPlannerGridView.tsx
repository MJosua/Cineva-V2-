import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  SheetGrid,
  type CellChange,
  type CellValue,
  type PasteReport,
  type RowKey,
  type SheetColumn,
} from '@hots/sheet-grid';
import '@hots/sheet-grid/sheet-grid.css';
import {
  CONTENT_FORMATS,
  CONTENT_GOALS,
  CONTENT_PILLARS,
  CONTENT_TYPES,
  type ContentPlannerRow,
  type EditorialMeta,
} from './contentPlannerSheet';
import type { Campaign } from './model';

type Change = (update: (row: Campaign) => Campaign) => void;

type EditableGridKey =
  | 'publishDate'
  | 'publishTime'
  | 'contentType'
  | 'format'
  | 'contentPillar'
  | 'goal'
  | 'hook'
  | 'caption'
  | 'designLink'
  | 'postLink';

const toOptions = (values: readonly string[]) => values.map(v => ({ value: v, label: v }));

const validateHttpUrl = (value: CellValue) => {
  if (typeof value !== 'string' || !value.trim()) return null;
  return /^https?:\/\//i.test(value.trim())
    ? null
    : { code: 'invalid_url', severity: 'warn' as const, message: 'Harus diawali http:// atau https://' };
};

const rowKeyOf = (row: ContentPlannerRow): string =>
  `${row.assignmentId ?? ''}:${row.deliverableId ?? row.title}`;

const asText = (value: CellValue): string => (value === null ? '' : String(value).trim());

/**
 * Grid edit inline bergaya Excel untuk Content Planner menggunakan @hots/sheet-grid.
 * Mendukung navigasi keyboard, copy/paste TSV, fill-down (Ctrl+D), dan undo/redo (Ctrl+Z/Y).
 */
export function ContentPlannerGridView({
  rows,
  onChange,
  onSaved,
}: {
  rows: ContentPlannerRow[];
  onChange: Change;
  onSaved?: (message: string) => void;
}) {
  const [pendingEdits, setPendingEdits] = useState<Record<string, Partial<Record<EditableGridKey, CellValue>>>>({});
  const [pasteNotice, setPasteNotice] = useState('');

  const columns = useMemo<Array<SheetColumn<ContentPlannerRow>>>(
    () => [
      { key: 'title', label: 'Judul Konten', type: 'text', width: 190, pinned: 'left', readOnly: true },
      { key: 'pic', label: 'PIC', type: 'text', width: 130, pinned: 'left', readOnly: true },
      { key: 'platform', label: 'Sosial Media', type: 'text', width: 110, readOnly: true },
      { key: 'publishDate', label: 'Tanggal Posting', type: 'date', width: 135 },
      { key: 'publishTime', label: 'Jam Posting', type: 'text', width: 105, maxLength: 10 },
      { key: 'contentType', label: 'Tipe Konten', type: 'select', width: 130, options: toOptions(CONTENT_TYPES) },
      { key: 'format', label: 'Format Konten', type: 'select', width: 145, options: toOptions(CONTENT_FORMATS) },
      { key: 'contentPillar', label: 'Content Pillar', type: 'select', width: 155, options: toOptions(CONTENT_PILLARS) },
      { key: 'goal', label: 'Goals', type: 'select', width: 130, options: toOptions(CONTENT_GOALS) },
      { key: 'hook', label: 'Hook', type: 'text', width: 220 },
      { key: 'caption', label: 'Caption', type: 'text', width: 260 },
      { key: 'designLink', label: 'Link Desain', type: 'text', width: 200, validate: validateHttpUrl },
      { key: 'postLink', label: 'Link Posting', type: 'text', width: 200, validate: validateHttpUrl },
    ],
    [],
  );

  const gridRows = useMemo(
    () =>
      rows.map(row => {
        const edits = pendingEdits[rowKeyOf(row)];
        if (!edits) return row;
        return {
          ...row,
          ...Object.fromEntries(
            Object.entries(edits).map(([k, v]) => [k, v === null ? '' : String(v)]),
          ),
        };
      }),
    [rows, pendingEdits],
  );

  const dirtyRowCount = Object.keys(pendingEdits).length;

  const handleGridChange = (changes: Array<CellChange<RowKey>>) => {
    setPendingEdits(prev => {
      const next = { ...prev };
      for (const change of changes) {
        const key = String(change.rowKey);
        const colKey = change.colKey as EditableGridKey;
        const rowEdits = { ...(next[key] ?? {}), [colKey]: change.next };
        next[key] = rowEdits;
      }
      return next;
    });
  };

  const handlePasteReport = (report: PasteReport) => {
    const parts = [`${report.applied} sel ditempel`];
    if (report.rejected.length) parts.push(`${report.rejected.length} ditolak`);
    if (report.clipped) parts.push(`${report.rowsNeeded} baris di luar batas grid`);
    setPasteNotice(parts.join(' · '));
  };

  const saveGridChanges = () => {
    if (!dirtyRowCount) return;
    const editedByKey = pendingEdits;
    let updatedCount = 0;

    onChange(prev => ({
      ...prev,
      assignments: prev.assignments.map(assignment => {
        let assignmentChanged = false;
        let nextExecution = assignment.execution;

        const nextDeliverables = assignment.deliverables.map(deliverable => {
          const key = `${assignment.id}:${deliverable.id}`;
          const edits = editedByKey[key];
          if (!edits) return deliverable;

          assignmentChanged = true;
          updatedCount += 1;

          const nextMeta: EditorialMeta = { ...(deliverable.editorialMeta ?? {}) };
          if (edits.publishTime !== undefined) nextMeta.publishTime = asText(edits.publishTime);
          if (edits.contentType !== undefined) nextMeta.contentType = asText(edits.contentType);
          if (edits.format !== undefined) nextMeta.format = asText(edits.format);
          if (edits.contentPillar !== undefined) nextMeta.contentPillar = asText(edits.contentPillar);
          if (edits.goal !== undefined) nextMeta.goal = asText(edits.goal);
          if (edits.hook !== undefined) nextMeta.hook = asText(edits.hook);
          if (edits.caption !== undefined) nextMeta.caption = asText(edits.caption);

          const nextDeadline =
            edits.publishDate !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(asText(edits.publishDate))
              ? asText(edits.publishDate)
              : deliverable.deadline;

          if (edits.designLink !== undefined || edits.postLink !== undefined || edits.publishDate !== undefined) {
            const currentExec = nextExecution ?? { deliverables: {} };
            const currentDelivery = currentExec.deliverables[deliverable.id] ?? {
              deliverableId: deliverable.id,
              status: 'not_submitted' as const,
              drafts: [],
            };
            let nextDrafts = currentDelivery.drafts;
            if (edits.designLink !== undefined) {
              const url = asText(edits.designLink);
              if (url) {
                nextDrafts = currentDelivery.drafts.length
                  ? currentDelivery.drafts.map((d, idx) =>
                      idx === currentDelivery.drafts.length - 1 ? { ...d, url } : d,
                    )
                  : [{ id: `draft-${Date.now()}`, url, submittedAt: new Date().toISOString().slice(0, 10) }];
              }
            }
            let nextPosting = currentDelivery.posting;
            if (edits.postLink !== undefined) {
              const url = asText(edits.postLink);
              nextPosting = url
                ? { url, postedAt: nextDeadline }
                : undefined;
            } else if (nextPosting && edits.publishDate !== undefined) {
              nextPosting = { ...nextPosting, postedAt: nextDeadline };
            }
            nextExecution = {
              ...currentExec,
              deliverables: {
                ...currentExec.deliverables,
                [deliverable.id]: {
                  ...currentDelivery,
                  drafts: nextDrafts,
                  posting: nextPosting,
                },
              },
            };
          }

          return {
            ...deliverable,
            deadline: nextDeadline,
            editorialMeta: nextMeta,
          };
        });

        if (!assignmentChanged) return assignment;
        return {
          ...assignment,
          deliverables: nextDeliverables,
          execution: nextExecution,
        };
      }),
    }));

    setPendingEdits({});
    setPasteNotice('');
    onSaved?.(`Perubahan grid diterapkan ke ${updatedCount} deliverable.`);
  };

  return (
    <div className="space-y-2.5 min-w-0" data-testid="content-planner-grid-view">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/30 px-3 py-2">
        <p className="text-xs text-muted-foreground">
          Mode Grid Excel: ketik langsung, Ctrl+C / Ctrl+V (TSV), Ctrl+D (isi ke bawah), Ctrl+Z / Ctrl+Y (undo/redo).
          {pasteNotice ? ` · ${pasteNotice}` : ''}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {dirtyRowCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setPendingEdits({});
                setPasteNotice('');
              }}
            >
              Reset Perubahan ({dirtyRowCount})
            </Button>
          )}
          <Button type="button" size="sm" onClick={saveGridChanges} disabled={!dirtyRowCount}>
            Simpan Perubahan Grid {dirtyRowCount > 0 ? `(${dirtyRowCount})` : ''}
          </Button>
        </div>
      </div>

      <div className="min-w-0">
        <SheetGrid
          rows={gridRows}
          columns={columns}
          getRowKey={rowKeyOf}
          profile="excel"
          ariaLabel="Grid Edit Content Planner"
          onChange={handleGridChange}
          onPasteReport={handlePasteReport}
          cellState={(row, colKey) => ({
            dirty: pendingEdits[rowKeyOf(row)]?.[colKey as EditableGridKey] !== undefined,
          })}
          emptyMessage="Belum ada deliverable pada campaign ini."
        />
      </div>
    </div>
  );
}
