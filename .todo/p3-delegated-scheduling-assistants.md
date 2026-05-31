# Delegated scheduling (assistants)

## Description:
Outcome:
- Assistants can create, reschedule, and cancel bookings for assigned hosts without full account access.
- Hosts see which assistant acted and can revoke access quickly.

Current state / gaps:
- No role concept beyond generic users; no delegation model.
- No audit trail showing “booked by assistant”.

Scope:
- Roles/permissions: assistant role tied to one or more hosts/teams; define allowed actions (create/cancel/reschedule/edit availability).
- Impersonation UX: assistants choose which host they’re acting for; bookings attribute host + actor.
- Notifications: hosts notified when assistants act on their behalf.
- Security: revocation and expiration of delegation.

Implementation outline:

## Acceptance Criteria:
- [ ] Authorization guards enforce that assistants can only manage bookings/availability for assigned hosts/teams; unassigned actions are blocked server-side.
- [ ] Hosts can grant/revoke delegation in settings; revocation/expiry blocks further assistant actions immediately.
- [ ] Assistant UI provides a host-context switcher and sends host notifications when assistants create/update/cancel bookings.
## Validation:
- [ ] Testing
- [ ] Unit tests for permission checks.
