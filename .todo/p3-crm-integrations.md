# CRM integrations

## Description:
Outcome:
- Hosts can push new bookings and guest contact details into their CRM with minimal setup.
- Status changes (cancel/reschedule) update CRM records to avoid double work.

Current state / gaps:
- No CRM connectors or data model for external IDs.
- No mapping UI for meeting types → CRM objects or fields.

Scope:
- Choose first CRM (HubSpot) and design abstraction for additional providers.
- Data sync:
  - Create/update contact and company.
  - Log booking as meeting/activity with time, link, status.
  - Optional pipeline stage update if meeting is completed/canceled.
- Dashboard UI:
  - Connect CRM (OAuth/API key) and show connection status.
  - Field mapping for meeting type → activity type/pipeline.
  - Toggle per-meeting-type whether to sync.
- Error handling: retries, dead-letter queue, and surfaced failures.

Implementation outline:

## Acceptance Criteria:
- [ ] A host can connect HubSpot from the integrations page (connect/disconnect, last sync status) and map meeting types to activity type/pipeline, with per-type sync enable/disable.
- [ ] Creating a booking creates/updates contact/company and logs a meeting/activity with correct time/link; cancel/reschedule updates the CRM record accordingly.
- [ ] Sync failures retry with backoff and surface in the dashboard; docs explain required scopes and data sent.
## Validation:
- [ ] Testing
- [ ] Integration tests with mocked CRM APIs; verify payload shape and retries.
- [ ] Manual e2e: book → CRM contact + activity created; cancel → activity updated.
