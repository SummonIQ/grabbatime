# Meeting types list: replace mock state with real API data

## Description:
Outcome:
- The Meeting Types dashboard shows the signed-in user’s real meeting types from the DB.

Current State (in this repo):
- `app/(dashboard)/dashboard/meeting-types/page.tsx` uses `mockMeetingTypes` + `useState`.
- The API already exists: `GET /api/meeting-types` in `app/api/meeting-types/route.ts`.

## Acceptance Criteria:
- [ ] Loading and error states render visibly (skeleton/spinner on load; inline error with retry on failure), and an empty list shows the existing empty-state card.
- [ ] Create/update/delete actions invalidate and refetch the list so changes appear without manual refresh.
