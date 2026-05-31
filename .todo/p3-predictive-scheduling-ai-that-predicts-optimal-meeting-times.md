# Predictive scheduling (AI time suggestions)

## Description:
Outcome:
- Booking flow recommends the top 3–5 times with the highest likelihood of acceptance.
- Suggestions respect availability, buffers, preferences (working hours, meeting fatigue), and known timezones.

Current state / gaps:
- Slot generation is deterministic; no ranking or learning from past outcomes.
- No storage for preference signals or timezone inference beyond availability rules.

Scope (MVP):
- Signals: host working hours, preferred meeting lengths, recent accept/decline/no-show outcomes, guest timezone (from browser or invite), team conflicts.
- Scoring model: simple heuristic/ML-lite (no external provider required initially) that ranks candidate slots.
- UX: “Recommended times” section on booking page plus explanation tooltip.
- Settings: allow host to enable/disable smart suggestions and set quiet hours.
- Timezone detection fallback to avoid suggesting overnight times for guests.

Implementation outline:

## Acceptance Criteria:
- [ ] Booking outcomes (accept/cancel/no-show) and host preferences (working hours, max per day) are stored for scoring, and candidate slots come from availability/buffers/timezones.
- [ ] Ranking heuristics generate “Recommended” times on the booking UI (minimum 3 when available) without violating availability, buffers, blackout rules, and timezones.
- [ ] Recommendations include an explanation tooltip (“why”) and can be turned on/off by the host; disabling removes suggestions entirely.
- [ ] If no recommendations are available, the flow falls back gracefully to the full picker without errors.
## Validation:
- [ ] Unit tests cover ranking logic with deterministic fixtures and an end-to-end check that recommended times can be booked successfully.
