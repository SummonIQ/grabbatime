# Availability exceptions / blackout dates

## Description:
Outcome:
- Hosts can block out specific dates/times (vacation, holidays, ad-hoc busy blocks) beyond the weekly schedule.

Current State (in this repo):
- Availability is weekly rules only (`AvailabilityRule`).
- Slot generation/booking validation does not account for exceptions yet.

Proposed design (v1):
Data model:
Add an exceptions model, e.g. `AvailabilityException`:
- `userId`, `startTime`, `endTime`, `reason?`, `createdAt`
Or per-availability id if you support multiple schedules later.

UI:
- Add a section to the availability dashboard:
  - List upcoming exceptions
  - Create exception (date/time range)
  - Delete exception

Enforcement:

## Acceptance Criteria:
- [ ] Slot generation excludes exception windows
- [ ] Booking creation rejects bookings inside exception windows
- [ ] An exception blocks slot availability and prevents booking creation in that window
- [ ] Exceptions persist and are visible/editable in the dashboard
- [ ] Add “exceptions/blackout dates” (vacation/holidays) so scheduling isn’t only weekly rules
