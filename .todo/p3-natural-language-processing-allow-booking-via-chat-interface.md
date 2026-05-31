# Natural-language booking via chat

## Description:
Outcome:
- Users can type “Book 30m with Alex next week afternoons” and receive time suggestions/reservations.
- Chat flow respects the same availability, buffers, and policies as the standard booking UI.

Current state / gaps:
- No conversational interface; no NLP parsing of intents/entities.
- No guardrails to prevent invalid bookings (timezones, buffers, min notice).

Scope (MVP):
- Channel: embedded web chat widget (first), optional SMS/WhatsApp later.
- Intents: create booking, reschedule, cancel, check availability.
- Entities: meeting type, participant, date/time ranges, timezone, duration, email.
- UX: guided prompts and quick replies; fallback to full booking link when ambiguous.
- Logging: store conversation turns for debugging with privacy controls.

Implementation outline:

## Acceptance Criteria:
- [ ] Deterministic date/time parsing + intent classification drives chat flow, and parsed times are validated against the availability API before suggesting/booking.
- [ ] Chat session store/state machine collects needed entities (email, meeting type, slot) and reuses booking endpoints with explicit confirmation before creation.
- [ ] Embedded chat widget supports quick replies, error/recovery paths to the standard booking page, and can complete a booking end-to-end while respecting buffers/min notice.
- [ ] Reschedule/cancel intents work when tokenized info is provided, and conversation logs are stored with PII handling guidelines for debugging.
## Validation:
- [ ] Unit tests cover parsing edge cases (timezones, “next Friday”, “in two weeks”) and an end-to-end test exercises widget → booking creation.
