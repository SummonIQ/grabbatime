# Calendar invites (.ics) + download flow

## Description:
Outcome:
- Guests (and hosts) receive a valid `.ics` attachment in booking emails.
- Guests can download the invite from the confirmation page/button.

Current State (in this repo):
- Booking confirmed UI shows a “Download Calendar Invite” button but it’s not wired (`app/(booking)/booking-confirmed/page.tsx`).
- Booking routes have TODOs for sending emails, but no `.ics` generation exists (`app/api/bookings/route.ts`, `app/api/bookings/[id]/route.ts`).

Proposed Implementation:
Generate `.ics`:
- Use an `.ics` library or generate the file manually.
- Include:
  - Event title (meeting type name)
  - Start/end (UTC)
  - Organizer (host) + attendee (guest email)
  - Description (include reschedule/cancel/manage link once available)
  - Location (video link if present)

Email attachment:
- Attach `.ics` to:
  - Guest confirmation email
  - Host notification email (optional but nice)
  - Reschedule emails (updated invite)

Download endpoint:

## Acceptance Criteria:
- [ ] Add a route handler (example):
