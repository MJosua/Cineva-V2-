# Changelog

## 0.1.0 (candidate, 2026-11-23, local, not deployed)
- New candidate package `@hots/sheet-grid` (not consumed by any app).
- Pure model: typed number/text/select cells, `null` distinct from `0`, locale-aware number parsing (`id-ID`, `en-US`, `auto` without guessing ambiguous `1,234`), TSV parse and serialise, paste/fill/clear planning, cursor movement, one-step-per-action undo history.
- `SheetGrid` component: keyboard navigation, per-cell and per-row markers, dirty/locked state, skeleton and empty state; `profile` `basic` (default) and `excel`; features `edit`, `selectRange`, `clipboard`, `fillDown`, `undo` as opt-in.
- Plain CSS `sheet-grid.css` with `--hots-*` tokens and fallbacks; reduced motion turns off all motion.
- Review round 1 fixes (2026-11-23): Ctrl+Home/End; auto locale not used for typing/copy; blur with invalid draft keeps text in notice; aria-invalid only from the edited cell; visible "Diubah" text for dirty; numeric strings in number columns become numbers; undo skips cells changed from outside; -0 -> 0; >15 digits refused; sticky marker column.
- Tests: `node --test test/model.test.ts` (27 tests).
- Review round 2 fixes (2026-11-23): undo skips locked cells; 15-digit refusal limited to typed or pasted text (data is kept, displayed to 15 significant digits); -0 from data becomes 0; auto locale resolved once per pasted block, mixed or ambiguous blocks rejected; Enter on an unchanged cell does not rewrite the value.
- Review round 3 fixes (2026-11-23, last round): significant digits ignore trailing fractional zeros; auto locale samples only numeric-looking cells that would be applied; enter-on-unchanged compares trimmed text; README wording on rejection and undo corrected.

## 0.2.0 (candidate, 2026-11-23, local, not deployed): phase 2
- New cell type `date` (dd/mm/yyyy or yyyy-mm-dd, stored as ISO yyyy-mm-dd; real days only; optional minDate/maxDate).
- Column width grip: pointer drag or Arrow keys (Shift = larger step), reported through `onColumnWidthChange`. Table cells use border-box so the width shown is the width set.
- Fill handle (`features.fillHandle`, default off): drag from the bottom-right of the selection; live preview of the target row; release applies one fill action; Esc cancels; Ctrl+D stays the keyboard path.
- Paste column mapping: `features.clipboard.columnKeys` maps block columns to grid columns by key; unknown keys are skipped.
- Tests: 27 unit tests. Browser harness: date entry and rejection, grip by keyboard, fill preview, Esc cancel, release.

## 0.3.0 (candidate, 2026-11-23, local, not deployed): phase 1 leftovers
- Row actions: optional onAddRow (button under the grid) and onRemoveRows (per-row Hapus; the first click asks for confirmation). The grid only proposes; the owner changes the rows. Removal is not undoable in the grid.
- Pinned columns: several leading columns can be pinned (pinned left); each one sticks after the previous ones. Offsets use numeric widths (string widths count as 160px), so give pinned columns numeric widths.
- Browser checks: second pinned column at 372px (marker 192px + SKU 180px), add row, two-step remove. Audit 320-1889 px: zero findings.

## 0.4.0 (2026-11-23, local, not deployed): moved to packages/sheet-grid
- Moved from packages/candidate/sheet-grid. No longer marked candidate.
- Paste: a title row is recognised by its labels and skipped; columns map by label, not position. Unknown labels are skipped and reported.
- Paste: rows beyond the last row are added through onAppendRows and the rest of the paste is applied when they exist. Nothing is cut.
- Paste over maxPasteRows (default 500) is cancelled whole, with a notice.
- Tests: 28 unit tests. Browser harness: header row, overflow append, over-limit cancel.
