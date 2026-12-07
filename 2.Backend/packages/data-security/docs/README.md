---
app: '@hots/data-security'
purpose: Share secondary secret masking for database adapters
domain: Shared Platform
owner: iod.it
status: active
base: '-'
port: '-'
api_prefix: '-'
owns_tables: []
reads_tables: []
emits: []
listens: []
depends_on: []
must_not: [authorize_sql_by_output_name, log_secret_values]
---

`createDataSecurity({ extraPattern, mask })` exposes `isSecret(name)` and nonmutating `redact(value)`. CommonJS has no external dependencies. Policy JSON separates authentication secrets from personal data. Consumers must enforce DB grants/safe views as their primary confidentiality boundary. Free text and EAV payloads are unclassified until an explicit resource policy is approved.

## Provenance

Local snapshot synced from `D:/Kantor/2.Backend/packages/data-security` (`@hots/data-security` `0.1.0`). No upstream Kantor files were modified. Consumed in Cineva by `2.Backend/Integrated-API/app/modules/cineva-campaigns/matrixSync.mjs`.
