# Fix booking overlap detection (conflicts)

## Description:
Outcome:
- Conflict detection correctly rejects any time overlap (including “existing booking fully inside new booking” and vice-versa).

Current State (in this repo):
- Both `POST /api/bookings` and `PATCH /api/bookings/[id]` use a two-OR-clause overlap check that misses some overlap cases.

Correct overlap rule:
Two intervals overlap iff:
- `existing.startTime < newEndTime` AND `existing.endTime > newStartTime`

In Prisma, this is typically:
- `startTime: { lt: new Date(endTime) }` AND `endTime: { gt: new Date(startTime) }`

Implementation Checklist:

## Acceptance Criteria:
- [ ] Update conflict detection in:
- [ ] Adjacent bookings (end == start) are allowed (or explicitly disallowed if you decide otherwise)
## Validation:
- [ ] Regression test exists for the “contained” overlap scenario.
