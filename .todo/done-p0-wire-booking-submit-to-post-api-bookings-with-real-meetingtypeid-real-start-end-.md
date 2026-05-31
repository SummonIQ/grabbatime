# Booking submit: wire form to `POST /api/bookings`

## Description:
Outcome:
- Guests can create a real booking end-to-end from the booking page.

Current State (in this repo):
- `app/(booking)/book/[slug]/page.tsx` uses `setTimeout(...)` and then routes to `/booking-confirmed`.
- API exists: `POST /api/bookings` in `app/api/bookings/route.ts` (public).

## Acceptance Criteria:
- [ ] Handle errors:
- [ ] On success:
- [ ] Redirect to a confirmation page that includes the booking id in the URL so the page can load booking details
- [ ] Show toast (“check your email”) once email is implemented
- [ ] Bookings are created in DB and show up in host dashboard
- [ ] Conflicts return a friendly “slot no longer available” message and let the guest pick another slot
