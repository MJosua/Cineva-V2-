# APP MAP — 1.Frontend/packages/sheet-grid

*Auto-generated 2026-11-30T07:50:49.956Z by `node "3.Knowledge/index_app_map.js" 1.Frontend/packages/sheet-grid`. Do not edit by hand.*

- **Package:** @hots/sheet-grid · **Type:** react
- **npm scripts:** test
- **Indexed files:** 4 · changed this run: 4
- **Changed this run:** `src/index.ts`, `src/model.ts`, `src/sheet-grid.css`, `src/SheetGrid.tsx`

Legend: **bold** = `@purpose` · `exp` exports · `cmp` components · `rt` routes · `ep` endpoints defined · `api` API calls · `db` tables

## Files by folder

### src/
- `index.ts` (9L) — **Public entry of the candidate @hots/sheet-grid: SheetGrid component, its feature/profile types and the pure model used by its tests.** · exp: SheetGrid, resolveFeatures
- `model.ts` (578L) — **Pure sheet-grid model (candidate): typed cell parsing where null is never 0, TSV parse and serialise, paste/fill/clear planning, cursor navigation and a one-step-per-action undo history. No React, no ** · exp: CellValue, CellType, LocaleMode, MarkerSeverity, CellMarker, ParseResult, +38
- `sheet-grid.css` (319L)
- `SheetGrid.tsx` (759L) — **Candidate SheetGrid: controlled input grid over typed cells (null is never 0) with keyboard navigation, per-cell and per-row status, and opt-in Excel features (range, TSV copy/paste, fill down, undo) ** · exp: SheetProfile, ChangeSource, SheetFeatures, SheetColumn, PasteReport, SheetGridProps, +2 · cmp: DEFAULT_SKELETON_ROWS, DEFAULT_PASTE_ROWS, MARKER_PX
