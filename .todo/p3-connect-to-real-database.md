# Connect to a real database

## Description:
Outcome:
- All dashboards, booking flows, and auth features read/write real data that survives restarts.
- Local, staging, and production share the same Prisma schema and migration history.

Current state / gaps:
- `DATABASE_URL` is present in `.env.example`, but Prisma migrations are gitignored and seed data is mostly mock.
- Several P0 tickets depend on real DB persistence (meeting types, bookings, availability, profiles, teams).

Scope:
- Choose the primary DB (PostgreSQL) and standardize connection strings for local/staging/prod.
- Un-ignore migrations and create an initial baseline migration that matches the current Prisma schema.
- Add bootstrap data for local E2E/dev (hosts, meeting types, availability, one connected calendar placeholder).
- Ensure Prisma Client is generated during build/test steps (`prisma generate`).
- Update CI/dev scripts to create the DB if missing and run migrations automatically.

Implementation outline:

## Acceptance Criteria:
- [ ] All routes use the real database (no in-memory/mocks), and the app runs end-to-end against PostgreSQL without falling back to mock data.
## Validation:
- [ ] Verify all Prisma queries in route handlers expect real data (no `mock` fallbacks).
- [ ] Testing
- [ ] Add a test DB URL and migration/seed hook for Playwright/Vitest flows.
- [ ] CI/docs show how to bring up the DB locally (one command) and tests pass against it.
- [ ] `p0-add-real-seed-data-to-prisma-seed-ts-for-local-development-and-e2e-tests.md`
