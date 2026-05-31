# Meeting type creation: wire UI to `POST /api/meeting-types`

## Description:
Outcome:
- Creating a meeting type actually persists to the DB and shows up in the meeting types list.

Current State (in this repo):
- `app/(dashboard)/dashboard/meeting-types/new/page.tsx` does `setTimeout(...)` instead of calling the API.
- API exists: `POST /api/meeting-types` in `app/api/meeting-types/route.ts` (returns 400 on duplicate slug).

## Acceptance Criteria:
- [ ] Handle failures:
- [ ] Missing fields (400)
- [ ] Duplicate slug (400 with clear error message)
- [ ] On success:
- [ ] Invalidate/refetch the meeting types query so the list updates
- [ ] Meeting type is created in DB and visible in the list after redirect
- [ ] Duplicate slug displays a user-friendly validation error (no silent failure)
