# Real dashboard stats (computed metrics)

## Description:
Outcome:
- The dashboard shows real numbers for the signed-in user (no hard-coded zeros).

Current State (in this repo):
- `app/(dashboard)/dashboard/page.tsx` uses a hard-coded `stats` array with all values set to `0`.

Proposed Implementation:
Define metrics:
Examples based on existing UI:
- Total bookings (all-time, `status="confirmed"` or include cancelled separately)
- This week upcoming bookings
- Active meeting types
- Average meeting duration (from meeting types or from bookings)

Add an API endpoint:
- Add `GET /api/dashboard/stats` (suggested) that:
  - Requires auth
  - Aggregates via Prisma (count, avg, etc.) scoped to `session.user.id`

Wire the UI:

## Acceptance Criteria:
- [ ] Add loading/error/empty states and keep UI stable
- [ ] Stats reflect real DB data for the logged-in user
- [ ] No client-side “flash of zeros” if data is loading (skeletons/placeholders)
- [ ] Replace mock dashboard stats with real computed metrics
