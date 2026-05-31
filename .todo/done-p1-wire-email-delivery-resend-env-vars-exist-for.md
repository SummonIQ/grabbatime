# Email delivery (Resend) for booking lifecycle

## Description:
Outcome:
- Every booking lifecycle event sends the right emails to the right people, with consistent templates.

Current State (in this repo):
- `.env.example` contains `RESEND_API_KEY` + `RESEND_FROM_EMAIL`.
- Booking route handlers have TODO comments where emails should be sent:
  - `app/api/bookings/route.ts` (guest booking creation)
  - `app/api/bookings/[id]/route.ts` (update/cancel)
- UI pages already promise confirmation and reminder emails.

Proposed Implementation:
Build a small email module:
- Create `lib/email/*` (or similar) with:
  - A Resend client wrapper
  - Template functions for each email type
  - A single `sendEmail({ to, subject, html, attachments })` entrypoint

Email types + triggers:
- Guest confirmation:
  - Trigger after successful `POST /api/bookings`
  - Include meeting details + manage/cancel/reschedule links + `.ics` (once implemented)
- Host notification:
  - Trigger on guest booking creation
- Cancellation:
  - Trigger when booking status becomes `cancelled` (host cancel + guest token cancel)
- Reschedule:
  - Trigger when start/end change
  - Include updated `.ics`
- Reminders:
  - Triggered by scheduler/queue (see reminder todo)

Preferences + safety:

## Acceptance Criteria:
- [ ] Tie into notification preferences once persistence exists (P0 settings todo)
- [ ] Ensure emails do not expose sensitive host info in guest emails
- [ ] Booking create/cancel/reschedule all send the correct emails
- [ ] Reminders send via scheduler/queue and are idempotent
- [ ] Wire email delivery (Resend env vars exist) for:
- [ ] Guest confirmation
- [ ] Host notification
- [ ] Cancellations
- [ ] Reschedules
- [ ] Reminders (24h/1h)
## Validation:
- [ ] Local dev can send a test email (using real Resend key).
