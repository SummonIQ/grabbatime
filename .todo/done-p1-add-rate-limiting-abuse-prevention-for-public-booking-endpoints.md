# Rate limiting + abuse prevention (public endpoints)

## Description:
Outcome:
- Public endpoints (booking creation + guest manage/cancel/reschedule) can’t be trivially spammed or brute-forced.

Current State (in this repo):
- `POST /api/bookings` is unauthenticated (`app/api/bookings/route.ts`).
- `proxy.ts` middleware only protects `/dashboard/*` and redirects auth pages; it does not apply to API routes.

Proposed Implementation:
Define what to protect:
- `POST /api/bookings` (guest booking creation)
- Any new guest-token endpoints (ex: `/api/public/bookings/*`)
- Optional: `/api/meeting-types` public lookups, contact form endpoint, etc.

Rate limiting strategy (pick one):
- Edge-friendly (recommended for middleware): Upstash Redis / similar token bucket keyed by IP + route.
- Server-side (route handler): DB-backed limiter keyed by IP + email + meetingTypeId.
- Minimum viable: in-memory limiter (only OK for local dev, not production).

Abuse protections (beyond rate limiting):

## Acceptance Criteria:
- [ ] Consider CAPTCHA for repeated failures / high-volume traffic (optional)
- [ ] Ensure token endpoints (guest manage/cancel/reschedule) do not leak whether a booking exists
- [ ] Legit users can still book normally (limits tuned per route)
- [ ] Brute-force token guessing is impractical (rate limited + tokens are unguessable)
- [ ] Add rate limiting / abuse prevention for public booking endpoints
