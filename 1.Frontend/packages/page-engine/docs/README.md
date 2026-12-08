---
app: @hots/page-engine
purpose: Shared JSON page contracts and React renderer for responsive blocks, injected forms and widgets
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
depends_on: ["@hots/dynamic-form (optional adapter)", "react (optional peer)", "react-dom (optional peer)"]
must_not: ["write:*"]
---

# @hots/page-engine

Version **0.2.0** provides a framework-independent page contract and an optional React renderer. Forms keep their existing engine; widgets and domain blocks are injected by the host. The package has no router, HTTP client, token storage, database access or automatic submission behavior.

## Build and try

```powershell
cd D:\Kantor\1.Frontend\packages\page-engine
npm.cmd ci --ignore-scripts
npm.cmd test
npm.cmd run demo
```

Open `http://127.0.0.1:5186/`. Select a block, edit text, change columns per viewport, reorder siblings, or toggle viewport visibility. **Try runtime** enables the real dynamic-form engine and named action callbacks. The demo does not save submissions or page edits. Advanced JSON is read-only inspection, not the main editing interface.

The demo consumes compiled package entry points. Rebuild after changing package source. `npm.cmd run build:demo` creates the isolated Vite application bundle; it does not deploy an app or alter existing Event/HOTS pages.

## Host integration

```tsx
import { PageRenderer, createPageRegistry } from '@hots/page-engine/react';
import { createDynamicFormBlock } from '@hots/page-engine/adapters/dynamic-form';
import '@hots/dynamic-form/styles.css';

const registry = createPageRegistry().registerBlock(createDynamicFormBlock({
  registration: {
    schema: existingFormSchema,
    onSubmit: values => existingSubmissionService(values),
  },
}), { replace: true });

<PageRenderer document={pageJson} registry={registry}
  runtime={{ data: pageData, widgets: { summary: SummaryWidget }, onAction: dispatchAllowedAction }} />
```

Construct registries outside render or memoize them. Dynamic-form is an optional peer and is imported only by the adapter subpath. React and React DOM are peers. The root import remains framework independent. ESM + declarations are emitted to `dist`; run `build` before consuming a local checkout. Optional peers must be installed by consumers of those subpaths. Applications remain responsible for their own design tokens and form CSS.

## JSON contract

```json
{
  "schema_version": 1,
  "type": "page",
  "children": [{
    "id": "main",
    "type": "section",
    "layout": { "columns": 2, "gap": 24 },
    "layoutByBreakpoint": { "mobile": { "columns": 1 } },
    "children": [
      { "id": "signup", "type": "form", "props": { "form_ref": "registration" } },
      { "id": "summary", "type": "widget", "props": { "widget_key": "summary" } }
    ]
  }]
}
```

Children order determines placement within CSS grid/flex. `gridColumn`/`gridRow` support explicit grid placement; `order` supports flex/grid ordering. Responsive layout cascades base → desktop → tablet → mobile. Breakpoints are mobile <768, tablet <1024, desktop ≥1024. Each node may have `hiddenByBreakpoint`; hiding is non-cascading. Always assign stable unique IDs in persisted/editor documents. Omitted IDs use the tree path and are unsuitable for retaining selection across reordering.

Bindings map props to own-property runtime data paths: `"bindings": { "text": "campaign.title" }`. Missing paths yield undefined. Visibility supports `data_path`, optional scalar `equals`, required `permissions`, and `show_from`/`hide_from` date strings (use an explicit timezone). Inject `runtime.now` for deterministic scheduled rendering. Visibility is presentation, not authorization; host APIs must enforce access and avoid sending unauthorized data.

## Components and extension

Built-ins: `section`, `row` (flex row), `column` (flex column), `spacer`, `text`, `heading`, `image`, `button`, `form` slot, and `widget` slot. Structural defaults can be overridden with layout JSON. Text is escaped; heading accepts levels 1–6. `image` uses `src` and `alt`. Button accepts `label` and either a safe `href` or `action_key` + `payload`. Action keys are dispatched to the host; host code must explicitly allow and authorize actions.

```tsx
registry.registerBlock({ type: 'campaign-summary', component: CampaignSummary });
// Component receives { node, props, runtime, viewport, mode, children }.
```

Registration is instance-scoped. Duplicate keys throw unless `{ replace: true }` is explicit. Widgets are trusted host components keyed by `runtime.widgets`; `form_ref` selects a trusted host-supplied `DynamicFormProps` definition. JSON cannot inject callbacks, upload handlers or API configuration. Widget/block implementers must respect `mode === 'editor'` and avoid network writes/side effects in editor mode. The dynamic-form adapter forces readOnly and suppresses its submit callback in editor mode.

The same `PageRenderer` is used for runtime and editor. Editor adds selection/focus outlines, keyboard Enter/Space selection and faded hidden nodes. `onSelect` returns node + tree path; the host owns updates and persistence. This release includes a demonstration inspector, not a reusable drag-and-drop editor or publishing service.

## Validation and failure behavior

`validatePageDocument(unknown)` returns `{ valid, issues }`. Maximum 32 nesting levels and 2000 nodes; unsupported versions, duplicate IDs, malformed bindings/visibility and cyclic input are rejected. Invalid documents render an alert. Unknown types and missing widget/form references render a status placeholder. Client-side block render errors are isolated with a boundary; updating the node reference resets it. Errors go to injected `runtime.onError` (connect to the app SSE/telemetry adapter); the package adds no console logs. React SSR errors still require host error handling because React boundaries do not catch server-render exceptions.

The new layout renderer uses an allowlist and does not accept raw HTML, arbitrary DOM props, executable expressions or URL CSS. Custom plugins are trusted application code and retain responsibility for sanitizing their content. No Event `CustomHTMLBlock` is copied.

## Compatibility

Legacy Event responsive/CSS utilities below keep their exports and behavior. Their prop format remains distinct from the new node-level `layout` contract. Existing Event block/theme/CMS schemas are not automatically converted. Event's Chakra blocks, coupon logic and CMS richtext require explicit host adapters or an audited migration. No existing app has been migrated or deployed by this release.

## Exports
| Export | Purpose |
|---|---|
| `resolveResponsiveProps(props, viewport)` | Desktop → tablet → mobile cascade of whitelisted layout keys + per-viewport hide |
| `applyResponsiveLayoutUpdates(props, updates, viewport)` | Editor writes: desktop → base props, other viewports → `layoutByBreakpoint` |
| `getViewportFromWidth(px)`, `BREAKPOINTS`, `LAYOUT_OVERRIDE_KEYS` | Breakpoints 768 / 1024 |
| `parseCustomCss(input)` | User CSS (JSON or `a: b; c: d`) → style object, **safe** |

See [API.md](API.md) for the renderer contract and [CHANGELOG.md](CHANGELOG.md) for release history.
