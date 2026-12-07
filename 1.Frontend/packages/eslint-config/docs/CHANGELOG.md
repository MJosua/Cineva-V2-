# Changelog — @hots/eslint-config

Format: Keep a Changelog · Versioning: SemVer (pre-1.0: minor may break).

## [Unreleased]

## [0.5.0] - 2026-11-24
### Added
- S18: `react` fragment warns (`no-restricted-imports`) on `@hello-pangea/dnd` and `react-beautiful-dnd`; use `@hots/sortable`. Warn only, existing builds do not fail. See `packages/docs/DND_STANDARD.md`.

## [0.4.1] - 2026-11-11
### Changed
- Hue selector (`HUE_UTILITY_SRC`) also flags neutral greys (gray, slate, zinc, neutral, stone): use foreground, muted-foreground, muted, accent, border tokens.

## [0.4.0] - 2026-11-11
### Added
- S16 motion selector (warn-only) in `designSystem`: `transition-all`, literal `duration-N`, `animate-pulse|bounce|ping` in className; exports `MOTION_SRC`.

## [0.3.0] - 2026-11-11
### Added
- `designSystem` config fragment and `DESIGN_SYSTEM_SELECTORS` (warn only, opt-in): hue colour utilities in `className`, `text-[Npx]` below 12px, raw `<button>`/`<table>`. Exports `HUE_UTILITY_SRC`, `TINY_TEXT_SRC`. `base`/`react`/`node` unchanged.

## [0.2.0] - 2026-11-03
### Added
- `no-restricted-syntax` warnings for `SELECT * FROM` in string and template literals (perf standard P5: select only needed columns). `COUNT(*)` is not flagged. Exported selectors `SELECT_STAR_LITERAL`, `SELECT_STAR_TEMPLATE`. Warn only — existing builds do not fail.

## [0.1.0] - 2026-10-06
### Added
- Initial shared rules (see README).
