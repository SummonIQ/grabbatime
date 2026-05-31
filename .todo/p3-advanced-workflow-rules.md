# Advanced workflow rules

## Description:
Outcome:
- Non-technical users can automate reminders, routing, and follow-ups without code.
- Rules are reliable, ordered, and observable (logs, retries).

Current state / gaps:
- No workflow engine or rules UI; only basic reminders planned.
- No event bus beyond future webhook work.

Scope:
- Rule model: trigger (booking created/updated/canceled, time-based offsets), conditions (meeting type, host, invitee email domain, time of day), actions (send email/SMS, call webhook, add tag, update status, route to round-robin/team).
- UI: rule list + editor with templates; enable/disable + priority ordering.
- Engine: background worker to evaluate triggers and enqueue actions with retries.
- Auditing: log rule evaluations + action results per booking.

Implementation outline:

## Acceptance Criteria:
- [ ] Rule, condition, action, and execution log tables exist with versioning/soft-delete so existing scheduled work does not break on edits.
- [ ] Booking lifecycle and timed events emit into the workflow engine; idempotency keys prevent duplicate execution per rule+booking.
- [ ] Users can create/enable/disable rules in the UI (with templates) and see them execute in priority order with retries and logged outcomes.
- [ ] Conflicting actions are blocked/validated, and no duplicate executions occur for the same event/rule combination.
- [ ] Documentation in-app and docs lists supported triggers/actions and current limits.
## Validation:
- [ ] Unit tests cover rule evaluation and idempotency, and an end-to-end test exercises a sample rule path (booking created → send Slack/email + webhook).
