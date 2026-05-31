# Booking reminders (24h + 1h before)

## Description:
Outcome:
- Guests (and optionally hosts) receive reminder emails 24 hours and 1 hour before the meeting start time.
- Reminders are reliable (idempotent, retryable) and do not send for cancelled bookings.

Current State (in this repo):
- Booking creation + updates have TODOs for emails, but reminders are not implemented:
  - `app/api/bookings/route.ts`
  - `app/api/bookings/[id]/route.ts`
- The booking confirmation UI already claims reminders exist (`app/(booking)/booking-confirmed/page.tsx`).

Dependencies (existing tickets):
- Email delivery + templates: `.todo/p1-wire-email-delivery-resend-env-vars-exist-for.md`
- Scheduler/queue/cron: `.todo/p1-add-scheduler-queue-for-reminders-cron-background-job-or-provider.md`
- (Optional) `.ics` invites: `.todo/p1-generate-ics-invites-and-attach-to-emails-implement-download-calendar-invite.md`

Proposed Design:
Data model (idempotency):
Add one of:
- A `BookingReminder` table keyed by `(bookingId, type)` with `scheduledFor`, `sentAt`, `attemptCount`, `lastError`, or
- Columns on `Booking` like `reminder24hSentAt`, `reminder1hSentAt` (simpler, less flexible).

Scheduling mechanism:
Pick one (based on hosting):
- Vercel Cron hitting an API route (simple MVP).
- A background job provider (more robust).

Query logic (what to send):
- Find `Booking.status="confirmed"` where:
  - startTime is within the reminder window (e.g. now+24h ± grace period)
  - reminder has not been sent yet
- Send reminders and mark them as sent (atomic update to prevent double-send).

Handling reschedules/cancellations:

## Acceptance Criteria:
- [ ] Sends exactly two reminders (24h and 1h before start) for confirmed bookings, keyed by booking ID and type to prevent duplicates.
- [ ] Skips reminders for any booking that is not confirmed (including canceled) at send time.
- [ ] Invalidates any previously scheduled reminders on reschedule and schedules new ones for the updated start time.
- [ ] Records sent state (timestamps/attempts) so retries are idempotent and double-sends are prevented.
- [ ] Scopes reminder timing to the correct timezone for the booking/host so offsets are accurate.
## Validation:
- [ ] Add automated checks for due-reminder selection, idempotent sends, and reschedule/cancel behavior.
