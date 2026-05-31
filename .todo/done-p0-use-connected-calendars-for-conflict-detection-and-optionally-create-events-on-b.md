# Use connected calendars for conflict detection (+ create events)

## Description:
Outcome:
- Booking availability reflects the host’s real calendar conflicts (not just bookings made inside GrabbaTime).
- Optionally, confirmed bookings create calendar events on the host calendar.

Current State (in this repo):
- Conflict detection only checks the internal `Booking` table (`app/api/bookings/route.ts`).
- Calendar connections aren’t implemented yet, so no external busy time is considered.

## Acceptance Criteria:
- [ ] Conflict detection:
- [ ] For the host user, fetch busy blocks from connected calendars for the relevant date range
- [ ] Treat busy blocks as conflicts when generating slots and when validating booking creation
- [ ] Event creation (optional but marketed):
- [ ] On successful booking creation, create an event on the host’s primary calendar
- [ ] Store the provider event id so you can update/cancel on reschedule/cancel
- [ ] Decide source-of-truth behavior:
- [ ] If a calendar API call fails, do you define a consistent rule for calendar API failure (fail booking vs allow with warning) and apply it consistently?
- [ ] External calendar events prevent showing/booking conflicting times
- [ ] Feature works end-to-end and the UI does not claim unavailable functionality.
- [ ] Use connected calendars for conflict detection and (optionally) create events on booking
