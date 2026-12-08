# Changelog — @hots/page-engine

Format: Keep a Changelog · Versioning: SemVer (pre-1.0: minor may break).

## [Unreleased]

## [0.4.0] - 2026-12-07
### Added (additive, default behaviour unchanged)
- `./react` exports `inputPageBlocks`: `text-input` and `textarea` (kind `input`, schemaVersion 1, per-type props validation). Not part of `builtinPageBlocks`; a host opts in by registering them.
- `PageRuntime.values` (answers keyed by input node id) and `PageRuntime.onInputChange(id, value)`. The host owns storage.
- Root `buildSubmission(doc, values)`: answers keyed by node id, unknown keys dropped, required answers checked. Renaming `name` never changes the key.
- Example page: `docs/examples/pilot-form-page.json`.
- Tests: 3 new cases (18/18 pass).

## [0.3.0] - 2026-12-07
### Added (additive, default behaviour unchanged)
- Optional node `kind` (`display`, `input`, `container`), `name` (display alias only) and `schemaVersion` (positive integer). Legacy nodes without these keys validate as before.
- Validation: `input` nodes need a stable `id`; invalid `kind`, `name` or `schemaVersion` are reported.
- `validatePageDocument(doc, { registry })`: optional registry lookup reports unknown block types and runs per-type `validateProps`. Without the option, behaviour is unchanged.
- `listInputNodes(doc)`: input nodes with `id`, `name`, `type` and `path` in document order, for the host submission contract.
- Block definitions may declare `kind`, `schemaVersion`, `validateProps` and `inspectorConfig` (data only; the package renders no inspector).
- Tests: 3 new cases in `3.Knowledge/scripts/page_engine/renderer.test.mjs` (15/15 pass).

### Fixed
- Page Studio demo embeds forms with an explicit demo-only presentation class: one card/title, aligned fields and actions, 24px field gaps, readable controls, and 16px mobile card insets.
- Scoped shell footer/heading/button styling so it does not leak into form actions. Shared dynamic-form source and standalone behavior remain unchanged.

## [0.2.0] - 2026-10-28
### Added
- Versioned JSON page contract, bounded runtime validation, safe path bindings and responsive grid/flex positioning.
- Optional `./react` renderer, instance-scoped component registry, built-in structural/content blocks, widget slots and client block error boundaries.
- Optional `./adapters/dynamic-form` embeds the existing form engine through trusted host definitions; editor previews are readOnly and suppress submit.
- Shared runtime/editor rendering, selection hooks, presentation visibility and injected named action/error callbacks.
- ESM/declaration build outputs, isolated visual demo and contract/render regression tests under `3.Knowledge/scripts/page_engine`.
- Existing root utility exports retained. No Event/HOTS app migration, database schema change or deployment.

## [0.1.0] - 2026-10-06
### Added
- Initial extraction (see README for source).
