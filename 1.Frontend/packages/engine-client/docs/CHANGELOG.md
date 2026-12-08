# Changelog — @hots/engine-client

Format: Keep a Changelog · Versioning: SemVer (pre-1.0: minor may break).

## [Unreleased]

## [0.4.0] - 2026-12-02
### Added
- `form.publicApi.submit(slug, values, { submissionKey? })`: optional idempotency key (must be a UUID) sent as `submission_key` (Form Engine release B2); result type gains optional `replay`. Without the option the request body is unchanged.

## [0.3.0] - 2026-10-29
### Added
- Optional createContentClient from Cineva 0.2.0-cineva.2, with injected HTTP/CSRF transport, required workspace context and stale-context rejection.
- Existing createEngineClient result/defaults, trigger types, request/error handling remain unchanged.
- Content backend/provider activation is a separate host integration.

## [0.2.1] - 2026-10-14
### Fixed
- Trigger list maps deprecated `type` to `function_type`; explicitly supplied canonical filters take precedence. Adds typed `search`/`is_active` and preserves false filters on the wire.
- Trigger categories now declare the actual `{ category: string | null, count: number }[]` response, rather than `string[]`. Consumers using the incorrect string type must update their type annotations; runtime response remains unchanged.

## [0.2.0] - 2026-10-06
### Added
- `EngineApiError.traceId` and `.errors` (field errors) from RFC 9457 Problem Details or `X-Request-Id`.
### Changed
- Error parsing accepts both legacy `{ error: { code, message } }` and Problem Details `{ code, detail, title, details, trace_id }`.

## [0.1.0] - 2026-10-06
### Added
- Initial collection (see README for sources).
