# Add Vitest unit tests (baseline coverage)

## Description:
Outcome:
- Core logic is covered by unit tests, enabling safe refactors.

Current State (in this repo):
- Vitest is configured (`vitest.config.ts`, `vitest.setup.ts`), but there are no unit tests yet.

Suggested first tests:

## Acceptance Criteria:
- [ ] Booking overlap/conflict logic (the overlap detection todo)
- [ ] Availability validation helpers (start/end, overlaps)
- [ ] Any shared Zod schemas (meeting types, bookings)
## Validation:
- [ ] `npm run test:unit` runs and passes with at least a few meaningful tests.
- [ ] `vitest.config.ts`
- [ ] Add Vitest unit tests (configs exist, no repo tests exist yet).
