# Custom booking fields (host-defined schema)

## Description:
Outcome:
- Hosts can collect structured data (text, select, checkbox) from guests during booking.
- Field responses are persisted, shown in dashboards, and included in notifications/ICS where relevant.

Current state / gaps:
- Booking form collects only fixed fields (name, email, notes).
- No schema or storage for arbitrary fields; no validation UI.

Scope:
- Field types: short text, long text, single/multi-select, checkbox, maybe phone/URL.
- Validation: required/optional, max length, regex for certain types, option lists.
- UI: per-meeting-type field builder (orderable), preview, and guest-facing rendering.
- Storage: persist responses linked to booking + meeting type version (so changes don’t break old bookings).
- Surfacing: show answers in booking detail and emails; export in CSV.

Implementation outline:

## Acceptance Criteria:
- [ ] Public booking endpoints validate dynamic fields (required, type, options), sanitize input, and reject unknown fields.
- [ ] Dashboard includes a builder UI to add/reorder/remove custom fields with validation settings and preview; booking page renders them with inline errors.
- [ ] Submitted answers appear in booking detail + emails and export cleanly (CSV export) for hosts.
## Validation:
- [ ] Unit tests cover server-side validation and booking creation with custom fields; an end-to-end check covers create meeting type → guest submits → dashboard displays answers.
