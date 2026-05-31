# Enforce meeting type buffers (`bufferBefore` / `bufferAfter`)

## Description:
Outcome:
- Buffers are treated as “blocked time” so meetings can’t be booked back-to-back when buffers are configured.

Current State (in this repo):
- Buffers exist on `MeetingType` (`bufferBefore`, `bufferAfter`) in `prisma/schema.prisma`.
- Conflict detection in booking routes does not account for buffers (`app/api/bookings/route.ts`, `app/api/bookings/[id]/route.ts`).
- Slot generation is still mocked in `app/(booking)/book/[slug]/page.tsx`.

Implementation Checklist:
Decide how to represent buffers:
Recommended: keep `Booking.startTime/endTime` as the actual meeting time, but compute an “effective blocked interval”:
- `blockedStart = startTime - bufferBefore`
- `blockedEnd = endTime + bufferAfter`

Conflict detection:
- When checking for overlaps against other bookings, compare blocked intervals, not raw meeting times.
- Ensure you only apply buffers based on the meeting type being booked (and consider how to handle buffers for existing bookings of different meeting types).

Slot generation:
- When generating candidate slots:
  - Ensure each candidate slot’s blocked interval does not overlap existing bookings’ blocked intervals
  - Ensure slots respect availability rules when buffers are included (ties to availability-validation todo)

Booking creation:

## Acceptance Criteria:
- [ ] Slot picker never shows times that the API would reject due to buffers
- [ ] Slot generation
- [ ] Conflict detection
- [ ] Booking creation
