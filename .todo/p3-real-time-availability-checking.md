# Real-time availability checking

## Description:
Outcome:
- Guests see up-to-date slots; selecting a slot revalidates before confirmation.
- Host calendar changes (new events) invalidate previously surfaced slots quickly.

Current state / gaps:
- Slot generation likely uses snapshot data; conflict detection happens only at submit.
- Calendar webhooks for updates are not implemented.

Scope:
- Live validation: re-check slot availability on select/submit; block with clear error if taken.
- Background updates: process calendar change notifications to invalidate cached slots.
- UI: banner/toast when slots refresh; auto-refresh slot list on booking page.
- Timezone handling: ensure validation respects host/guest timezones consistently.

Implementation outline:

## Acceptance Criteria:
- [ ] Availability responses include a version/last-modified token used during booking submit; stale submissions return a clear conflict error.
- [ ] Slot click/submit revalidates the slot via a lightweight endpoint so a taken slot cannot be confirmed.
- [ ] Calendar webhooks (or short TTL cache) invalidate cached slots when host calendars change, and the booking UI auto-refreshes/alerts when slots change.
- [ ] Slot lists never allow a successful confirmation for a taken slot, and conflicts surface actionable messaging to the guest.
## Validation:
- [ ] Tests cover concurrent booking conflict handling and webhook-driven cache invalidation removing slots after host calendar changes.
