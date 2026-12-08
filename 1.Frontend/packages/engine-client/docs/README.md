---
app: @hots/engine-client
purpose: Shared package @hots/engine-client: typed clients for the form, event, workflow, trigger and prefs engines on app-core http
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
depends_on: ["@hots/app-core", "@hots/dynamic-form"]
must_not: ["write:*"]
---

# @hots/engine-client

One typed client per Integrated-API engine, collected from the apps that already had them. All clients run on the shared cookie-auth http client from `@hots/app-core` (no Bearer token, no localStorage).

- **Version:** 0.2.1 · **Collected:** 2026-10-06 · Trigger client contract corrected 2026-10-14; original HOTS hook unchanged.

## Usage
```ts
import { useHotsCore } from '@hots/app-core';
import { createEngineClient } from '@hots/engine-client';

const { http, config } = useHotsCore();
const engines = createEngineClient(http, { form: { assetOrigin: config.baseUrl } });

await engines.event.getCampaigns();
await engines.form.public.getForm('survey-2026');
await engines.trigger.execute('get_ticket_summary', { ticketId: 123 });
```
Each client can also be created alone: `createEventClient(http)`, `createFormClient(http, opts)`, `createWorkflowClient(http)`, `createTriggerClient(http)`, `createPrefsClient(http)`.

## Where each client came from
| Client | Default base path | Source | Notes |
|---|---|---|---|
| `form` (`public`, `admin`, `media`) | `/api/form-engine`, `/cms` | `form/src/formApi.ts` | Same endpoints/shapes. `media` implements the dynamic-form media adapter. Login/keeplogin and localStorage removed (cookie session). |
| `event` | `/api/event-engine` | `Event/src/services/eventEngineApi.js` (949 lines) | Split into `campaigns`, `submissions`, `pools`, `winnersAndTeam`. Same function names. Mocks removed. CSV/XLSX exports use `downloadFile`. |
| `workflow` | `/workflow-engine` | `HOTS/src/api/workflowAdmin.js` | Resolves to the response body like the original; debug logging removed. |
| `trigger` | `/hots_settings/trigger-functions` | `HOTS/src/hooks/useTriggerFunction.ts` | Calls pulled out of the React hooks. |
| `prefs` | `/hotsprefs` | `HOTS/src/hooks/usePreferences.ts` | Same store as table-engine saved views. |

## Errors

### Trigger filters and categories (0.2.1)

`trigger.list({ function_type: 'sql', category: 'general', search: 'ticket', is_active: false })` sends canonical backend query names. Deprecated `type` remains accepted; an explicitly supplied `function_type` wins (including an empty string to clear that filter). Boolean `is_active` serializes as `true`/`false`; numeric 1/0 are not supported by the backend query contract.

`trigger.categories()` returns `TriggerCategory[]` (`{ category: string | null, count: number }[]`). Replace any annotations that assumed strings; the runtime payload and execute/error behavior are unchanged. The factory still accepts an injected Axios instance/base path and does not select a transport/auth provider itself.

Every client throws `EngineApiError { status, code, message, details }`. `401` → `code: 'SESSION_EXPIRED'` (the app shows its session UI via `app-core` `onUnauthorized`).

## Behavior differences to know
- **Auth:** cookie-only. The form app's `anonymous-first` retry is not needed because the session cookie is always sent; a public form simply works without a session.
- **Envelope:** `{ success, data }` is unwrapped; `success:false` becomes an error. `workflow`, `trigger.execute` and `prefs` return the raw body (as their originals did).

## Not collected yet (no clean client exists in any app)
Report-table engine, document engine (render/snapshot), ticket/assignment (`/engine/ticket`, `/engine/assignment`, …): in HOTS these calls are inline inside pages/widgets. They need to be written as new clients from the backend routes (`2.Backend/Integrated-API/APP_MAP.md`).

## Structure
```
src/
  index.ts             HEAD — createEngineClient + re-exports
  core/request.ts      createEngineCall, EngineApiError, fileForm
  form/                index.ts (client), types.ts
  event/               index.ts (head), campaigns.ts, submissions.ts, pools.ts, winnersAndTeam.ts, types.ts
  hots/                workflow.ts, trigger.ts, prefs.ts
```

## Content Studio client (0.3.0)

`createContentClient(http, {context, basePath?})` is an opt-in named export. Use the existing trusted app-core cookie/CSRF transport; context returns the current workspace context ID. Default base path is `/api/content/v1`. Methods cover workspace read, commands, generate, render, insight/sync, reconcile and account begin/finish/creatorInfo. No backend route or provider is enabled by this package. Source provenance: Cineva engine-client 0.2.0-cineva.2, src/content.ts.
