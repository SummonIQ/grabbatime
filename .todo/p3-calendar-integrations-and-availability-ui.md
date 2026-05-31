### Pending Tasks

## Description:
Outcome:
- Calendar integrations are real (OAuth + stored connections) and affect scheduling.
- Availability UI is real (persisted rules + used by slot generation/booking validation).

Current State (in this repo):
Availability:
- Availability UI exists but is mocked: `app/(dashboard)/dashboard/availability/page.tsx`
- Availability API exists: `app/api/availability/route.ts`
- Booking creation does not validate against availability yet: `app/api/bookings/route.ts`

Integrations:
- Integrations UI exists but connect/disconnect is mocked: `app/(dashboard)/dashboard/integrations/page.tsx`
- DB schema includes `CalendarConnection` but no OAuth routes exist: `prisma/schema.prisma`
- Booking conflict detection only checks internal bookings, not external calendar busy times.

What to build (high-level):
1) Make availability real end-to-end:
- Load/save availability using `/api/availability`.
- Add server-side validation for rules.
- Use availability rules in slot generation and booking creation validation.

2) Make calendar connections real end-to-end:

## Acceptance Criteria:
- [ ] Implement OAuth flow for at least one provider (Google first)
- [ ] Use connected calendars for:
- [ ] Conflict detection (busy blocks)
- [ ] Optional event creation on booking
- [ ] Hosts can configure availability and it persists + drives what guests can book
- [ ] Host can connect a calendar; conflicts from the connected calendar prevent booking
- [ ] The integrations page reflects real connection state after refresh
- [ ] Availability:
- [ ] Integrations:
- [ ] **BRI-727-729**: Calendar integrations and availability UI
