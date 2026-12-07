---
app: "@hots/sheet-grid"
purpose: "candidate: typed input grid (SheetGrid). Cells hold number, text or select; null is never 0. Controlled: the grid proposes CellChange[] through onChange and writes no data."
domain: shared-platform
owner: "pemilik keputusan 2026-11-23 (belum ditetapkan pemilik paket)"
status: local (belum dikonsumsi aplikasi)
base: none (frontend package, consumed by no app yet)
port: none
api_prefix: none
owns_tables: []
reads_tables: []
emits: []
listens: []
depends_on: [react >=18, "3.Knowledge/domains/frontend/excel_like_grid_03_recommendation_and_plan_2026_11_23.md"]
must_not: ["write to any API or table", "copy table-engine source", "add a runtime dependency without approval", "treat 0 and null as the same value"]
---

# @hots/sheet-grid (0.4.0)

Status: local package, not consumed by any app yet (see [REGISTRY](../../../3.Knowledge/packages/REGISTRY.md)). Consumers are added per page; C4 applies.

## What it does (phase 1)
- Typed cells: `number` (id-ID / en-US / auto locale), `text` (maxLength), `select` (options by value or label).
- `null` is a first-class value. Empty or whitespace draft = `null`; `0` stays `0`; `format(null)` is `''`.
- Keyboard: arrows, Home/End, Ctrl+Home/End, PageUp/PageDown, Tab / Shift+Tab (wraps to next row), Enter (edit, then down), F2, Esc (cancel), Delete/Backspace (clear to null), typing a character starts edit.
- Status: per-cell `validate` markers (text, not colour only) with `aria-invalid` + `aria-describedby`; per-row `rowMarkers` in a marker column; `is-dirty` (shown as text "Diubah" too), `is-locked` from `cellState`; `readOnly` per column or per row.
- Excel-like features are opt-in: `profile="excel"` or single `features` keys. `basic` (default) attaches no copy/paste listener and has no undo or fill.
  - `clipboard`: TSV copy and paste; paste reads numbers with the locale mode; text in a number column is rejected; paste beyond the grid is clipped and reported.
  - `fillDown` (Ctrl+D), `undo` (Ctrl+Z / Ctrl+Y, one history entry per action, limit), `selectRange` (Shift+arrow / Shift+click).
- Loading: skeleton rows (`loadingSkeletonRows`, default 10) when there are no rows yet; rows stay dimmed during refresh; empty state is static text (S12).

## Locale rules
- `numberLocale: 'auto'` applies to **pasted blocks only**. The whole block gives one locale. Only cells that look like numbers and would be applied take part in that decision. If one of them is ambiguous on its own (`1,234`, `2.000`) or the cells disagree, **every number cell of the block is rejected**, not guessed. A text such as `N/A 2.5` is rejected with its own format reason.
- Typing and copy always use a concrete locale (id-ID unless set to en-US), because one value alone can be ambiguous under auto (`0,125`).
- Typed or pasted numbers with more than 15 significant digits are refused (trailing fractional zeros do not count, so `12.5000000000000000` is 12.5; `1000000000000000` is refused). Numeric data longer than that is kept as text rather than rounded. Values from data are shown with at most 15 significant digits, so `0.1 + 0.2` shows as `0,3`; pressing Enter on an unchanged cell does not rewrite the stored value.
- `-0` is stored as `0`.

## Undo and owner requirements
- Undo and redo change only cells that are still editable and still hold the value the step before them left there (for undo: the value the action set; for redo: the value undo restored). The rest is reported in the notice.
- **The owner must render the new `rows` before the next key press** (synchronous update, or an optimistic update that is applied immediately). If `onChange` saves asynchronously and the rows update only later, a second Ctrl+Z can compare against stale values and skip a valid change. This is a known limit of phase 1.

## Phase 2 (0.2.0)
- Date type: `{ type: "date", minDate, maxDate }`. Typed as dd/mm/yyyy or yyyy-mm-dd; stored as ISO; impossible days are refused.
- Column width: grip in each header. Pointer drag, or Arrow keys with the grip focused (Shift for a larger step). `onColumnWidthChange(key, width)` reports the width; the grid keeps its own width until the owner sets one.
- Fill handle (`features.fillHandle`, default off): a visible handle at the bottom-right of the selection (S13). Drag down: the target row is previewed in the notice, release applies one fill action, Esc cancels. Keyboard alternative: Ctrl+D.
- Paste column mapping: `features.clipboard.columnKeys` lists the grid column key for each column of the pasted block. The anchor column is then ignored; unknown keys are skipped. The mapping UI stays in the app.

## Row actions and pinned columns (0.3.0)
- onAddRow shows an Add row button under the grid. onRemoveRows is called after a second click on a row's Hapus button. The owner changes the data; the grid does not remove rows itself, and removal is not undoable in the grid.
- Several leading columns can be pinned (`pinned: 'left'`). Pinned columns must be the first ones. Offsets are computed from numeric widths.

## Not done yet (phase 3 and later)
- Virtualisation (phase 3, needs owner approval for a new dependency), lazy-loading of the clipboard/undo module, treegrid (phase 1b in table-engine, a shared-package change).
- Screen-reader run and browser keyboard tests are **not yet done**. The pure model is unit-tested (`npm test`, 20 tests); the component was checked in a browser harness outside the repo.

## Files
- `src/model.ts`: pure model (parse, format, TSV, paste/fill/clear planning, cursor, history). No React.
- `src/SheetGrid.tsx`: controlled React component.
- `src/sheet-grid.css`: plain CSS, `--hots-*` tokens with fallbacks, reduced motion off.
- `test/model.test.ts`: node:test unit tests for the core behaviour.

## Rules for consumers
- Pass `rows` already bounded by the list limit (S2). The grid does not fetch.
- Give the grid's container `min-width: 0` in a grid or flex layout. The component sets `contain: inline-size` itself.
- `onChange` may be called with several changes for one action (paste of many cells = one call = one undo step). Apply all of them in one state update.
- Keep the row key stable; undo addresses rows by `getRowKey`, not by index.
- Table-engine stays for report and browse tables. SheetGrid is for entering data.
