# Availability validation (start/end, overlaps, slot size)

## Description:
Outcome:
- Users can’t save broken availability rules that would produce impossible schedules.

Current State (in this repo):
- Availability UI lets you create any slot combinations.
- `POST /api/availability` in `app/api/availability/route.ts` trusts the payload and writes it directly.

Validation requirements:
- Each slot must satisfy `startTime < endTime`.
- No overlaps within the same day (including “touching” rule, decide if end==start is allowed).
- Enforce a minimum slot length (e.g. 15 minutes) and/or align to allowed increments (30 min UI currently).
- When a day is enabled, require at least one slot.

Where to validate:

## Acceptance Criteria:
- [ ] Client-side (prevent obvious errors + show inline messages)
- [ ] Invalid rules are rejected with a clear explanation (client and server)
- [ ] Saved availability always produces deterministic slot generation later
- [ ] Add validation: start < end, no overlapping slots in a day, sane minimum slot size, etc
