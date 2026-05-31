# Availability dashboard: load/save from `/api/availability`

## Description:
Outcome:
- Availability settings persist to the DB and reload on refresh.

Current State (in this repo):
- `app/(dashboard)/dashboard/availability/page.tsx` uses hard-coded default state.
- API exists in `app/api/availability/route.ts`:
  - `GET /api/availability` returns default availability + rules
  - `POST /api/availability` upserts and replaces rules

## Acceptance Criteria:
- [ ] Timezone and weekly rule shapes in the UI match the API contract so no serialization/parsing errors occur.
