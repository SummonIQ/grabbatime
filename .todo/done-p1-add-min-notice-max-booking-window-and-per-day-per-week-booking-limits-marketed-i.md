# Booking limits: min notice, max window, daily/weekly caps

## Description:
Outcome:
- Hosts can configure booking constraints (ideally per meeting type).
- Slot generation only shows valid slots, and the booking API enforces the same rules server-side.

Current State (in this repo):
- `MeetingType` has `duration` + `bufferBefore/bufferAfter` but no notice/window/limit fields (`prisma/schema.prisma`).
- Public booking creation (`app/api/bookings/route.ts`) checks conflicts only; it does not enforce notice/window/limits.
- Slot generation is still mocked in `app/(booking)/book/[slug]/page.tsx` (see the P0 slot-generation todo).

Proposed Design:
Data model (simplest):
Add these fields to `MeetingType` (nullable = “no limit”):
- `minNoticeMinutes` (e.g. 0/60/120)
- `maxAdvanceDays` (e.g. 14/30/60)
- `dailyLimit` (max confirmed bookings per day for this meeting type)
- `weeklyLimit` (max confirmed bookings per week for this meeting type)

Enforcement points:
- Slot generation:
  - Exclude slots earlier than `now + minNoticeMinutes`
  - Exclude slots later than `now + maxAdvanceDays`
  - If `dailyLimit/weeklyLimit` set, count existing `confirmed` bookings in the relevant window and hide days/weeks that are “full”
- Booking creation (`POST /api/bookings`):
  - Reject requests outside notice/window/limits with a clear 400 (or 409 if you treat it as a conflict)
- Rescheduling:
  - Enforce the same rules on reschedule endpoints (host PATCH + future guest-token reschedule)

Timezone rules:

## Acceptance Criteria:
- [ ] Define whether limits are evaluated in the host timezone (recommended) vs guest timezone
- [ ] Ensure “day/week” boundaries match the chosen timezone (avoid UTC-boundary bugs)
- [ ] UI prevents selecting invalid dates/times (notice/window/limits)
- [ ] Server rejects invalid requests even if the client is bypassed
- [ ] Daily/weekly caps are deterministic and timezone-correct
- [ ] Add min notice, max booking window, and per-day/per-week booking limits (marketed in features)
