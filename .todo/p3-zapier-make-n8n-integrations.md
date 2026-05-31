# Zapier/Make/n8n integrations

## Description:
Outcome:
- Users can push booking created/updated/canceled events into Zapier/Make/n8n without custom code.
- Authentication and rate limits are respected; events are reliable and idempotent.

Current state / gaps:
- No public API/webhook platform yet (depends on P1 webhooks + public API strategy).
- No connector manifests or triggers defined.

Scope:
- Expose core triggers: booking created, rescheduled, canceled; optionally attendee joined (if conferencing).
- Actions (optional v2): create booking, cancel booking via API.
- Provide sample zaps/recipes and docs.
- Surface integration enable/disable + signing secrets in dashboard.

Implementation outline:

## Acceptance Criteria:
- [ ] Booking event payload schema/version is defined and used across connectors; events are signed and idempotent with rate limits enforced.
- [ ] Zapier CLI app exposes booking created/rescheduled/canceled triggers with dedupe keys and pagination for historical fetch; Make/n8n modules use the same payload schema with importable workflows.
- [ ] Dashboard includes an integration card to enable/disable the connectors, rotate webhook secrets, and show recent deliveries/success-failures.
- [ ] Users can enable a connector, receive booking events in Zapier/Make/n8n, and follow documented step-by-step recipes to wire flows without custom code.
- [ ] Deliver automation connectors so hosts can react to booking events in third-party tools
## Validation:
- [ ] Testing
- [ ] Automated tests for trigger payload shape and dedupe IDs.
- [ ] Manual e2e with sample zaps: create booking → Google Sheet/Slack.
