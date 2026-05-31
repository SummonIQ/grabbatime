# Meeting type deletion: add UI + call `DELETE /api/meeting-types/[id]`

## Description:
Outcome:
- A host can delete a meeting type from the dashboard UI.

Current State (in this repo):
- Meeting types list shows a trash icon but does not call the API (`app/(dashboard)/dashboard/meeting-types/page.tsx`).
- API exists: `DELETE /api/meeting-types/[id]` in `app/api/meeting-types/[id]/route.ts`.

## Acceptance Criteria:
- [ ] Add a confirmation dialog for delete and call DELETE `/api/meeting-types/[id]`.
- [ ] After delete, the list updates immediately (optimistic) and refetches if needed; show toast on success/failure.
- [ ] Meeting types with existing bookings are handled explicitly (has a defined behavior for existing bookings and surfaces it clearly without breaking the UI) and do not leave the UI in a broken state.
