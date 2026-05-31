# Analytics dashboard

## Description:
Outcome:
- Hosts can see real usage + scheduling performance metrics (bookings, cancellations, no-shows, lead time, etc.).

Suggested scope (v1):
- Core metrics:
  - Total bookings (time range)
  - Upcoming vs past
  - Cancellation rate
  - Reschedule rate
  - No-show rate (requires a booking status or host-attendance toggle)
  - Average booking lead time (time between creation and start)
- Breakdowns:
  - By meeting type
  - By day of week / hour of day
- Export:
  - CSV export for bookings + summary metrics (optional)

Implementation outline:

## Acceptance Criteria:
- [ ] Add server-side aggregates scoped to the authenticated user (Prisma groupBy/aggregate)
- [ ] Add a dashboard page + charts/tables for the selected time range
- [ ] Ensure metrics definitions are explicit (what counts as a cancellation? what’s the date boundary timezone?)
- [ ] Metrics match DB reality for the logged-in user and update as bookings change
- [ ] Time ranges and timezone boundaries are consistent and documented in UI
- [ ] Analytics dashboard
