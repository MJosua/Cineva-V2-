---
app: cineva-campaigns
purpose: Cineva influencer campaign operations, Matrix 2026 budget/import/export, QC execution, insight tracking, payout gating, and Google Sheets/Docs sync
domain: Cineva Campaigns
owner: cineva.backend
status: active
api_prefix: /api/cineva/v1
owns_tables:
  - t_cineva_campaign
  - t_cineva_campaign_batch
  - t_cineva_campaign_milestone
  - t_cineva_campaign_product
  - t_cineva_stage_holiday
  - t_cineva_stage_extension
  - t_cineva_assignment
  - t_cineva_social_profile
  - t_cineva_deliverable
  - t_cineva_delivery_draft
  - t_cineva_delivery_review
  - t_cineva_review_approval
  - t_cineva_delivery_posting
  - t_cineva_insight_snapshot
  - t_cineva_payout
  - t_cineva_late_submission
  - t_cineva_cancellation
  - t_cineva_rating_criterion
  - t_cineva_rating_score
  - t_cineva_assignment_rating
reads_tables:
  - t_cineva_campaign
  - t_cineva_campaign_batch
  - t_cineva_campaign_milestone
  - t_cineva_campaign_product
  - t_cineva_stage_holiday
  - t_cineva_stage_extension
  - t_cineva_assignment
  - t_cineva_social_profile
  - t_cineva_deliverable
  - t_cineva_delivery_draft
  - t_cineva_delivery_review
  - t_cineva_review_approval
  - t_cineva_delivery_posting
  - t_cineva_insight_snapshot
  - t_cineva_payout
  - t_cineva_late_submission
  - t_cineva_cancellation
  - t_cineva_rating_criterion
  - t_cineva_rating_score
  - t_cineva_assignment_rating
emits:
  - cineva_campaign_changed
listens: []
depends_on:
  - '@hots/data-security'
  - '@hots/domain-kit'
  - '@hots/scheduling-kit'
  - mysql2
must_not:
  - use_console_log
  - import_db_or_env_in_routes
  - run_unbounded_list_queries
  - expose_kol_pii_or_secrets_when_includePii_false
---

# Cineva Campaigns Module

Modular campaign backend for `t_cineva_*` tables, mounted under `/api/cineva/v1` when `CINEVA_CAMPAIGNS_ENABLED=1`.

## Endpoints

- **Campaigns & Setup**: `GET/POST /campaigns`, `GET /campaigns/:id`, `PUT /campaigns/:id/stage-plan`, `POST /campaigns/:id/extensions`, `POST /campaigns/:id/batches`, `POST /campaigns/:id/milestones`, `POST /campaigns/:id/products`, `POST /campaigns/:id/cancellations`
- **Assignments & Fulfillment**: `GET/POST /campaigns/:id/assignments`, `GET /assignments/:id`, `PUT /assignments/:id/product`, `POST /assignments/:id/fulfillment`, `POST /assignments/:id/deliverables`
- **Execution, QC & Insights**: `POST /deliverables/:id/drafts`, `POST /deliverables/:id/reviews`, `POST /deliverables/:id/posting`, `POST /deliverables/:id/insights`, `POST /deliverables/:id/late-requests`, `POST /late-requests/:id/decision`
- **Ratings & Finance**: `POST /campaigns/:id/rating-criteria`, `POST /assignments/:id/ratings`, `PUT /assignments/:id/finance`, `POST /assignments/:id/payout-requests`, `POST /assignments/:id/payouts`
- **Content Planner & Matrix 2026**: `GET/POST /campaigns/:id/content-planner/export|import`, `GET/POST /content-planner/export|import`, `POST /campaigns/import-matrix` (HQ-only, `dryRun` default `true`), `GET /reports/worksheet/:type` (HQ-only, `matrix | progress_konten | assessment | rekap_2026 | payment` in `json | csv | tsv`)

## Invariants

- All writes use atomic `withTransaction` (`beginTransaction` / `commit` / `rollback`).
- List queries are paginated and capped at `config.maxPageSize` (`<= 100` rows).
- `routes.js` is fail-closed (`503` without runtime) and never imports DB or env directly.
- `@hots/data-security` masks KOL PII (`whatsapp`, `fullAddress`, `recipientName`, `phone`, `no_rekening`, etc.) and auth secrets (`token`, `password`, `authorization`) in Matrix 2026 imports and worksheet reports whenever `includePii !== true`.
