# Slack notifications / SMS (or update marketing)

## Description:
Outcome:
Pick one:
- Implement Slack/SMS notifications (directly or via automation provider), or
- Update the UI/marketing copy to clearly label them “coming soon”.

Current State (in this repo):
- `app/(dashboard)/dashboard/integrations/page.tsx` lists Zapier + Mailchimp and implies broader automation.
- Marketing pages claim notifications/automation, but there is no Slack/SMS integration implemented.

Implementation Options:
Option A: Implement Slack + SMS now:
- Slack:
  - Add OAuth install flow + store tokens
  - Allow user to pick channel + event types (new booking, cancel, reschedule)
  - Post messages on events
- SMS:
  - Pick provider (Twilio/etc)
  - Respect consent + opt-out
  - Send for key events and reminders

Option B: Make the claim truthful:

## Acceptance Criteria:
- [ ] Slack notifications and/or SMS are implemented end-to-end (provider chosen, messages sent on booking events) with pricing tiers reflecting availability.
- [ ] If not implemented, integrations/marketing pages clearly label Slack/SMS as “coming soon” and do not imply availability in pricing tiers.
