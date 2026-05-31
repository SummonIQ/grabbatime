# Booking reschedule flow (dashboard) + `PATCH /api/bookings/[id]`

## Description:
Outcome:
- Hosts can reschedule a booking from the dashboard, and the booking time updates in DB/UI.

Current State (in this repo):
- API exists: `PATCH /api/bookings/[id]` in `app/api/bookings/[id]/route.ts` (conflict check, updates start/end).
- Dashboard UI has no reschedule action yet.

## Acceptance Criteria:
- [ ] Reschedule uses a single, consistent UI pattern with a clear input for new date/time (can start simple before slot generation integration).
- [ ] Submitting calls `PATCH /api/bookings/[id]`, updates booking times in the DB, and the dashboard list reflects the change via cache update plus refetch to stay in sync.
- [ ] Dashboard list shows the updated time and status after reschedule with appropriate feedback.
