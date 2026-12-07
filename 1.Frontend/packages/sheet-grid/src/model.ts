/**
 * @purpose Pure sheet-grid model (candidate): typed cell parsing where null is never 0, TSV parse and serialise, paste/fill/clear planning, cursor navigation and a one-step-per-action undo history. No React, no DOM, no table-engine dependency.
 */

export type CellValue = number | string | null;
export type CellType = 'number' | 'text' | 'select' | 'date';
export type LocaleMode = 'id-ID' | 'en-US' | 'auto';
export type MarkerSeverity = 'info' | 'warn' | 'review' | 'error';
export type CellMarker = { code: string; severity: MarkerSeverity; message: string };
export type ParseResult = { ok: true; value: CellValue } | { ok: false; reason: string };
export type RowKey = string | number;

export type NumberRule = { integer?: boolean; min?: number; max?: number; decimals?: number };

export type ColumnSpec = {
  key: string;
  label: string;
  type: CellType;
  options?: Array<{ value: string; label: string }>;
  number?: NumberRule;
  maxLength?: number;
  /** date columns: inclusive limits as ISO yyyy-mm-dd */
  minDate?: string;
  maxDate?: string;
  parse?: (draft: string) => ParseResult;
  format?: (value: CellValue) => string;
};

export type Pos = { r: number; c: number };
export type Range = { r1: number; r2: number; c1: number; c2: number };

/** One cell edit addressed by row index (planning output). */
export type CellEdit = { rowIndex: number; colKey: string; prev: CellValue; next: CellValue };
/** One cell edit addressed by stable row key (what the grid reports and what undo stores). */
export type CellChange<K extends RowKey = RowKey> = { rowKey: K; colKey: string; prev: CellValue; next: CellValue };

export type PasteRejection = { rowIndex: number; colKey: string; reason: string };
export type PasteResult = {
  changes: CellEdit[];
  rejected: PasteRejection[];
  /** true when cells or rows fell outside the grid (or past maxRows) and were not applied. */
  clipped: boolean;
  /** rows that the paste needed beyond the last row; the caller may append them and paste again. */
  rowsNeeded: number;
};

/** The read-only view the planners work on. */
export type GridView = {
  rowCount: number;
  columns: ColumnSpec[];
  get: (rowIndex: number, colKey: string) => CellValue;
  editable: (rowIndex: number, colKey: string) => boolean;
};

/**
 * columnMap[j] = grid column index for block column j (-1 = skip). Without it, block column j goes to anchor.c + j.
 * Use it when the pasted block has a fixed column order that differs from the grid's.
 */
export type PasteOptions = { maxRows: number; mode: LocaleMode; canAppend: boolean; columnMap?: number[] };

const FAIL_FORMAT = 'Format angka tidak valid';

function ok(value: CellValue): ParseResult {
  return { ok: true, value };
}

function fail(reason: string): ParseResult {
  return { ok: false, reason };
}

/** Empty, whitespace-only, undefined and NaN all become null. 0 stays 0. */
export function normalizeValue(input: unknown): CellValue {
  if (input === null || input === undefined) return null;
  if (typeof input === 'number') return Number.isFinite(input) ? (input === 0 ? 0 : input) : null;
  if (typeof input === 'string') return input.trim() === '' ? null : input;
  return String(input);
}

/** Significant digits of a numeric text: sign, leading zeros and trailing fractional zeros do not count. */
function significantDigits(text: string): number {
  let t = text.trim().replace(/^[+-]/, '');
  if (t.includes('.')) t = t.replace(/0+$/, '').replace(/\.$/, '');
  return t.replace(/[^0-9]/g, '').replace(/^0+/, '').length;
}

/** A cell that is made only of digits and separators. Anything else (N/A 2.5, Rp 1.500) is not a number candidate for locale detection. */
function looksNumeric(text: string): boolean {
  return /^[+-]?[\d.,]+$/.test(text.trim());
}

/** normalizeValue plus the column type: a plain numeric string in a number column becomes a number. Anything else is kept as it is. */
export function normalizeCell(input: unknown, col: ColumnSpec | undefined): CellValue {
  const v = normalizeValue(input);
  if (col?.type === 'number' && typeof v === 'string' && /^[+-]?\d+(\.\d+)?$/.test(v.trim())) {
    // Longer than a double can hold exactly: keep the text rather than change the digits silently.
    if (significantDigits(v) > 15) return v;
    const n = Number(v.trim());
    return Number.isFinite(n) ? (n === 0 ? 0 : n) : v;
  }
  return v;
}

type ResolvedLocale = 'id-ID' | 'en-US';
const SEPARATORS: Record<ResolvedLocale, { thousands: string; decimal: string }> = {
  'id-ID': { thousands: '.', decimal: ',' },
  'en-US': { thousands: ',', decimal: '.' },
};

function countChar(text: string, ch: string): number {
  return text.split(ch).length - 1;
}

/**
 * Decides the locale of a number text when the mode is 'auto'.
 * Both separators: the one that comes last is the decimal point.
 * One separator kind used twice or more: it is the thousands separator.
 * One separator used once: followed by exactly 3 digits it is ambiguous (1.234 / 1,234) and is NOT guessed;
 * otherwise it is the decimal point of that locale (',' = id-ID, '.' = en-US).
 */
export function detectLocale(text: string): ResolvedLocale | 'ambiguous' | 'plain' {
  const dots = countChar(text, '.');
  const commas = countChar(text, ',');
  if (dots === 0 && commas === 0) return 'plain';
  if (dots > 0 && commas > 0) return text.lastIndexOf(',') > text.lastIndexOf('.') ? 'id-ID' : 'en-US';
  if (dots + commas >= 2) return dots > 0 ? 'id-ID' : 'en-US';
  const ch = dots > 0 ? '.' : ',';
  const digitsAfter = text.length - text.lastIndexOf(ch) - 1;
  if (digitsAfter === 3) return 'ambiguous';
  return ch === ',' ? 'id-ID' : 'en-US';
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Parses a typed or pasted number. Returns the value and how many decimal digits it carried. */
export function parseNumberText(
  text: string,
  mode: LocaleMode,
): { ok: true; value: number; decimals: number } | { ok: false; reason: string } {
  let locale: ResolvedLocale;
  if (mode === 'auto') {
    const detected = detectLocale(text);
    if (detected === 'ambiguous') {
      return { ok: false, reason: 'Format angka ambigu: pilih lokal angka (1.234 bisa 1234 atau 1,234)' };
    }
    locale = detected === 'plain' ? 'id-ID' : detected;
  } else {
    locale = mode;
  }
  const { thousands, decimal } = SEPARATORS[locale];
  const pattern = new RegExp(
    `^[+-]?(\\d{1,3}(${escapeRegExp(thousands)}\\d{3})+|\\d+)(${escapeRegExp(decimal)}\\d+)?$`,
  );
  if (!pattern.test(text)) return { ok: false, reason: FAIL_FORMAT };
  const normalized = text.split(thousands).join('').replace(decimal, '.');
  if (significantDigits(normalized) > 15) return { ok: false, reason: 'Angka terlalu panjang (maks 15 digit)' };
  const value = Number(normalized);
  if (!Number.isFinite(value)) return { ok: false, reason: FAIL_FORMAT };
  const dot = normalized.indexOf('.');
  const decimals = dot === -1 ? 0 : normalized.length - dot - 1;
  // -0 is written as 0: a typed or pasted zero is always the number 0.
  return { ok: true, value: value === 0 ? 0 : value, decimals };
}

/**
 * Turns one draft text into a cell value for a column.
 * Empty draft -> null (never 0). Numbers obey the column rule; text and select obey maxLength and options.
 */
export function parseDraft(draft: string, col: ColumnSpec, mode: LocaleMode = 'id-ID'): ParseResult {
  if (col.parse) return col.parse(draft);
  const text = draft.trim();
  if (text === '') return ok(null);
  if (col.type === 'text') {
    if (col.maxLength !== undefined && text.length > col.maxLength) return fail(`Maksimal ${col.maxLength} karakter`);
    return ok(text);
  }
  if (col.type === 'date') {
    const parsed = parseDate(text);
    if (!parsed.ok || typeof parsed.value !== 'string') return parsed.ok ? fail('Tanggal tidak ada') : parsed;
    if (col.minDate !== undefined && parsed.value < col.minDate) return fail(`Paling awal ${formatDate(col.minDate)}`);
    if (col.maxDate !== undefined && parsed.value > col.maxDate) return fail(`Paling akhir ${formatDate(col.maxDate)}`);
    return ok(parsed.value);
  }
  if (col.type === 'select') {
    const hit = (col.options ?? []).find(
      (o) => o.value === text || o.label.toLowerCase() === text.toLowerCase(),
    );
    return hit ? ok(hit.value) : fail('Pilihan tidak dikenal');
  }
  const parsed = parseNumberText(text, mode);
  if (!parsed.ok) return fail(parsed.reason);
  const rule = col.number ?? {};
  if (rule.integer && !Number.isInteger(parsed.value)) return fail('Harus bilangan bulat');
  if (rule.min !== undefined && parsed.value < rule.min) return fail(`Minimal ${rule.min}`);
  if (rule.max !== undefined && parsed.value > rule.max) return fail(`Maksimal ${rule.max}`);
  if (rule.decimals !== undefined && parsed.decimals > rule.decimals) {
    return fail(`Maksimal ${rule.decimals} angka desimal`);
  }
  return ok(parsed.value);
}

function localeTag(mode: LocaleMode): string {
  return mode === 'en-US' ? 'en-US' : 'id-ID';
}

/** Text used when editing or copying. null -> '' (never '0'). Numbers have no grouping so they parse back. */
export function formatDraft(value: CellValue, mode: LocaleMode = 'id-ID', col?: ColumnSpec): string {
  if (value === null) return '';
  if (col?.type === 'date' && typeof value === 'string') return formatDate(value);
  if (typeof value === 'number') {
    // 15 significant digits: the longest a double shows exactly. 0.1+0.2 is written as 0,3 and does not block editing.
    return new Intl.NumberFormat(localeTag(mode), { useGrouping: false, maximumSignificantDigits: 15 }).format(value);
  }
  return value;
}

/** Text shown in a cell. null -> '' (never '0'). Select values show their label. */
export function formatDisplay(value: CellValue, col: ColumnSpec, mode: LocaleMode = 'id-ID'): string {
  if (value === null) return '';
  if (col.format) return col.format(value);
  if (col.type === 'date' && typeof value === 'string') return formatDate(value);
  if (typeof value === 'number') return new Intl.NumberFormat(localeTag(mode), { maximumSignificantDigits: 15 }).format(value);
  if (col.type === 'select') {
    const hit = (col.options ?? []).find((o) => o.value === value);
    return hit ? hit.label : value;
  }
  return value;
}

/** Splits tab-separated text into rows and cells. Handles quoted cells, doubled quotes, CRLF and newlines inside quotes. A final newline does not add an empty row. */
export function parseTsv(text: string): string[][] {
  const s = text.replace(/\r\n/g, '\n');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"' && field === '') {
      inQuotes = true;
    } else if (ch === '\t') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** Writes rows as TSV. Fields with tab, newline or quote are quoted, so parseTsv reads them back. */
export function serializeTsv(rows: string[][]): string {
  return rows
    .map((cells) =>
      cells
        .map((cell) => (/[\t\n"]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell))
        .join('\t'),
    )
    .join('\n');
}

/**
 * One locale for a whole block of number cells (mode 'auto'). Cells that name a locale must agree.
 * A cell that is ambiguous on its own (1,234), or two cells that name different locales, make the block 'ambiguous':
 * nothing is guessed and every number cell of the block is rejected with a reason.
 * A block with no separators at all is 'plain' (both locales read it the same way; id-ID is used).
 */
export function resolveBlockLocale(samples: string[]): 'id-ID' | 'en-US' | 'ambiguous' | 'plain' {
  let found: 'id-ID' | 'en-US' | null = null;
  let ambiguous = false;
  for (const raw of samples) {
    const text = raw.trim();
    if (text === '') continue;
    const d = detectLocale(text);
    if (d === 'plain') continue;
    if (d === 'ambiguous') return 'ambiguous';
    if (found !== null && found !== d) ambiguous = true;
    found = d;
  }
  if (ambiguous) return 'ambiguous';
  return found ?? 'plain';
}

/** Plans a paste of a block that starts at the anchor. Nothing is applied here; the caller emits the changes once. */
export function planPaste(grid: GridView, anchor: Pos, block: string[][], opts: PasteOptions): PasteResult {
  const clippedByRows = block.length > opts.maxRows;
  const rows = clippedByRows ? block.slice(0, opts.maxRows) : block;
  const changes: CellEdit[] = [];
  const rejected: PasteRejection[] = [];
  let clipped = clippedByRows;
  let rowsNeeded = 0;

  let cellMode: LocaleMode = opts.mode === 'auto' ? 'id-ID' : opts.mode;
  let blockAmbiguous = false;
  if (opts.mode === 'auto') {
    // Only cells that would be applied and look like numbers take part in the locale decision.
    const samples: string[] = [];
    rows.forEach((cells, i) => {
      const r = anchor.r + i;
      if (r >= grid.rowCount) return;
      cells.forEach((raw, j) => {
        const col = grid.columns[opts.columnMap ? opts.columnMap[j] ?? -1 : anchor.c + j];
        if (!col || col.type !== 'number' || col.parse) return;
        if (!grid.editable(r, col.key) || !looksNumeric(raw)) return;
        samples.push(raw);
      });
    });
    const resolved = resolveBlockLocale(samples);
    if (resolved === 'ambiguous') blockAmbiguous = true;
    else if (resolved !== 'plain') cellMode = resolved;
  }

  rows.forEach((cells, i) => {
    const rowIndex = anchor.r + i;
    if (rowIndex >= grid.rowCount) {
      clipped = true;
      if (opts.canAppend) rowsNeeded += 1;
      return;
    }
    cells.forEach((raw, j) => {
      const c = opts.columnMap ? opts.columnMap[j] ?? -1 : anchor.c + j;
      if (c < 0) return;
      if (c >= grid.columns.length) {
        clipped = true;
        return;
      }
      const col = grid.columns[c];
      if (!grid.editable(rowIndex, col.key)) {
        rejected.push({ rowIndex, colKey: col.key, reason: 'Sel terkunci' });
        return;
      }
      if (blockAmbiguous && col.type === 'number' && !col.parse && looksNumeric(raw)) {
        rejected.push({ rowIndex, colKey: col.key, reason: 'Lokal angka blok ambigu atau campur; pilih lokal angka' });
        return;
      }
      const parsed = parseDraft(raw, col, cellMode);
      if (!parsed.ok) {
        rejected.push({ rowIndex, colKey: col.key, reason: parsed.reason });
        return;
      }
      const prev = grid.get(rowIndex, col.key);
      if (prev === parsed.value) return;
      changes.push({ rowIndex, colKey: col.key, prev, next: parsed.value });
    });
  });
  return { changes, rejected, clipped, rowsNeeded };
}

/** Normalises an anchor and a focus into a rectangle. */
export function normalizeRange(anchor: Pos, focus: Pos): Range {
  return {
    r1: Math.min(anchor.r, focus.r),
    r2: Math.max(anchor.r, focus.r),
    c1: Math.min(anchor.c, focus.c),
    c2: Math.max(anchor.c, focus.c),
  };
}

export function inRange(range: Range, r: number, c: number): boolean {
  return r >= range.r1 && r <= range.r2 && c >= range.c1 && c <= range.c2;
}

/** Ctrl+D: copies the top row of the range into the rows below it, editable cells only. */
export function planFill(grid: GridView, range: Range): CellEdit[] {
  const edits: CellEdit[] = [];
  for (let c = range.c1; c <= range.c2; c += 1) {
    const key = grid.columns[c]?.key;
    if (key === undefined) continue;
    const source = grid.get(range.r1, key);
    for (let r = range.r1 + 1; r <= range.r2 && r < grid.rowCount; r += 1) {
      if (!grid.editable(r, key)) continue;
      const prev = grid.get(r, key);
      if (prev !== source) edits.push({ rowIndex: r, colKey: key, prev, next: source });
    }
  }
  return edits;
}

/** Delete / Backspace: sets every editable, non-empty cell of the range to null (not 0). */
export function planClear(grid: GridView, range: Range): CellEdit[] {
  const edits: CellEdit[] = [];
  for (let r = range.r1; r <= range.r2 && r < grid.rowCount; r += 1) {
    for (let c = range.c1; c <= range.c2; c += 1) {
      const key = grid.columns[c]?.key;
      if (key === undefined || !grid.editable(r, key)) continue;
      const prev = grid.get(r, key);
      if (prev !== null) edits.push({ rowIndex: r, colKey: key, prev, next: null });
    }
  }
  return edits;
}

/** Arrow keys, Home/End (Ctrl = whole grid), PageUp/PageDown. Returns null for keys that do not move the cursor. */
export function moveCursor(
  p: Pos,
  key: string,
  shape: { rows: number; cols: number },
  opts: { ctrl?: boolean; pageSize?: number } = {},
): Pos | null {
  const last = { r: Math.max(0, shape.rows - 1), c: Math.max(0, shape.cols - 1) };
  const page = opts.pageSize ?? 10;
  const clampR = (r: number) => Math.min(Math.max(r, 0), last.r);
  const clampC = (c: number) => Math.min(Math.max(c, 0), last.c);
  switch (key) {
    case 'ArrowUp': return { r: clampR(p.r - 1), c: p.c };
    case 'ArrowDown': return { r: clampR(p.r + 1), c: p.c };
    case 'ArrowLeft': return { r: p.r, c: clampC(p.c - 1) };
    case 'ArrowRight': return { r: p.r, c: clampC(p.c + 1) };
    case 'Home': return opts.ctrl ? { r: 0, c: 0 } : { r: p.r, c: 0 };
    case 'End': return opts.ctrl ? last : { r: p.r, c: last.c };
    case 'PageUp': return { r: clampR(p.r - page), c: p.c };
    case 'PageDown': return { r: clampR(p.r + page), c: p.c };
    default: return null;
  }
}

/** Tab / Shift+Tab: moves one cell; at a row end Tab continues on the next row, Shift+Tab on the previous one. */
export function nextTab(p: Pos, shift: boolean, shape: { rows: number; cols: number }): Pos {
  const lastC = Math.max(0, shape.cols - 1);
  const lastR = Math.max(0, shape.rows - 1);
  if (!shift) {
    if (p.c < lastC) return { r: p.r, c: p.c + 1 };
    return p.r < lastR ? { r: p.r + 1, c: 0 } : p;
  }
  if (p.c > 0) return { r: p.r, c: p.c - 1 };
  return p.r > 0 ? { r: p.r - 1, c: lastC } : p;
}

/** Serialises the cells of a range as TSV text (display-independent: numbers in the draft format). */
export function rangeToTsv(grid: GridView, range: Range, mode: LocaleMode = 'id-ID'): string {
  const rows: string[][] = [];
  for (let r = range.r1; r <= range.r2 && r < grid.rowCount; r += 1) {
    const cells: string[] = [];
    for (let c = range.c1; c <= range.c2; c += 1) {
      const key = grid.columns[c]?.key;
      cells.push(key === undefined ? '' : formatDraft(grid.get(r, key), mode, grid.columns[c]));
    }
    rows.push(cells);
  }
  return serializeTsv(rows);
}

/* ---------- undo / redo: one history entry per user action ---------- */

export type History<K extends RowKey = RowKey> = {
  past: Array<Array<CellChange<K>>>;
  future: Array<Array<CellChange<K>>>;
  limit: number;
};

export function createHistory<K extends RowKey = RowKey>(limit: number): History<K> {
  return { past: [], future: [], limit: Math.max(0, Math.floor(limit)) };
}

/** Records one action. An empty action or a disabled history (limit 0) records nothing. A new action clears redo. */
export function recordHistory<K extends RowKey>(h: History<K>, batch: Array<CellChange<K>>): History<K> {
  if (batch.length === 0 || h.limit === 0) return h;
  return { past: [...h.past, batch].slice(-h.limit), future: [], limit: h.limit };
}

/** Returns the inverse of the last action (prev/next swapped, reversed order) to apply. */
export function undoHistory<K extends RowKey>(h: History<K>): { history: History<K>; batch: Array<CellChange<K>> | null } {
  const last = h.past[h.past.length - 1];
  if (!last) return { history: h, batch: null };
  const inverse = last.map((c) => ({ ...c, prev: c.next, next: c.prev })).reverse();
  return { history: { ...h, past: h.past.slice(0, -1), future: [...h.future, last] }, batch: inverse };
}

/** Returns the last undone action to apply again. */
export function redoHistory<K extends RowKey>(h: History<K>): { history: History<K>; batch: Array<CellChange<K>> | null } {
  const next = h.future[h.future.length - 1];
  if (!next) return { history: h, batch: null };
  return { history: { ...h, past: [...h.past, next], future: h.future.slice(0, -1) }, batch: next };
}

/* ---------- phase 2: dates and fill handle ---------- */

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** True when the day exists (rejects 31/02 and the like). */
function isRealDate(y: number, m: number, d: number): boolean {
  const dt = new Date(0);
  dt.setUTCFullYear(y, m - 1, d);
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Accepts dd/mm/yyyy (also with - or .), and yyyy-mm-dd. Returns the stored ISO form yyyy-mm-dd. */
export function parseDate(text: string): ParseResult {
  const t = text.trim();
  let y: number;
  let m: number;
  let d: number;
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  const dmy = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t);
  if (iso) {
    y = Number(iso[1]);
    m = Number(iso[2]);
    d = Number(iso[3]);
  } else if (dmy) {
    d = Number(dmy[1]);
    m = Number(dmy[2]);
    y = Number(dmy[3]);
  } else {
    return fail('Format tanggal: dd/mm/yyyy atau yyyy-mm-dd');
  }
  if (!isRealDate(y, m, d)) return fail('Tanggal tidak ada');
  return ok(`${y}-${pad2(m)}-${pad2(d)}`);
}

/** Shows an ISO date as dd/mm/yyyy. Text that is not an ISO date is returned unchanged. */
export function formatDate(iso: string): string {
  const match = ISO_DATE.exec(iso);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Fill handle: copies the first row of the range into the rows below the range, down to targetRow (inclusive).
 * Editable cells only. Rows already inside the range are not changed.
 */
export function planFillTo(grid: GridView, range: Range, targetRow: number): CellEdit[] {
  const edits: CellEdit[] = [];
  const last = Math.min(targetRow, grid.rowCount - 1);
  for (let c = range.c1; c <= range.c2; c += 1) {
    const key = grid.columns[c]?.key;
    if (key === undefined) continue;
    const source = grid.get(range.r1, key);
    for (let r = range.r2 + 1; r <= last; r += 1) {
      if (!grid.editable(r, key)) continue;
      const prev = grid.get(r, key);
      if (prev !== source) edits.push({ rowIndex: r, colKey: key, prev, next: source });
    }
  }
  return edits;
}

/**
 * Header row in a pasted block: the first row names the grid columns (by label, ignoring case and spaces).
 * Returns the grid column index for each block column (-1 = unknown label), or null when the first row is not a header.
 * A header needs at least half of its cells to match a label, so a data row that happens to contain a label is not taken for one.
 */
export function detectHeaderRow(block: string[][], labels: string[]): number[] | null {
  if (block.length === 0) return null;
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const wanted = labels.map(norm);
  const first = block[0].map(norm);
  const hits = first.filter((x) => x !== '' && wanted.includes(x)).length;
  if (hits === 0 || hits < Math.ceil(first.length / 2)) return null;
  return first.map((x) => (x === '' ? -1 : wanted.indexOf(x)));
}
