# Public API strategy + OpenAPI docs

## Description:
Outcome:
- A stable, documented API exists for developers (and integrations), with secure auth and clear limits.

Current State (in this repo):
- App has internal API routes under `app/api/*`, but there’s no “public API” design, versioning, or OpenAPI output.
- Some marketing copy implies API/webhooks exist.

Proposed Plan:
Define the API surface:
- Decide what’s public vs private (examples):
  - Meeting types: list/create/update
  - Availability: read/update
  - Bookings: list/create/cancel/reschedule
  - Integrations: list connections, revoke tokens

Authentication + scopes:
- Choose an auth mechanism for API consumers:
  - API keys (per user/team) with scoped permissions
  - OAuth (later)
- Define scopes (examples):
  - `meeting-types:read/write`
  - `availability:read/write`
  - `bookings:read/write`

Versioning + stability:
- Version routes (e.g. `/api/v1/...`) and set backward-compat expectations.
- Standardize error format and pagination.

Rate limits:
- Add per-key rate limits with `429` responses and consistent headers.

OpenAPI:

## Acceptance Criteria:
- [ ] Generate/publish OpenAPI:
- [ ] A single, documented v1 API exists with auth + scopes
- [ ] OpenAPI docs render and match actual behavior
- [ ] Rate limits are enforced per key
- [ ] Public API strategy (auth, scopes, rate limits); publish OpenAPI docs
