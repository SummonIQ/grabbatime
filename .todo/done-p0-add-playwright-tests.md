## P0 — Fix build/lint/test plumbing (currently broken or missing)

## Description:
No additional description provided yet.

## Acceptance Criteria:
- [ ] The expected outcome is met
## Validation:
- [ ] Add Playwright tests:
- [ ] Create `tests/e2e/` (Playwright is configured to look there, but the folder doesn’t exist)
- [ ] Add smoke tests for sign-up/sign-in, meeting type CRUD, booking flow
- [ ] Align Playwright `baseURL`/`webServer.url` with the chosen dev port
