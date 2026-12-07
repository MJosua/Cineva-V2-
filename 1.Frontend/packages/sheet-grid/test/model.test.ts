import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createHistory, detectLocale, normalizeCell, formatDisplay, formatDraft, moveCursor, nextTab, normalizeRange, normalizeValue,
  parseDraft, parseNumberText, parseTsv, planClear, planFill, planPaste, rangeToTsv, recordHistory, redoHistory,
  serializeTsv, undoHistory, resolveBlockLocale, parseDate, formatDate, planFillTo, detectHeaderRow,
  type ColumnSpec, type GridView, type CellValue, type CellChange,
} from '../src/model.ts';

const NUM: ColumnSpec = { key: 'volume', label: 'Volume', type: 'number', number: { integer: true, min: 0 } };
const DEC: ColumnSpec = { key: 'ratio', label: 'Rasio', type: 'number', number: { decimals: 2 } };
const TXT: ColumnSpec = { key: 'note', label: 'Catatan', type: 'text', maxLength: 5 };
const SEL: ColumnSpec = {
  key: 'shape', label: 'Bentuk', type: 'select',
  options: [{ value: 'CUP', label: 'Cup' }, { value: 'PILLOW', label: 'Pillow' }],
};

/** Builds a GridView over plain arrays so the planners can be tested without React. */
function makeGrid(data: Array<Record<string, CellValue>>, columns: ColumnSpec[], locked: string[] = []): GridView {
  return {
    rowCount: data.length,
    columns,
    get: (r, k) => normalizeValue(data[r]?.[k]),
    editable: (r, k) => !locked.includes(`${r}:${k}`),
  };
}

test('empty draft is null and never 0', () => {
  assert.deepEqual(parseDraft('', NUM), { ok: true, value: null });
  assert.deepEqual(parseDraft('   ', NUM), { ok: true, value: null });
  assert.deepEqual(parseDraft('0', NUM), { ok: true, value: 0 });
  assert.notDeepEqual(parseDraft('', NUM), parseDraft('0', NUM));
  assert.equal(formatDraft(null), '');
  assert.equal(formatDisplay(null, NUM), '');
  assert.equal(formatDisplay(0, NUM), '0');
  assert.equal(normalizeValue(0), 0);
  assert.equal(normalizeValue(''), null);
  assert.equal(normalizeValue(undefined), null);
  assert.equal(normalizeValue(Number.NaN), null);
});

test('id-ID and en-US numbers parse to the same value', () => {
  assert.deepEqual(parseNumberText('1.234,5', 'id-ID'), { ok: true, value: 1234.5, decimals: 1 });
  assert.deepEqual(parseNumberText('1,234.5', 'en-US'), { ok: true, value: 1234.5, decimals: 1 });
  assert.deepEqual(parseNumberText('1.234.567', 'id-ID'), { ok: true, value: 1234567, decimals: 0 });
  assert.deepEqual(parseNumberText('1,234,567', 'en-US'), { ok: true, value: 1234567, decimals: 0 });
  assert.equal(parseNumberText('1.5', 'id-ID').ok, false, 'id-ID dot is a thousands separator, so 1.5 is invalid');
});

test('auto locale decides from the separators and refuses to guess 1,234', () => {
  assert.equal(detectLocale('1.234,5'), 'id-ID');
  assert.equal(detectLocale('1,234.5'), 'en-US');
  assert.equal(detectLocale('1.234.567'), 'id-ID');
  assert.equal(detectLocale('1,234,567'), 'en-US');
  assert.equal(detectLocale('1,5'), 'id-ID');
  assert.equal(detectLocale('1.5'), 'en-US');
  assert.equal(detectLocale('1234'), 'plain');
  const amb = parseDraft('1,234', NUM, 'auto');
  assert.equal(amb.ok, false);
  assert.match(amb.ok ? '' : amb.reason, /ambigu/);
  assert.deepEqual(parseDraft('1.234,5', DEC, 'auto'), { ok: true, value: 1234.5 });
  assert.deepEqual(parseDraft('1,234.5', DEC, 'auto'), { ok: true, value: 1234.5 });
});

test('integer, min and decimals rules reject with a reason', () => {
  const frac = parseDraft('1,5', NUM, 'id-ID');
  assert.deepEqual(frac, { ok: false, reason: 'Harus bilangan bulat' });
  assert.deepEqual(parseDraft('-3', NUM, 'id-ID'), { ok: false, reason: 'Minimal 0' });
  assert.deepEqual(parseDraft('1,23', DEC, 'id-ID'), { ok: true, value: 1.23 });
  assert.deepEqual(parseDraft('1,234', DEC, 'id-ID'), { ok: false, reason: 'Maksimal 2 angka desimal' });
  assert.deepEqual(parseDraft('1,2345', DEC, 'id-ID'), { ok: false, reason: 'Maksimal 2 angka desimal' });
});

test('regression: -0 becomes 0, over-long numbers are refused, numeric strings in number columns are numbers', () => {
  const neg0 = parseNumberText('-0', 'en-US');
  assert.equal(neg0.ok && Object.is(neg0.value, 0), true);
  assert.equal(Intl.NumberFormat('id-ID').format(-0), '-0', 'the display bug the fix prevents');
  assert.deepEqual(parseDraft('1234567890123456789', NUM, 'id-ID'), { ok: false, reason: 'Angka terlalu panjang (maks 15 digit)' });
  assert.equal(normalizeCell('12.5', DEC), 12.5);
  assert.equal(normalizeCell('0', NUM), 0);
  assert.equal(normalizeCell('abc', NUM), 'abc');
  assert.equal(normalizeCell('7', TXT), '7', 'text columns keep strings');
});

test('regression: draft shown for editing round-trips through the typing locale', () => {
  // 0.125 must not come back as ambiguous: editing and copying use a concrete locale, never 'auto'.
  assert.equal(formatDraft(0.125, 'id-ID'), '0,125');
  const PLAIN: ColumnSpec = { key: 'p', label: 'P', type: 'number' };
  assert.deepEqual(parseDraft(formatDraft(0.125, 'id-ID'), PLAIN, 'id-ID'), { ok: true, value: 0.125 });
  assert.equal(detectLocale('0,125'), 'ambiguous', 'auto cannot read a 3-decimal value, so the grid must not use auto to edit');
});

test('text and select columns', () => {
  assert.deepEqual(parseDraft('  ab  ', TXT), { ok: true, value: 'ab' });
  assert.deepEqual(parseDraft('abcdef', TXT), { ok: false, reason: 'Maksimal 5 karakter' });
  assert.deepEqual(parseDraft('Pillow', SEL), { ok: true, value: 'PILLOW' });
  assert.deepEqual(parseDraft('CUP', SEL), { ok: true, value: 'CUP' });
  assert.deepEqual(parseDraft('BOX', SEL), { ok: false, reason: 'Pilihan tidak dikenal' });
  assert.equal(formatDisplay('CUP', SEL), 'Cup');
});

test('TSV parsing: quotes, doubled quotes, CRLF, newline inside quotes, trailing newline', () => {
  assert.deepEqual(parseTsv('a\tb\r\nc\td\r\n'), [['a', 'b'], ['c', 'd']]);
  assert.deepEqual(parseTsv('"x\ty"\t2\n'), [['x\ty', '2']]);
  assert.deepEqual(parseTsv('"line1\nline2"\t3'), [['line1\nline2', '3']]);
  assert.deepEqual(parseTsv('"say ""hi"""\t'), [['say "hi"', '']]);
  assert.deepEqual(parseTsv('1\t\t3'), [['1', '', '3']]);
  assert.deepEqual(parseTsv(''), []);
});

test('serializeTsv round-trips through parseTsv', () => {
  const rows = [['a\tb', 'say "hi"'], ['line1\nline2', '']];
  assert.deepEqual(parseTsv(serializeTsv(rows)), rows);
});

test('paste applies locale numbers, rejects text in a number column and keeps the old value', () => {
  const data = [{ volume: 5 }, { volume: null }];
  const grid = makeGrid(data, [NUM]);
  const plan = planPaste(grid, { r: 0, c: 0 }, [['1.234'], ['abc']], { maxRows: 500, mode: 'id-ID', canAppend: false });
  assert.deepEqual(plan.changes, [{ rowIndex: 0, colKey: 'volume', prev: 5, next: 1234 }]);
  assert.equal(plan.rejected.length, 1);
  assert.equal(plan.rejected[0].rowIndex, 1);
  assert.equal(plan.clipped, false);
});

test('paste: empty TSV cell becomes null, not 0; unchanged values are not planned', () => {
  const grid = makeGrid([{ volume: 0 }, { volume: 7 }], [NUM]);
  const plan = planPaste(grid, { r: 0, c: 0 }, [[''], ['7']], { maxRows: 500, mode: 'id-ID', canAppend: false });
  assert.deepEqual(plan.changes, [{ rowIndex: 0, colKey: 'volume', prev: 0, next: null }]);
  assert.equal(plan.rejected.length, 0);
});

test('paste clips at the grid edges and past maxRows, and reports rows needed when appendable', () => {
  const grid = makeGrid([{ volume: 1 }, { volume: 2 }], [NUM, DEC]);
  const wide = planPaste(grid, { r: 0, c: 1 }, [['1,5', '9']], { maxRows: 500, mode: 'id-ID', canAppend: false });
  assert.equal(wide.clipped, true, 'second column is outside the grid');
  assert.deepEqual(wide.changes, [{ rowIndex: 0, colKey: 'ratio', prev: null, next: 1.5 }]);

  const tall = planPaste(grid, { r: 1, c: 0 }, [['3'], ['4'], ['5']], { maxRows: 500, mode: 'id-ID', canAppend: true });
  assert.equal(tall.clipped, true);
  assert.equal(tall.rowsNeeded, 2);
  assert.deepEqual(tall.changes, [{ rowIndex: 1, colKey: 'volume', prev: 2, next: 3 }]);

  const capped = planPaste(grid, { r: 0, c: 0 }, [['9'], ['8'], ['7']], { maxRows: 2, mode: 'id-ID', canAppend: false });
  assert.equal(capped.clipped, true);
  assert.equal(capped.changes.length, 2);
});

test('paste into a locked cell is rejected and the value stays', () => {
  const grid = makeGrid([{ volume: 4 }], [NUM], ['0:volume']);
  const plan = planPaste(grid, { r: 0, c: 0 }, [['9']], { maxRows: 500, mode: 'id-ID', canAppend: false });
  assert.deepEqual(plan.changes, []);
  assert.deepEqual(plan.rejected, [{ rowIndex: 0, colKey: 'volume', reason: 'Sel terkunci' }]);
});

test('fill down copies the top row into editable cells below, skipping locked cells', () => {
  const grid = makeGrid([{ volume: 3 }, { volume: null }, { volume: 8 }], [NUM], ['1:volume']);
  const range = normalizeRange({ r: 0, c: 0 }, { r: 2, c: 0 });
  const edits = planFill(grid, range);
  assert.deepEqual(edits, [{ rowIndex: 2, colKey: 'volume', prev: 8, next: 3 }]);
});

test('clear sets non-empty editable cells to null, never to 0', () => {
  const grid = makeGrid([{ volume: 0 }, { volume: 2 }, { volume: null }], [NUM]);
  const edits = planClear(grid, normalizeRange({ r: 0, c: 0 }, { r: 2, c: 0 }));
  assert.deepEqual(edits, [
    { rowIndex: 0, colKey: 'volume', prev: 0, next: null },
    { rowIndex: 1, colKey: 'volume', prev: 2, next: null },
  ]);
});

test('undo and redo: one entry per action, redo cleared by a new action, limit honoured', () => {
  const paste: CellChange<string>[] = [
    { rowKey: 'a', colKey: 'volume', prev: 1, next: 10 },
    { rowKey: 'b', colKey: 'volume', prev: null, next: 20 },
  ];
  let h = recordHistory(createHistory<string>(2), paste);
  const u = undoHistory(h);
  assert.deepEqual(u.batch, [
    { rowKey: 'b', colKey: 'volume', prev: 20, next: null },
    { rowKey: 'a', colKey: 'volume', prev: 10, next: 1 },
  ]);
  h = u.history;
  const r = redoHistory(h);
  assert.deepEqual(r.batch, paste);
  h = recordHistory(undoHistory(recordHistory(h, paste)).history, [{ rowKey: 'c', colKey: 'volume', prev: 0, next: 5 }]);
  assert.equal(redoHistory(h).batch, null, 'a new action clears redo');
  h = recordHistory(h, [{ rowKey: 'd', colKey: 'volume', prev: 0, next: 1 }]);
  h = recordHistory(h, [{ rowKey: 'e', colKey: 'volume', prev: 0, next: 1 }]);
  assert.equal(h.past.length, 2, 'history keeps at most the limit');
  assert.equal(recordHistory(createHistory<string>(0), paste).past.length, 0, 'limit 0 records nothing');
});

test('cursor movement: arrows clamp, Home/End, Ctrl+Home/End, PageUp/PageDown, Tab wraps to next row', () => {
  const shape = { rows: 30, cols: 4 };
  assert.deepEqual(moveCursor({ r: 0, c: 0 }, 'ArrowUp', shape), { r: 0, c: 0 });
  assert.deepEqual(moveCursor({ r: 0, c: 3 }, 'ArrowRight', shape), { r: 0, c: 3 });
  assert.deepEqual(moveCursor({ r: 5, c: 2 }, 'End', shape), { r: 5, c: 3 });
  assert.deepEqual(moveCursor({ r: 5, c: 2 }, 'End', shape, { ctrl: true }), { r: 29, c: 3 });
  assert.deepEqual(moveCursor({ r: 5, c: 2 }, 'Home', shape, { ctrl: true }), { r: 0, c: 0 });
  assert.deepEqual(moveCursor({ r: 5, c: 2 }, 'PageDown', shape), { r: 15, c: 2 });
  assert.deepEqual(moveCursor({ r: 5, c: 2 }, 'PageUp', shape), { r: 0, c: 2 });
  assert.equal(moveCursor({ r: 0, c: 0 }, 'a', shape), null);
  assert.deepEqual(nextTab({ r: 2, c: 3 }, false, shape), { r: 3, c: 0 });
  assert.deepEqual(nextTab({ r: 3, c: 0 }, true, shape), { r: 2, c: 3 });
  assert.deepEqual(nextTab({ r: 29, c: 3 }, false, shape), { r: 29, c: 3 });
});

test('range helpers and TSV export of a range', () => {
  assert.deepEqual(normalizeRange({ r: 4, c: 2 }, { r: 1, c: 3 }), { r1: 1, r2: 4, c1: 2, c2: 3 });
  const grid = makeGrid([{ volume: 0, ratio: null }, { volume: null, ratio: 1.5 }], [NUM, DEC]);
  assert.equal(rangeToTsv(grid, { r1: 0, r2: 1, c1: 0, c2: 1 }, 'id-ID'), '0\t\n\t1,5');
});

test('round 2: data -0 is 0, long numeric data strings are kept, display never shows 15+ noise digits', () => {
  assert.equal(Object.is(normalizeValue(-0), 0), true);
  assert.equal(Object.is(normalizeCell(-0, NUM), 0), true);
  assert.equal(normalizeCell('1234567890123456789', NUM), '1234567890123456789', 'kept as text, not rounded');
  assert.equal(formatDraft(0.1 + 0.2, 'id-ID'), '0,3', 'shown with 15 significant digits so the value can stay as it is');
  assert.equal(formatDisplay(0.1 + 0.2, { key: 'p', label: 'P', type: 'number' }), '0,3');
});

test('round 2: paste with auto resolves one locale per block and refuses a mixed block', () => {
  const grid = makeGrid([{ volume: null }, { volume: null }, { volume: null }], [NUM]);
  const mixed = planPaste(grid, { r: 0, c: 0 }, [['1,5'], ['2.5']], { maxRows: 500, mode: 'auto', canAppend: false });
  assert.deepEqual(mixed.changes, []);
  assert.equal(mixed.rejected.length, 2);
  assert.match(mixed.rejected[0].reason, /ambigu atau campur/);

  const decGrid = makeGrid([{ ratio: null }, { ratio: null }], [DEC]);
  const consistent = planPaste(decGrid, { r: 0, c: 0 }, [['1.234,5'], ['2,5']], { maxRows: 500, mode: 'auto', canAppend: false });
  assert.deepEqual(consistent.changes.map((c) => c.next), [1234.5, 2.5], 'id-ID block: both cells read with the same locale');

  const plainBlock = planPaste(grid, { r: 0, c: 0 }, [['12'], ['7']], { maxRows: 500, mode: 'auto', canAppend: false });
  assert.deepEqual(plainBlock.changes.map((c) => c.next), [12, 7]);
  assert.equal(resolveBlockLocale(['1,234']), 'ambiguous');
  assert.equal(resolveBlockLocale(['1.234,5', '3.000']), 'ambiguous', 'a lone 3-digit group after one dot is ambiguous even in a block that names id-ID');
  assert.equal(resolveBlockLocale(['1.234,5', '2,5']), 'id-ID');
});

test('round 3: trailing fractional zeros do not count as digits; 1e15 still refused as over 15 digits', () => {
  assert.equal(normalizeCell('12.5000000000000000', { key: 'v', label: 'V', type: 'number' }), 12.5);
  assert.deepEqual(parseDraft('1000000000000000', NUM, 'id-ID'), { ok: false, reason: 'Angka terlalu panjang (maks 15 digit)' });
});

test('round 3: auto paste ignores non-numeric cells when it picks the locale, and only rejects those as numbers', () => {
  const grid = makeGrid([{ ratio: null }, { ratio: null }], [DEC]);
  const plan = planPaste(grid, { r: 0, c: 0 }, [['12,5'], ['N/A 2.5']], { maxRows: 500, mode: 'auto', canAppend: false });
  assert.deepEqual(plan.changes, [{ rowIndex: 0, colKey: 'ratio', prev: null, next: 12.5 }], 'the valid cell is applied');
  assert.equal(plan.rejected.length, 1);
  assert.match(plan.rejected[0].reason, /Format angka tidak valid/, 'the text cell gets its own format reason, not the block reason');
});

test('round 3: samples skip rows outside the grid and locked cells', () => {
  const grid = makeGrid([{ ratio: null }], [DEC], ['0:ratio']);
  // row 0 is locked, row 1 is outside the grid: their ambiguous values must not decide the block
  const plan = planPaste(grid, { r: 0, c: 0 }, [['1,234'], ['2.000']], { maxRows: 500, mode: 'auto', canAppend: false });
  assert.deepEqual(plan.changes, []);
  assert.equal(plan.rejected[0].reason, 'Sel terkunci');
  assert.equal(resolveBlockLocale(['12,5']), 'id-ID');
});

test('phase 2: dates parse from dd/mm/yyyy and yyyy-mm-dd, refuse days that do not exist, and show as dd/mm/yyyy', () => {
  assert.deepEqual(parseDate('05/03/2026'), { ok: true, value: '2026-03-05' });
  assert.deepEqual(parseDate('2026-03-05'), { ok: true, value: '2026-03-05' });
  assert.deepEqual(parseDate('29/02/2026'), { ok: false, reason: 'Tanggal tidak ada' });
  assert.deepEqual(parseDate('29/02/2028'), { ok: true, value: '2028-02-29' });
  assert.equal(parseDate('2026/03/05').ok, false);
  assert.equal(formatDate('2026-03-05'), '05/03/2026');
  assert.equal(formatDate('bukan tanggal'), 'bukan tanggal');
});

test('phase 2: date columns respect min and max and draft round trip', () => {
  const DATE: ColumnSpec = { key: 'tgl', label: 'Tanggal', type: 'date', minDate: '2026-01-01', maxDate: '2026-12-31' };
  assert.deepEqual(parseDraft('01/06/2026', DATE), { ok: true, value: '2026-06-01' });
  assert.deepEqual(parseDraft('31/12/2025', DATE), { ok: false, reason: 'Paling awal 01/01/2026' });
  assert.deepEqual(parseDraft('01/01/2027', DATE), { ok: false, reason: 'Paling akhir 31/12/2026' });
  assert.equal(parseDraft('', DATE).ok && parseDraft('', DATE).value, null);
  assert.equal(formatDraft('2026-06-01', 'id-ID', DATE), '01/06/2026');
  assert.equal(formatDisplay('2026-06-01', DATE), '01/06/2026');
  assert.deepEqual(parseDraft(formatDraft('2026-06-01', 'id-ID', DATE), DATE), { ok: true, value: '2026-06-01' });
});

test('phase 2: fill handle copies the first row of the selection down to the target row, skipping locked cells and the selection itself', () => {
  const grid = makeGrid([{ volume: 5 }, { volume: 1 }, { volume: 2 }, { volume: 3 }], [NUM], ['2:volume']);
  const range = normalizeRange({ r: 0, c: 0 }, { r: 1, c: 0 });
  const edits = planFillTo(grid, range, 3);
  assert.deepEqual(edits, [{ rowIndex: 3, colKey: 'volume', prev: 3, next: 5 }], 'row 2 is locked; rows 0 and 1 are the selection');
  assert.deepEqual(planFillTo(grid, range, 1), [], 'target inside the selection does nothing');
});

test('phase 2: paste column mapping puts block columns on the grid columns named by key', () => {
  const grid = makeGrid([{ volume: null, ratio: null }], [NUM, DEC, TXT]);
  // block has ratio first, then volume; columnMap gives the grid index for each block column
  const plan = planPaste(grid, { r: 0, c: 0 }, [['2,5', '7']], { maxRows: 500, mode: 'id-ID', canAppend: false, columnMap: [1, 0] });
  assert.deepEqual(plan.changes.map((c) => [c.colKey, c.next]), [['ratio', 2.5], ['volume', 7]]);
  const skip = planPaste(grid, { r: 0, c: 0 }, [['9', '7']], { maxRows: 500, mode: 'id-ID', canAppend: false, columnMap: [-1, 0] });
  assert.deepEqual(skip.changes.map((c) => c.colKey), ['volume'], '-1 skips the block column');
});

test('phase 3 leftover: a header row is found by labels, and a data row is not mistaken for one', () => {
  const labels = ['SKU', 'Volume (packs)', 'Rasio'];
  assert.deepEqual(detectHeaderRow([['rasio', 'sku', 'Volume (packs)'], ['1,5', 'A', '2']], labels), [2, 0, 1]);
  assert.equal(detectHeaderRow([['A', '2', 'x']], labels), null);
  assert.deepEqual(detectHeaderRow([['SKU', 'Lainnya'], ['A', '2']], labels), [0, -1], 'one of two matches is half: header');
  assert.equal(detectHeaderRow([], labels), null);
});
