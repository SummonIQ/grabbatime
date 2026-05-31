# Add real seed data (dev + E2E)

## Description:
Outcome:
- Local dev and Playwright tests have predictable data (users, meeting types, availability, bookings).

Current State (in this repo):
- `prisma/seed.ts` is a stub that seeds nothing.

Suggested seed contents:

## Acceptance Criteria:
- [ ] A demo user (host) with credentials documented in a dev-only note
- [ ] 2–3 meeting types with different durations/buffers
- [ ] Default availability + rules for the demo user
- [ ] A couple of bookings (upcoming + past) for dashboard UI validation
## Validation:
- [ ] Add real seed data to `prisma/seed.ts` for local development and E2E tests.
