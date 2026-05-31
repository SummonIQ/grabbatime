# Guest cancellation + reschedule links (tokenized, no account required)

## Description:
Outcome:
- A guest can cancel or reschedule their booking from a link in the confirmation email, without logging in.
- Actions are secure (unguessable token, expiry, no data leakage) and keep the host’s availability/calendar consistent.

Current State (in this repo):
- Bookings are created via public `POST /api/bookings` in `app/api/bookings/route.ts` (emails are TODO there).
- Cancellation/rescheduling endpoints exist only for authenticated hosts via `DELETE/PATCH /api/bookings/[id]` in `app/api/bookings/[id]/route.ts`.
- The UI already implies this exists (“Use the link in your confirmation email”) in `app/(booking)/booking-confirmed/page.tsx`.

Proposed Design:
1) Persist a “guest action token” (don’t store raw tokens):
- Add a new Prisma model (recommended) e.g. `BookingActionToken`:
  - `id`, `bookingId`, `type` (`cancel` | `reschedule` | `manage`), `tokenHash`, `expiresAt`, `usedAt`, `createdAt`
- Generate a cryptographically-random token (ex: 32 bytes) and store only a hash:
  - Hash suggestion: `HMAC-SHA256(secret, token)` (secret can be `BETTER_AUTH_SECRET` or a new dedicated env var).
- Token policies:
  - Expire at meeting start (or a fixed window), whichever is sooner
  - One-time use (set `usedAt`) or rotate on reschedule

2) Add public endpoints that accept token instead of auth:
Add route handlers under `app/api/public/...` (or similar) so guests don’t need a session:
- `GET /api/public/bookings/manage?token=...`
  - Returns minimal booking summary (meeting name, start/end, timezone, status) for a “manage booking” page.
- `POST /api/public/bookings/cancel` `{ token }`
  - Validates token + booking status; sets `Booking.status = "cancelled"` (idempotent).
- `POST /api/public/bookings/reschedule` `{ token, startTime, endTime, timezone }`
  - Validates token, validates time window, checks conflicts, then updates `Booking.startTime/endTime` and keeps `status="confirmed"` (or sets `rescheduled` if you want a separate state).

3) Validation + safety requirements:
- Do not leak whether a booking exists: invalid/expired tokens should return 404/410-style responses with generic messaging.
- Disallow cancel/reschedule after the meeting has started.
- Reschedule must:
  - Re-check conflicts (and also availability rules + buffers once those todos land)
  - Return `409` on conflict
- Add basic rate limiting for these endpoints (ties to `p1-add-rate-limiting-abuse-prevention-for-public-booking-endpoints.md`).

Email + UX:
Confirmation email:
- When creating a booking (`app/api/bookings/route.ts`), send an email to the guest that includes:
  - A “Manage booking” link containing the token (or separate cancel/reschedule links)
  - (Later) `.ics` attachment + video link once implemented

Manage booking UI:

## Acceptance Criteria:
- [ ] Cancel flow: confirm → success screen
- [ ] Reschedule flow: pick a new time (slot generation) → confirm → success screen
- [ ] Tokens are unguessable, expire, and are invalidated/rotated after use
- [ ] Invalid tokens do not reveal booking existence (generic error)
- [ ] Add guest cancellation/reschedule links (secure tokenized URLs from emails)
## Validation:
- [ ] At least one test exists covering token validation and the cancel path (API-level); Playwright smoke test is ideal once E2E is set up.
