/**
 * @purpose Candidate SheetGrid: controlled input grid over typed cells (null is never 0) with keyboard navigation, per-cell and per-row status, and opt-in Excel features (range, TSV copy/paste, fill down, undo) that proposes CellChange[] to its owner through onChange and writes no data itself.
 */
import * as React from 'react';
import {
  createHistory, formatDisplay, formatDraft, inRange, moveCursor, nextTab, normalizeCell, normalizeRange, normalizeValue,
  detectHeaderRow, parseDraft, parseTsv, planClear, planFill, planFillTo, planPaste, rangeToTsv, recordHistory, redoHistory, undoHistory,
  type CellChange, type CellEdit, type CellMarker, type CellValue, type ColumnSpec, type GridView,
  type History, type LocaleMode, type Pos, type PasteResult, type RowKey,
} from './model';

export type SheetProfile = 'basic' | 'excel';
export type ChangeSource = 'edit' | 'paste' | 'fill' | 'clear' | 'undo' | 'redo';

export type SheetFeatures = {
  /** default true: editing typed cells, keyboard navigation, Delete clears. Not an Excel feature. */
  edit?: boolean;
  /** Shift+arrow and Shift+click ranges. default: off in basic, on in excel. */
  selectRange?: boolean;
  /** Ctrl+C / Ctrl+V as TSV. false = no copy or paste listener is attached. default: off in basic, on in excel. */
  /** columnKeys: the grid column key of each column of the pasted block (phase 2 column mapping). Unknown keys are skipped. */
  clipboard?: false | { parser?: (text: string) => string[][]; numberLocale?: LocaleMode; maxPasteRows?: number; columnKeys?: string[]; headerRow?: 'auto' | 'none' };
  /** Ctrl+D. default: off in basic, on in excel. */
  fillDown?: boolean;
  /** Ctrl+Z / Ctrl+Y. default: off in basic, on in excel. */
  undo?: false | { limit?: number };
  /** Phase 2, default off: a fill handle at the bottom-right of the selection. Drag to copy the first row of the selection down; Ctrl+D is the keyboard way. */
  fillHandle?: boolean;
};

export type SheetColumn<T> = ColumnSpec & {
  width?: number | string;
  pinned?: 'left';
  readOnly?: boolean | ((row: T) => boolean);
  validate?: (value: CellValue, row: T) => CellMarker | CellMarker[] | null;
};

export type PasteReport = {
  applied: number;
  rejected: Array<{ rowIndex: number; colKey: string; reason: string }>;
  clipped: boolean;
  rowsNeeded: number;
};

export type SheetGridProps<T> = {
  rows: T[];
  columns: Array<SheetColumn<T>>;
  getRowKey: (row: T) => RowKey;
  /** default: row[colKey] */
  getValue?: (row: T, colKey: string) => CellValue;
  /** One call per user action. A paste of 200 cells is one call and one undo step. */
  onChange: (changes: Array<CellChange<RowKey>>, meta: { source: ChangeSource }) => void;
  /** Row-level status, shown as text in the marker column. */
  rowMarkers?: (row: T) => CellMarker[];
  cellState?: (row: T, colKey: string) => { dirty?: boolean; locked?: boolean };
  /** Called when a paste needs rows beyond the last one. The rows are not filled automatically; paste again after appending. */
  onAppendRows?: (count: number) => void;
  onPasteReport?: (report: PasteReport) => void;
  /** Column width changed by the grip (pointer or Arrow keys). The grid keeps its own width until the owner sets one. */
  onColumnWidthChange?: (colKey: string, width: number) => void;
  /** Row actions (phase 1 leftover). The grid only proposes: the owner adds or removes the rows. */
  onAddRow?: () => void;
  /** Called after a second click on the row's remove button (the first click asks for confirmation). Not undoable in the grid. */
  onRemoveRows?: (rowKeys: RowKey[]) => void;
  /** Number locale for typing and for copy. Paste uses features.clipboard.numberLocale when set. Default id-ID. */
  numberLocale?: LocaleMode;
  profile?: SheetProfile;
  features?: SheetFeatures;
  loading?: boolean;
  /** S12: skeleton rows, default 10 (the page limit), shown only when there are no rows yet. */
  loadingSkeletonRows?: number;
  /** S12: a finished load with no rows shows this static state, never the skeleton. */
  emptyMessage?: React.ReactNode;
  ariaLabel: string;
};

const DEFAULT_SKELETON_ROWS = 10;
const DEFAULT_PASTE_ROWS = 500;

type ResolvedFeatures = {
  edit: boolean;
  selectRange: boolean;
  clipboard: { parser: (text: string) => string[][]; numberLocale: LocaleMode | undefined; maxPasteRows: number; columnKeys: string[] | undefined; headerRow: 'auto' | 'none' } | null;
  fillDown: boolean;
  fillHandle: boolean;
  undo: { limit: number } | null;
};

/** basic = editing only; excel = the paste/range/fill/undo features turn on unless a feature is set explicitly. */
export function resolveFeatures(profile: SheetProfile, features: SheetFeatures = {}): ResolvedFeatures {
  const excel = profile === 'excel';
  const clipRaw = features.clipboard !== undefined ? features.clipboard : excel ? {} : false;
  const undoRaw = features.undo !== undefined ? features.undo : excel ? {} : false;
  const clip = clipRaw === false ? null : clipRaw;
  return {
    edit: features.edit ?? true,
    selectRange: features.selectRange ?? excel,
    clipboard: clip
      ? { parser: clip.parser ?? parseTsv, numberLocale: clip.numberLocale, maxPasteRows: clip.maxPasteRows ?? DEFAULT_PASTE_ROWS, columnKeys: clip.columnKeys, headerRow: clip.headerRow ?? 'auto' }
      : null,
    fillDown: features.fillDown ?? excel,
    fillHandle: features.fillHandle ?? false,
    undo: undoRaw === false ? null : { limit: undoRaw.limit ?? 100 },
  };
}

type EditState = { r: number; c: number; draft: string; error?: string };

/** 'auto' decides a locale from a whole pasted block. A single typed or copied value must name its locale, so editing and copy use id-ID. */
function concreteLocale(mode: LocaleMode | undefined): LocaleMode {
  return !mode || mode === 'auto' ? 'id-ID' : mode;
}

function defaultGetValue<T>(row: T, colKey: string): CellValue {
  return normalizeValue((row as Record<string, unknown>)[colKey]);
}

function asMarkers(input: CellMarker | CellMarker[] | null | undefined): CellMarker[] {
  if (!input) return [];
  return Array.isArray(input) ? input : [input];
}

export function SheetGrid<T>(props: SheetGridProps<T>) {
  const {
    rows, columns, getRowKey, onChange, rowMarkers, cellState, onAppendRows, onPasteReport,
    loading = false, loadingSkeletonRows = DEFAULT_SKELETON_ROWS, emptyMessage = 'Belum ada baris.',
    ariaLabel, numberLocale = 'id-ID', profile = 'basic', getValue = defaultGetValue, onColumnWidthChange, onAddRow, onRemoveRows,
  } = props;
  const features = React.useMemo(() => resolveFeatures(profile, props.features), [profile, props.features]);
  const uid = React.useId();
  const editMode = concreteLocale(numberLocale);
  const copyMode = concreteLocale(features.clipboard?.numberLocale ?? numberLocale);

  const [active, setActive] = React.useState<Pos>({ r: 0, c: 0 });
  const [anchor, setAnchor] = React.useState<Pos>({ r: 0, c: 0 });
  const [editState, setEditState] = React.useState<EditState | null>(null);
  const editRef = React.useRef<EditState | null>(null);
  const cancelRef = React.useRef(false);
  const [notice, setNotice] = React.useState('');
  const historyRef = React.useRef<History<RowKey>>(createHistory<RowKey>(features.undo?.limit ?? 0));
  const cellEls = React.useRef(new Map<string, HTMLTableCellElement>());
  const focusAfterRef = React.useRef(false);
  const pasteRef = React.useRef<{ block: string[][]; startRow: number; startCol: number; columnMap: number[] | undefined; mode: LocaleMode } | null>(null);
  const [widths, setWidths] = React.useState<Record<string, number>>({});
  const resizeRef = React.useRef<{ key: string; startX: number; startW: number; w: number } | null>(null);
  const [fillTarget, setFillTarget] = React.useState<number | null>(null);
  const fillRef = React.useRef<number | null>(null);
  const [pendingRemove, setPendingRemove] = React.useState<RowKey | null>(null);

  const setEdit = (next: EditState | null) => {
    editRef.current = next;
    setEditState(next);
  };

  const grid: GridView = {
    rowCount: rows.length,
    columns,
    get: (r, key) => normalizeCell(getValue(rows[r], key), columns.find((x) => x.key === key)),
    editable: (r, key) => {
      const col = columns.find((x) => x.key === key);
      const row = rows[r];
      if (!col || !row) return false;
      const state = cellState?.(row, key);
      if (state?.locked) return false;
      if (typeof col.readOnly === 'function') return !col.readOnly(row);
      return col.readOnly !== true;
    },
  };

  const toChanges = (edits: CellEdit[]): Array<CellChange<RowKey>> =>
    edits.map((e) => ({ rowKey: getRowKey(rows[e.rowIndex]), colKey: e.colKey, prev: e.prev, next: e.next }));

  /** Sends one user action to the owner, and records it for undo when undo is on. */
  const commit = (edits: CellEdit[], source: ChangeSource) => {
    if (edits.length === 0) return;
    const changes = toChanges(edits);
    if (features.undo) historyRef.current = recordHistory(historyRef.current, changes);
    onChange(changes, { source });
  };

  const selection = features.selectRange ? normalizeRange(anchor, active) : normalizeRange(active, active);
  const shape = { rows: rows.length, cols: columns.length };

  const moveTo = (p: Pos, extend = false) => {
    setActive(p);
    if (!extend || !features.selectRange) setAnchor(p);
    focusAfterRef.current = true;
  };

  const startEdit = (p: Pos, initial?: string) => {
    const col = columns[p.c];
    const row = rows[p.r];
    if (!col || !row || !grid.editable(p.r, col.key)) return;
    cancelRef.current = false;
    setActive(p);
    setAnchor(p);
    setEdit({
      r: p.r,
      c: p.c,
      draft: initial !== undefined ? initial : formatDraft(grid.get(p.r, col.key), editMode, col),
    });
  };

  /**
   * Returns true when the draft was applied (or nothing changed).
   * A rejected Enter/Tab keeps the cell in edit with the reason on it. A rejected blur ends the edit and
   * puts the typed text in the notice, so the text is not lost silently and focus is not pulled back.
   */
  const commitEdit = (ed: EditState, draft: string, fromBlur = false): boolean => {
    const col = columns[ed.c];
    // Text unchanged from what the cell shows is not an edit, so a stored value is never rounded by Enter.
    if (draft.trim() === formatDraft(grid.get(ed.r, col.key), editMode, col).trim()) {
      setNotice('');
      setEdit(null);
      return true;
    }
    const parsed = parseDraft(draft, col, editMode);
    if (!parsed.ok) {
      if (fromBlur) {
        setNotice(`${col.label}, baris ${ed.r + 1}: "${draft}" tidak diterapkan (${parsed.reason})`);
      } else {
        setNotice(`${col.label}, baris ${ed.r + 1}: ${parsed.reason}`);
        setEdit({ ...ed, draft, error: parsed.reason });
      }
      return false;
    }
    const prev = grid.get(ed.r, col.key);
    if (prev !== parsed.value) commit([{ rowIndex: ed.r, colKey: col.key, prev, next: parsed.value }], 'edit');
    setNotice('');
    setEdit(null);
    return true;
  };

  const clearSelection = () => {
    if (!features.edit) return;
    commit(planClear(grid, selection), 'clear');
  };

  const fillSelection = () => {
    if (!features.fillDown) return;
    commit(planFill(grid, selection), 'fill');
  };

  /** Undo and redo apply only the cells that still hold the value the action left there; the rest is reported, not overwritten. */
  const applyHistory = (direction: 'undo' | 'redo') => {
    const step = direction === 'undo' ? undoHistory(historyRef.current) : redoHistory(historyRef.current);
    historyRef.current = step.history;
    if (!step.batch) return;
    const rowIndex = new Map<string, number>(rows.map((row, i) => [String(getRowKey(row)), i]));
    const applicable: Array<CellChange<RowKey>> = [];
    let skipped = 0;
    for (const c of step.batch) {
      const i = rowIndex.get(String(c.rowKey));
      if (i !== undefined && columns.some((x) => x.key === c.colKey) && grid.editable(i, c.colKey) && grid.get(i, c.colKey) === c.prev) {
        applicable.push(c);
      } else {
        skipped += 1;
      }
    }
    if (skipped > 0) setNotice(`${skipped} perubahan tidak dipulihkan: sel terkunci, nilainya sudah berubah, atau barisnya hilang`);
    if (applicable.length > 0) onChange(applicable, { source: direction });
  };

  const onGridKeyDown = (e: React.KeyboardEvent<HTMLTableElement>) => {
    if (editRef.current || rows.length === 0 || columns.length === 0) return;
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key;
    const lower = key.toLowerCase();

    if (mod && lower === 'z' && features.undo) {
      e.preventDefault();
      applyHistory(e.shiftKey ? 'redo' : 'undo');
      return;
    }
    if (mod && lower === 'y' && features.undo) {
      e.preventDefault();
      applyHistory('redo');
      return;
    }
    if (mod && lower === 'd' && features.fillDown) {
      e.preventDefault();
      fillSelection();
      return;
    }
    if (key === 'Tab') {
      e.preventDefault();
      moveTo(nextTab(active, e.shiftKey, shape));
      return;
    }
    if (key === 'Enter') {
      e.preventDefault();
      if (grid.editable(active.r, columns[active.c].key)) startEdit(active);
      else moveTo(moveCursor(active, 'ArrowDown', shape) ?? active);
      return;
    }
    if (key === 'F2') {
      e.preventDefault();
      startEdit(active);
      return;
    }
    if (key === 'Escape') {
      setAnchor(active);
      setNotice('');
      return;
    }
    if (key === 'Delete' || key === 'Backspace') {
      e.preventDefault();
      clearSelection();
      return;
    }
    const next = moveCursor(active, key, shape, { ctrl: mod, pageSize: 10 });
    if (next) {
      e.preventDefault();
      moveTo(next, e.shiftKey);
      return;
    }
    if (mod) return; // Ctrl+C / Ctrl+V are handled by the copy and paste events.
    if (key.length === 1 && features.edit) {
      e.preventDefault();
      startEdit(active, key);
    }
  };

  const onCopy = (e: React.ClipboardEvent<HTMLTableElement>) => {
    if (!features.clipboard || editRef.current) return;
    e.clipboardData.setData('text/plain', rangeToTsv(grid, selection, copyMode));
    e.preventDefault();
  };

  /** Writes a paste block at (startRow, startCol). Rows beyond the last one are asked for through onAppendRows and applied when they exist. */
  const applyPaste = (block: string[][], startRow: number, startCol: number, columnMap: number[] | undefined, mode: LocaleMode) => {
    const plan: PasteResult = planPaste(grid, { r: startRow, c: startCol }, block, {
      maxRows: block.length,
      mode,
      canAppend: Boolean(onAppendRows),
      columnMap,
    });
    commit(plan.changes, 'paste');
    if (plan.rowsNeeded > 0 && onAppendRows) {
      pasteRef.current = { block, startRow, startCol, columnMap, mode };
      onAppendRows(plan.rowsNeeded);
    } else {
      pasteRef.current = null;
    }
    const skippedCols = columnMap ? columnMap.filter((c) => c < 0).length : 0;
    const parts = [`${plan.changes.length} sel diterapkan`, `${plan.rejected.length} ditolak`];
    if (plan.rowsNeeded > 0 && !onAppendRows) parts.push(`${plan.rowsNeeded} baris di luar grid tidak diterapkan`);
    if (plan.rowsNeeded > 0 && onAppendRows) parts.push(`${plan.rowsNeeded} baris ditambahkan pemilik data, lalu diisi`);
    if (skippedCols > 0) parts.push(`${skippedCols} kolom tidak dikenal dilewati`);
    if (plan.clipped && plan.rowsNeeded === 0) parts.push('sebagian di luar kolom grid tidak diterapkan');
    setNotice(`Tempel: ${parts.join(', ')}`);
    onPasteReport?.({
      applied: plan.changes.length,
      rejected: plan.rejected,
      clipped: plan.clipped,
      rowsNeeded: plan.rowsNeeded,
    });
  };

  const onPaste = (e: React.ClipboardEvent<HTMLTableElement>) => {
    if (!features.clipboard || editRef.current) return;
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    let block = features.clipboard.parser(text);
    if (block.length === 0) return;
    // Nothing is cut: a paste over the limit is cancelled whole, so no row is lost without a trace.
    if (block.length > features.clipboard.maxPasteRows) {
      setNotice(`Tempel dibatalkan: ${block.length} baris, batas ${features.clipboard.maxPasteRows}. Pecah tempelan.`);
      return;
    }
    let columnMap = features.clipboard.columnKeys?.map((k) => columns.findIndex((x) => x.key === k));
    if (features.clipboard.headerRow === 'auto') {
      const header = detectHeaderRow(block, columns.map((c) => c.label));
      if (header) {
        columnMap = header;
        block = block.slice(1); // the title row is not data
      }
    }
    applyPaste(block, active.r, active.c, columnMap, features.clipboard.numberLocale ?? numberLocale);
  };

  // Rows the owner appended after a paste: apply the rest of that paste (idempotent: cells already written do not change again).
  React.useEffect(() => {
    const pending = pasteRef.current;
    if (!pending) return;
    applyPaste(pending.block, pending.startRow, pending.startCol, pending.columnMap, pending.mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length]);

  // ---- column width: grip with pointer drag, and Arrow keys (Shift = larger step) ----
  const colWidthStyle = (col: SheetColumn<T>): React.CSSProperties | undefined => {
    const w = widths[col.key] ?? col.width;
    return w !== undefined ? { width: w } : undefined;
  };
  /** Pinned columns stick to the left, one after another, after the marker column. Pinned columns must be the first ones. */
  const MARKER_PX = 192;
  const colPx = (col: SheetColumn<T>): number => {
    const w = widths[col.key] ?? col.width;
    return typeof w === 'number' ? w : 160;
  };
  const cellStyle = (col: SheetColumn<T>, c: number): React.CSSProperties | undefined => {
    const base = colWidthStyle(col) ?? {};
    if (col.pinned !== 'left') return colWidthStyle(col);
    let left = MARKER_PX;
    for (let i = 0; i < c; i += 1) if (columns[i].pinned === 'left') left += colPx(columns[i]);
    return { ...base, left };
  };
  const clampWidth = (w: number) => Math.min(640, Math.max(64, Math.round(w)));
  const applyWidth = (key: string, w: number) => {
    setWidths((prev) => ({ ...prev, [key]: w }));
    onColumnWidthChange?.(key, w);
  };
  const onGripPointerDown = (e: React.PointerEvent<HTMLButtonElement>, col: SheetColumn<T>) => {
    e.preventDefault();
    e.stopPropagation();
    const th = e.currentTarget.closest('th');
    const startW = th ? th.getBoundingClientRect().width : 160;
    resizeRef.current = { key: col.key, startX: e.clientX, startW, w: startW };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // The pointer may already be released; the drag then ends on pointer up or cancel as usual.
    }
  };
  const onGripPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = resizeRef.current;
    if (!d) return;
    d.w = clampWidth(d.startW + (e.clientX - d.startX));
    setWidths((prev) => ({ ...prev, [d.key]: d.w }));
  };
  const onGripPointerUp = () => {
    const d = resizeRef.current;
    resizeRef.current = null;
    if (d) onColumnWidthChange?.(d.key, d.w);
  };
  const onGripKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, col: SheetColumn<T>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    e.stopPropagation();
    const th = e.currentTarget.closest('th');
    const current = th ? th.getBoundingClientRect().width : 160;
    const step = e.shiftKey ? 32 : 8;
    applyWidth(col.key, clampWidth(current + (e.key === 'ArrowRight' ? step : -step)));
  };

  // ---- fill handle (S13): visible handle, accessible name, live preview, Esc cancels, release applies. Ctrl+D is the keyboard path. ----
  const startFill = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!features.fillHandle) return;
    e.preventDefault();
    e.stopPropagation();
    fillRef.current = selection.r2;
    setFillTarget(selection.r2);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // The pointer may already be released; the drag then ends on pointer up or cancel as usual.
    }
  };
  const moveFill = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (fillRef.current === null) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('td[data-r]');
    const r = el ? Number(el.getAttribute('data-r')) : Number.NaN;
    if (Number.isNaN(r)) return;
    const target = Math.min(Math.max(r, selection.r2), rows.length - 1);
    if (target !== fillRef.current) {
      fillRef.current = target;
      setFillTarget(target);
    }
  };
  const endFill = (apply: boolean) => {
    const target = fillRef.current;
    fillRef.current = null;
    setFillTarget(null);
    if (!apply || target === null || target <= selection.r2) {
      setNotice('');
      return;
    }
    const edits = planFillTo(grid, selection, target);
    commit(edits, 'fill');
    setNotice(`Isi sampai baris ${target + 1}: ${edits.length} sel diubah`);
  };
  const filling = fillTarget !== null;
  React.useEffect(() => {
    if (!filling) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      fillRef.current = null;
      setFillTarget(null);
      setNotice('');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filling]);
  React.useEffect(() => {
    if (fillTarget === null || fillTarget <= selection.r2) return;
    setNotice(`Pratinjau: isi sampai baris ${fillTarget + 1}. Lepas untuk menerapkan, Esc membatalkan.`);
  }, [fillTarget, selection.r2]);

  // Keep keyboard focus on the active cell after keyboard moves and after an edit ends.
  React.useEffect(() => {
    if (editState || !focusAfterRef.current) return;
    focusAfterRef.current = false;
    cellEls.current.get(`${active.r}:${active.c}`)?.focus();
  }, [active, editState]);

  // Keep the active position inside the grid when rows or columns shrink.
  React.useEffect(() => {
    const r = Math.min(active.r, Math.max(0, rows.length - 1));
    const c = Math.min(active.c, Math.max(0, columns.length - 1));
    if (r !== active.r || c !== active.c) {
      setActive({ r, c });
      setAnchor({ r, c });
    }
  }, [rows.length, columns.length, active.r, active.c]);

  const renderCell = (row: T, r: number, col: SheetColumn<T>, c: number) => {
    const key = col.key;
    const value = grid.get(r, key);
    const editable = grid.editable(r, key);
    const state = cellState?.(row, key);
    const markers = asMarkers(col.validate?.(value, row));
    const hasError = markers.some((m) => m.severity === 'error');
    const isActive = active.r === r && active.c === c;
    const isEditing = editState !== null && editState.r === r && editState.c === c;
    const inSel = inRange(selection, r, c);
    const msgId = `${uid}-m-${r}-${c}`;
    const editError = isEditing ? editState?.error : undefined;
    const cls = ['hots-sheet-cell', `hots-sheet-cell--${col.type}`];
    if (isActive) cls.push('is-active');
    if (inSel && !isActive) cls.push('is-selected');
    if (state?.dirty) cls.push('is-dirty');
    if (!editable) cls.push('is-locked');
    if (hasError) cls.push('is-error');
    if (col.pinned === 'left') cls.push('is-pinned');

    const display = formatDisplay(value, col, numberLocale);
    const previewFill = fillTarget !== null && r > selection.r2 && r <= fillTarget && c >= selection.c1 && c <= selection.c2;
    const showHandle = features.fillHandle && r === selection.r2 && c === selection.c2 && editable && !isEditing;
    if (previewFill) cls.push('is-fill-preview');
    return (
      <td
        key={key}
        role="gridcell"
        ref={(el) => {
          const id = `${r}:${c}`;
          if (el) cellEls.current.set(id, el);
          else cellEls.current.delete(id);
        }}
        tabIndex={isActive ? 0 : -1}
        aria-selected={inSel}
        aria-readonly={!editable ? true : undefined}
        aria-invalid={hasError ? true : undefined}
        aria-describedby={markers.length ? msgId : undefined}
        data-type={col.type}
        data-r={r}
        data-c={c}
        className={cls.join(' ')}
        style={cellStyle(col, c)}
        onMouseDown={(e) => {
          if (e.shiftKey && features.selectRange) setActive({ r, c });
          else moveTo({ r, c });
        }}
        onDoubleClick={() => startEdit({ r, c })}
      >
        <span className="hots-sheet-cell-inner">
          {isEditing ? (
            <input
              className="hots-sheet-input"
              aria-label={`${col.label}, baris ${r + 1}`}
              aria-invalid={editError ? true : undefined}
              aria-describedby={editError ? msgId : undefined}
              inputMode={col.type === 'number' ? 'decimal' : undefined}
              value={editState?.draft ?? ''}
              autoFocus
              onChange={(e) => {
                const cur = editRef.current;
                if (cur) setEdit({ ...cur, draft: e.target.value, error: undefined });
              }}
              onKeyDown={(e) => {
                const cur = editRef.current;
                if (!cur) return;
                if (e.key === 'Enter' || e.key === 'Tab') {
                  e.preventDefault();
                  e.stopPropagation();
                  if (commitEdit(cur, cur.draft)) {
                    const dest = e.key === 'Enter'
                      ? moveCursor({ r, c }, 'ArrowDown', shape) ?? { r, c }
                      : nextTab({ r, c }, e.shiftKey, shape);
                    moveTo(dest);
                  }
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  cancelRef.current = true;
                  setNotice('');
                  setEdit(null);
                  focusAfterRef.current = true;
                }
              }}
              onBlur={() => {
                if (cancelRef.current) {
                  cancelRef.current = false;
                  return;
                }
                const cur = editRef.current;
                if (!cur) return;
                if (!commitEdit(cur, cur.draft, true)) setEdit(null);
              }}
            />
          ) : (
            <span className="hots-sheet-value">{display}</span>
          )}
          {showHandle && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Pegangan isi: seret ke bawah untuk mengisi. Papan ketik: Ctrl+D"
              aria-keyshortcuts="Control+D"
              className="hots-sheet-fill-handle"
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={startFill}
              onPointerMove={moveFill}
              onPointerUp={() => endFill(true)}
              onPointerCancel={() => endFill(false)}
            />
          )}
        </span>
        {(markers.length > 0 || state?.dirty || editError) && (
          <span id={msgId} className="hots-sheet-cell-msg">
            {state?.dirty && <span className="hots-sheet-marker hots-sheet-marker--info">Diubah</span>}
            {markers.map((m) => (
              <span key={m.code} className={`hots-sheet-marker hots-sheet-marker--${m.severity}`}>
                {m.message}
              </span>
            ))}
            {editError && <span className="hots-sheet-marker hots-sheet-marker--error">{editError}</span>}
          </span>
        )}
      </td>
    );
  };

  const hasRows = rows.length > 0;
  const showSkeleton = loading && !hasRows;
  const showEmpty = !loading && !hasRows;
  const colCount = columns.length + 1;

  return (
    <div className={`hots-sheet hots-sheet--${profile}${loading && hasRows ? ' is-refreshing' : ''}`} data-profile={profile}>
      {notice && (
        <div role="status" className="hots-sheet-notice">
          {notice}
        </div>
      )}
      <div className="hots-sheet-scroll">
        <table
          role="grid"
          aria-label={ariaLabel}
          aria-busy={loading || undefined}
          aria-rowcount={rows.length + 1}
          aria-colcount={colCount}
          className="hots-sheet-table"
          onKeyDown={onGridKeyDown}
          onCopy={features.clipboard ? onCopy : undefined}
          onPaste={features.clipboard ? onPaste : undefined}
        >
          <thead>
            <tr role="row" aria-rowindex={1}>
              <th role="columnheader" scope="col" className="hots-sheet-marker-head">
                Penanda
              </th>
              {columns.map((col, c) => (
                <th
                  key={col.key}
                  role="columnheader"
                  scope="col"
                  aria-colindex={c + 2}
                  className={col.pinned === 'left' ? 'is-pinned' : undefined}
                  style={cellStyle(col, c)}
                >
                  {col.label}
                  <button
                    type="button"
                    className="hots-sheet-grip"
                    aria-label={`Ubah lebar kolom ${col.label}. Seret, atau tekan panah kiri dan kanan (Shift untuk langkah besar)`}
                    onPointerDown={(e) => onGripPointerDown(e, col)}
                    onPointerMove={onGripPointerMove}
                    onPointerUp={onGripPointerUp}
                    onPointerCancel={onGripPointerUp}
                    onKeyDown={(e) => onGripKeyDown(e, col)}
                  />
                </th>
              ))}
            </tr>
          </thead>
          {!showSkeleton && hasRows && (
            <tbody>
              {rows.map((row, r) => {
                const markers = rowMarkers?.(row) ?? [];
                return (
                  <tr key={getRowKey(row)} role="row" aria-rowindex={r + 2}>
                    <th role="rowheader" scope="row" className="hots-sheet-marker-cell">
                      {markers.map((m) => (
                        <span key={m.code} className={`hots-sheet-marker hots-sheet-marker--${m.severity}`}>
                          {m.message}
                        </span>
                      ))}
                      {onRemoveRows && (
                        <button
                          type="button"
                          className="hots-sheet-row-remove"
                          aria-label={`${pendingRemove === getRowKey(row) ? 'Konfirmasi hapus' : 'Hapus'} baris ${r + 1}`}
                          onClick={() => {
                            const key = getRowKey(row);
                            if (pendingRemove === key) {
                              setPendingRemove(null);
                              setNotice(`Baris ${r + 1} dihapus oleh pemilik data`);
                              onRemoveRows([key]);
                            } else {
                              setPendingRemove(key);
                            }
                          }}
                          onBlur={() => setPendingRemove(null)}
                        >
                          {pendingRemove === getRowKey(row) ? 'Konfirmasi' : 'Hapus'}
                        </button>
                      )}
                    </th>
                    {columns.map((col, c) => renderCell(row, r, col, c))}
                  </tr>
                );
              })}
            </tbody>
          )}
          {showSkeleton && (
            <tbody aria-hidden="true">
              {Array.from({ length: loadingSkeletonRows }, (_, i) => (
                <tr key={`skel-${i}`}>
                  {Array.from({ length: colCount }, (_c, j) => (
                    <td key={j} className="hots-sheet-skel-cell">
                      <span className="hots-sheet-skel" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
      {onAddRow && (
        <button type="button" className="hots-sheet-add-row" onClick={() => onAddRow()}>
          Tambah baris
        </button>
      )}
      {showEmpty && <div className="hots-sheet-empty" role="status">{emptyMessage}</div>}
    </div>
  );
}
