# Booking cancellation: wire UI to `DELETE /api/bookings/[id]`

## Description:
Outcome:
- Cancel action actually cancels the booking (status change) and the UI reflects the cancelled state.

Current State (in this repo):
- `app/(dashboard)/dashboard/bookings/page.tsx` mocks cancel via `setTimeout` and removes the row.
- API exists: `DELETE /api/bookings/[id]` in `app/api/bookings/[id]/route.ts` (sets `status="cancelled"`).

## Acceptance Criteria:
- [ ] Update the UI:
- [ ] Disable actions that don’t apply to cancelled bookings
- [ ] Bookings list updates immediately (cache update plus refetch to stay in sync)
- [ ] Cancel sets status in DB and status badge updates in UI
- [ ] Refreshing the page still shows the booking as cancelled
