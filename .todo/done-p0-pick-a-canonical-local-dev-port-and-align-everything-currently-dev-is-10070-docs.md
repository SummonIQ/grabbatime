## P0 — Make the app real (no mocks, end-to-end works)

## Description:
Auth, routing, and environment correctness:

## Acceptance Criteria:
- [ ] Feature works end-to-end and the UI does not claim unavailable functionality.
## Validation:
- [ ] Pick a canonical local dev port and align everything (currently dev is `10070`, docs/env/tests assume `3000`):
- [ ] `playwright.config.ts` (`baseURL`, `webServer.url`)
