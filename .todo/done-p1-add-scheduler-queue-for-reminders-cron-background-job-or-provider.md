# Reminder scheduling (cron/queue)

## Description:
Outcome:
- Reminder emails (24h/1h) send reliably without requiring the app to be “open”.

Current State (in this repo):
- Booking creation + updates have TODOs for emails (`app/api/bookings/route.ts`, `app/api/bookings/[id]/route.ts`), but no scheduler exists.
- There is no background worker/cron route in the repo yet.

Proposed Implementation:
Pick a scheduling mechanism:
- Vercel Cron (simple): cron hits `app/api/cron/reminders/route.ts` every N minutes to send due reminders.
- Job/queue provider (more robust): Trigger.dev / Inngest / Cloud Tasks / BullMQ + Redis.
- “Server-only cron” (non-serverless): a separate worker process (only if you’re not deploying serverless).

Data + querying model:
- Define “reminder schedule” logic (e.g. send at `startTime - 24h` and `startTime - 1h` in host timezone).
- Store a reminder record (recommended) so you can mark sent/reminder type and avoid duplicates.
  - Alternatively, derive reminders from bookings and store “sentAt” timestamps per reminder type.

Idempotency:

## Acceptance Criteria:
- [ ] Ensure reminder sending is idempotent (safe to retry)
- [ ] Handle booking updates/cancellations (cancel pending reminders when status changes)
- [ ] Reminders send within an acceptable window around the target time
- [ ] No double-sends on retries/redeploys
- [ ] Cancelled bookings do not receive reminders
- [ ] Add scheduler/queue for reminders (cron/background job/provider)
