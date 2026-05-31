# Audit logs

## Description:
Outcome:
- Admins can review a chronological trail of sensitive actions (create/edit/delete meeting types, bookings, availability, settings, connections).
- Logs are tamper-resistant and exportable for compliance inquiries.

Current state / gaps:
- No audit trail exists; actions are not persisted beyond main tables.
- No UI for viewing or exporting events.

Scope:
- Events to capture: auth/login, meeting type CRUD, availability changes, bookings create/update/cancel/reschedule, team membership changes, integration connect/disconnect, webhook secret rotation.
- Fields: actor (user/service), timestamp, IP/user-agent, target entity/type/id, action result, diff snapshot (safe, no secrets).
- UI: paginated audit log with filters (date range, actor, action type).
- Export: CSV download for admins.

Implementation outline:

## Acceptance Criteria:
- [ ] Audit logs persist in a dedicated table with indexes for actor and target, and background/system actions are recorded with a system actor.
- [ ] The dashboard exposes an audit log page restricted to authorized roles, with filters (date, actor, action type) and a detail view showing safe metadata/diffs.
- [ ] CSV export of the filtered audit log works and excludes secrets/PII beyond what is necessary (no tokens and no full payloads).
## Validation:
- [ ] Testing
- [ ] Unit tests ensuring critical actions emit logs.
- [ ] E2E verifying visibility and export.
