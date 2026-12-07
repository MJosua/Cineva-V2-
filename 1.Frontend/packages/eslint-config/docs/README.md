---
app: @hots/eslint-config
purpose: Shared package @hots/eslint-config: workspace lint rules (max-lines 1000, no eval, string-built SQL warning, no localStorage tokens)
domain: Shared Platform
owner: iod.it
status: active
base: -
port: -
api_prefix: -
owns_tables: []
reads_tables: []
writes_tables: []  # shared tables this app also writes
emits: []
listens: []
depends_on: []
must_not: ["write:*"]
---

# @hots/eslint-config

Shared ESLint 9 flat-config rules that enforce the HOTS standards mechanically.

- **Version:** 0.3.0 · **Standards:** shared-platform 09 (file size) and 11 (security, SQL, no eval)

## Usage
```js
// eslint.config.js
import hots from '@hots/eslint-config';
export default [...hots.base, ...hots.react];   // frontend program
export default [...hots.base, ...hots.node];    // backend (CommonJS)
```
Language plugins (typescript-eslint, react-hooks) stay in the program.

## Rules
| Rule | Level | Why |
|---|---|---|
| `max-lines` 1000 | error | file-size standard (09) |
| `max-lines-per-function` 150 | warn | split into parts / use-cases |
| `no-eval`, `no-implied-eval`, `no-new-func` | error | no code execution from data (Event cssParser lesson) |
| `no-restricted-syntax` string-built SQL | warn | parameterized SQL only (E-Order SQL-injection lesson); identifier interpolation from an allow-list → disable with a reason |
| `no-restricted-properties` `localStorage.setItem` (jsx/tsx) | error | tokens only in httpOnly cookies; use `createAppStorage` |
| `no-console` (warn/error allowed), `eqeqeq`, `prefer-const`, `no-var` | warn/error | hygiene |

## Design-system fragment `designSystem` (0.3.0, opt-in, warn only)
Flags in JSX: (a) hue utilities in `className` (`bg|text|border|ring|from|to|via|fill|stroke|divide|outline|decoration|accent|caret|shadow` + `red..rose` + 2-3 digits), (b) `text-[Npx]` with N < 12, (c) raw `<button>` / `<table>` elements. Also exported: `DESIGN_SYSTEM_SELECTORS` (array for `no-restricted-syntax`), `HUE_UTILITY_SRC`, `TINY_TEXT_SRC`.
```js
import hots from '@hots/eslint-config';
export default [...hots.base, ...hots.react,
  { files: ['src/pages/**/*.tsx', 'src/components/**/*.tsx'], ignores: ['src/components/ui/**'],
    rules: { 'no-restricted-syntax': ['warn', ...hots.DESIGN_SYSTEM_SELECTORS] } }];
// or simply spread hots.designSystem (applies to every **/*.{jsx,tsx} of the program)
```
A later `no-restricted-syntax` entry replaces an earlier one for the same files (ESLint flat config), so give it its own `files` globs, or merge the arrays (`hots.base` already carries SQL selectors). HOTS wires it in `1.Frontend/HOTS/eslint.config.js` for `src/pages|components|widgets` (excluding `components/ui`, `components/ui-kit`). Ratchet counts: `node 3.Knowledge\harness\design_ratchet.js --check`.

## Verified (2026-10-06)
Sample with string-built SQL + `eval` + `new Function` → 2 errors, 1 warning; parameterized query → clean. `transaction-kit` and `calc-kit` sources → clean (identifier interpolation annotated).
