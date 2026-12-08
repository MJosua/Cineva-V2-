# Page engine API

All entries below are active since 0.2.0 unless marked otherwise.

| Export / prop | Type | Default | Since | Status |
|---|---|---|---|---|
| Root: `validatePageDocument` | unknown, optional `{ registry }` → validation result | — | 0.2.0 (registry option 0.3.0) | active |
| Root: `buildSubmission` | (doc, values by node id) → `{ answers, issues }` | — | 0.4.0 | active |
| `./react`: `inputPageBlocks` | `text-input`, `textarea` (opt-in) | not in builtins | 0.4.0 | active |
| `PageRuntime.values`, `onInputChange` | answers by node id, host-owned | — | 0.4.0 | active |
| Root: `listInputNodes` | document → input nodes (`id`, `name`, `type`, `path`) | — | 0.3.0 | active |
| Root: node `kind`, `name`, `schemaVersion` | optional node fields | absent | 0.3.0 | active |
| Root: `readDataPath`, `resolveNodeProps` | safe data binding helpers | — | 0.2.0 | active |
| Root: `pageLayoutStyle`, `resolvePageLayout` | layout helpers | — | 0.2.0 | active |
| Root: `isPageNodeVisible`, `safePageUrl` | visibility / URL helpers | — | 0.2.0 | active |
| Root: responsive layout and CSS parser exports | legacy utilities | unchanged | 0.1.0 | active |
| `./react`: `createPageRegistry(definitions?)` | definitions → PageRegistry | built-in blocks | 0.2.0 | active |
| `registerBlock(definition, options?)` | fluent registry method | replace: false | 0.2.0 | active |
| `PageRenderer.document` | PageDocument | required | 0.2.0 | active |
| `PageRenderer.registry` | PageRegistry | built-in registry | 0.2.0 | active |
| `PageRenderer.runtime` | PageRuntime | empty context | 0.2.0 | active |
| `PageRenderer.viewport` | desktop / tablet / mobile | window width after mount; desktop on SSR | 0.2.0 | active |
| `PageRenderer.mode` | runtime / editor | runtime | 0.2.0 | active |
| `PageRenderer.selectedId` | string | none | 0.2.0 | active |
| `PageRenderer.onSelect` | ({node,path}) → void | none | 0.2.0 | active |
| `PageRenderer.renderUnknown` | node → ReactNode | status placeholder | 0.2.0 | active |
| `./adapters/dynamic-form`: `createDynamicFormBlock` | trusted map of DynamicFormProps → definition | required | 0.2.0 | active |

`PageRuntime`: optional `data`, `permissions`, `now` (epoch ms), `widgets`, `onAction`, `onError`. The renderer performs no fetching, authorization or persistence. Async action failures are passed to `onError`; error UI/retry belongs to the host. Link navigation is suppressed in editor mode. Form submission remains the host's existing transaction-backed service.

`PageLayout` supports `display`, `columns` (1–12), `direction`, `gap`, `padding`, `margin`, `width`, `maxWidth`, `minHeight`, `alignItems`, `justifyContent`, `gridColumn`, `gridRow`, `order`, `backgroundColor`, `color`, `borderRadius`, `textAlign`. Numeric lengths use React CSS pixel behavior. `columns` takes precedence over display and defines equal-width grid tracks. All other keys are ignored by the renderer.

Page and node properties are defined in `src/document.ts`; React/plugin contracts in `src/react/types.ts`. Layout values are presentation only. The renderer does not constrain custom plugin implementations or rewrite their internal layout.
