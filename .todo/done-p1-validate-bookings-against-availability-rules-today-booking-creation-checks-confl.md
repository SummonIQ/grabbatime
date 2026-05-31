# Enforce availability rules on booking creation

## Description:
Outcome:
- A booking can only be created if it falls within the host’s configured availability (and later, exceptions/blackouts).

Current State (in this repo):
- Availability rules exist in the DB (`Availability`, `AvailabilityRule` in `prisma/schema.prisma`).
- `POST /api/bookings` only checks “no conflicting confirmed booking” and does not check availability (`app/api/bookings/route.ts`).

Proposed Implementation:
Define “availability validation”:
- Determine which availability record applies (default vs multiple schedules).
- Convert requested time into the host timezone and map to:
  - day-of-week
  - start/end in HH:mm
- Validate that `[startTime, endTime]` is fully contained in at least one rule for that day.

Where to enforce:
- `POST /api/bookings` (guest booking creation)
- Reschedule endpoints (host PATCH + guest-token reschedule)
- Slot generation should also filter to availability (to avoid showing invalid options)

Edge cases to decide:

## Acceptance Criteria:
- [ ] Enforces availability validation on booking creation and reschedule flows for both host actions and guest token flows.
- [ ] Ensures slot generation only returns times that would pass availability validation, so the API never rejects a shown slot.
- [ ] Handles day-boundary and DST transitions without allowing impossible/ambiguous local times to book.
## Validation:
- [ ] Add automated checks that a booking outside availability is rejected with `400` and a specific message.
- [ ] Add tests for DST/overnight cases to confirm validation rejects invalid offsets.
- [ ] Add an end-to-end check that a generated slot can be booked successfully (no API rejection).
