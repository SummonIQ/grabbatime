# Meeting type editing: add edit route + wire to GET/PATCH

## Description:
Outcome:
- `/dashboard/meeting-types/[id]/edit` exists and can update meeting types end-to-end.

Current State (in this repo):
- `app/(dashboard)/dashboard/meeting-types/page.tsx` links to `/dashboard/meeting-types/${id}/edit`, but the route does not exist yet.
- API exists in `app/api/meeting-types/[id]/route.ts`:
  - `GET /api/meeting-types/[id]`
  - `PATCH /api/meeting-types/[id]` (includes slug uniqueness check)

## Acceptance Criteria:
- [ ] Show loading/error states
- [ ] Surface slug-duplicate errors
- [ ] After save:
- [ ] Invalidate list query
- [ ] Edit page loads real data for the requested meeting type id
- [ ] Saving updates the DB and updates the list view after redirect
