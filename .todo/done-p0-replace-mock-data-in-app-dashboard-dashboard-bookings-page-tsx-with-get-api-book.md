# Bookings dashboard: replace mock list with `GET /api/bookings`

## Description:
Outcome:
- The bookings dashboard shows the signed-in user’s real bookings.

Current State (in this repo):
- `app/(dashboard)/dashboard/bookings/page.tsx` uses `mockBookings` + local state.
- API exists: `GET /api/bookings` in `app/api/bookings/route.ts`.

## Acceptance Criteria:
- [ ] Add loading/error states and keep the empty state for no bookings
- [ ] Bookings persist across refresh and reflect DB truth
