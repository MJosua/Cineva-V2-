/**
 * @purpose Shared ESLint 9 flat-config rules for new programs and packages: file size, no eval, SQL and token hygiene, plus S18 drag-and-drop import warning (react fragment) and the opt-in warn-only designSystem fragment (hue utilities, text under 12px, raw button/table).
 * @hots/eslint-config — shared lint rules for new programs and shared packages (ESLint 9 flat config).
 * Standard: 3.Knowledge/domains/shared-platform/09_code_structure_standard.md (file size) and
 * 11_backend_design_principles.md (security, SQL, no eval).
 *
 * Usage (eslint.config.js of a program):
 *   import hots from '@hots/eslint-config';
 *   export default [...hots.base, ...hots.react];   // frontend
 *   export default [...hots.base, ...hots.node];    // backend (CommonJS)
 * Language plugins (typescript-eslint, react-hooks) stay in the program; this file only adds HOTS rules.
 */

/** Template literals that look like SQL and interpolate values → use parameters (`?` / `$1`). */
const STRING_BUILT_SQL =
  'TemplateLiteral[expressions.length>0] > TemplateElement[value.raw=/\\b(SELECT|INSERT\\s+INTO|UPDATE|DELETE\\s+FROM|WHERE)\\b/i]';

/** 0.2.0 (perf standard P5): `SELECT *` in a string/template literal → select only the columns the caller needs. */
const SELECT_STAR_LITERAL = 'Literal[value=/\\bSELECT\\s+\\*\\s+FROM\\b/i]';
const SELECT_STAR_TEMPLATE = 'TemplateElement[value.raw=/\\bSELECT\\s+\\*\\s+FROM\\b/i]';

const base = [
  {
    name: 'hots/base',
    rules: {
      // 09 §1: hard limit per file, warn on long functions (split into parts / use-cases).
      'max-lines': ['error', { max: 1000, skipBlankLines: false, skipComments: false }],
      'max-lines-per-function': ['warn', { max: 150, skipBlankLines: true, skipComments: true }],
      // 11 §5: no code execution from data.
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      // 11 §4: SQL must be parameterized. Identifier interpolation (validated table names) may be disabled
      // per line with a justification comment: // eslint-disable-next-line no-restricted-syntax -- table from allow-list
      'no-restricted-syntax': [
        'warn',
        { selector: STRING_BUILT_SQL, message: 'Possible string-built SQL: pass values as parameters (? / $1). Identifiers only from an allow-list.' },
        { selector: SELECT_STAR_LITERAL, message: 'SELECT * reads unused columns: list the columns you need (perf standard P5).' },
        { selector: SELECT_STAR_TEMPLATE, message: 'SELECT * reads unused columns: list the columns you need (perf standard P5).' },
      ],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'smart'],
      'prefer-const': 'error',
      'no-var': 'error',
    },
  },
];

const react = [
  {
    name: 'hots/react',
    files: ['**/*.{jsx,tsx}'],
    rules: {
      // 11 §5 output: no raw HTML from data (sanitize with DOMPurify first, then disable per line with a reason).
      // 0.5.0 (S18): drag-and-drop goes through @hots/sortable (@dnd-kit); pangea / react-beautiful-dnd are frozen. Warn only so existing screens keep building.
      'no-restricted-imports': ['warn', { paths: [{ name: '@hello-pangea/dnd', message: 'S18: use @hots/sortable (docs/DND_STANDARD.md). @hello-pangea/dnd is frozen, no new imports.' }, { name: 'react-beautiful-dnd', message: 'S18: use @hots/sortable (docs/DND_STANDARD.md). react-beautiful-dnd is unmaintained and frozen.' }] }],
      'no-restricted-properties': ['error', { object: 'localStorage', property: 'setItem', message: 'Use @hots/app-core createAppStorage (non-secret, prefixed keys only); tokens live in httpOnly cookies.' }],
    },
  },
];

const node = [
  {
    name: 'hots/node',
    files: ['**/*.{js,cjs,mjs}'],
    rules: {
      'no-process-exit': 'off',
      'no-sync': 'off',
    },
  },
];

/**
 * 0.3.0 (design-system ratchet, Layer C of hots_design_system_single_source_2026_11_11): warn-only rules for JSX.
 * Opt-in: spread `designSystem` AFTER the program config, scoped to pages/components/widgets in the program's eslint.config.js.
 * Note: a later `no-restricted-syntax` entry replaces an earlier one for the same files, so scope it to its own `files` globs.
 */
const HUE_UTILITY_SRC =
  '\\b(bg|text|border|ring|from|to|via|fill|stroke|divide|outline|decoration|accent|caret|shadow)-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|gray|slate|zinc|neutral|stone)-\\d{2,3}\\b';
const TINY_TEXT_SRC = 'text-\\[([0-9]|1[01])(\\.[0-9]+)?px\\]';
const HUE_MSG = 'Design system: use a token (bg-primary, status tones from @hots/ui-kit) instead of a hue.';
const TINY_MSG = 'Design system: text floor is 12px (text-[Npx] with N < 12 is not allowed).';
// 0.4.0 (S16 motion): transitions and loops must come from the motion tokens (@hots/ui-kit motion.css), never Tailwind literals.
const MOTION_SRC = '\\b(transition-all|duration-(\\d{2,4}|\\[[^\\]]+\\])|animate-(pulse|bounce|ping))';
const MOTION_MSG = 'S16 motion: use `transition`, `duration-(--hots-dur-*)` and `hots-pulse` (tokens from @hots/ui-kit/motion.css), not transition-all / duration-N / animate-pulse|bounce|ping.';
const DESIGN_SYSTEM_SELECTORS = [
  { selector: `JSXAttribute[name.name='className'] Literal[value=/${MOTION_SRC}/]`, message: MOTION_MSG },
  { selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=/${MOTION_SRC}/]`, message: MOTION_MSG },
  { selector: `JSXAttribute[name.name='className'] Literal[value=/${HUE_UTILITY_SRC}/]`, message: HUE_MSG },
  { selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=/${HUE_UTILITY_SRC}/]`, message: HUE_MSG },
  { selector: `JSXAttribute[name.name='className'] Literal[value=/${TINY_TEXT_SRC}/]`, message: TINY_MSG },
  { selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=/${TINY_TEXT_SRC}/]`, message: TINY_MSG },
  { selector: "JSXOpeningElement[name.name='button']", message: 'Design system: raw <button>; use Button / IconButton (@hots/ui-kit).' },
  { selector: "JSXOpeningElement[name.name='table']", message: 'Design system: raw <table>; use AdminTable (@hots/ui-kit).' },
];

const designSystem = [
  {
    name: 'hots/design-system',
    files: ['**/*.{jsx,tsx}'],
    rules: { 'no-restricted-syntax': ['warn', ...DESIGN_SYSTEM_SELECTORS] },
  },
];

export default { base, react, node, designSystem, DESIGN_SYSTEM_SELECTORS, HUE_UTILITY_SRC, TINY_TEXT_SRC, MOTION_SRC, STRING_BUILT_SQL, SELECT_STAR_LITERAL, SELECT_STAR_TEMPLATE };
export { base, react, node, designSystem, DESIGN_SYSTEM_SELECTORS, HUE_UTILITY_SRC, TINY_TEXT_SRC, MOTION_SRC, STRING_BUILT_SQL, SELECT_STAR_LITERAL, SELECT_STAR_TEMPLATE };
