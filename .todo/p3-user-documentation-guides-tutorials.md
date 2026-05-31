# User documentation (guides, tutorials)

## Description:
Outcome:
- New users can self-serve from onboarding to first booking without asking support.
- Features in marketing/docs match the product’s actual capabilities.

Current state / gaps:
- Docs site has stubs for development/design; no end-user guides for hosts/guests.
- No screenshots, step-by-step flows, or troubleshooting for calendar/auth/email.

Scope:
- Getting started: sign-up, connect calendar, create meeting type, publish booking page.
- Booking flow: guest view, reschedule/cancel links, reminders, ICS, timezones.
- Dashboard: managing availability, buffers, blackout dates, team pages.
- Integrations: calendar connections, conferencing links, webhooks/API, Slack/SMS (label coming soon if not ready).
- Security/compliance: data handling, permissions, account deletion.
- Troubleshooting: common errors (auth, calendar sync, timezones, email delivery).

Implementation outline:

## Acceptance Criteria:
- [ ] Publish user-facing docs that explain setup, booking flows, integrations, and troubleshooting with concrete steps.
- [ ] Provide annotated visuals (screenshots/short clips) for key flows and cross-link to API/OpenAPI where relevant, noting feature flags/plan gates when applicable.
- [ ] Include a changelog/“What’s new” section for shipped features and ensure navigation/internal links pass link checks.
- [ ] Troubleshooting pages exist for auth/calendar/email/timezone issues with concrete steps.
- [ ] Every marketing-claimed feature has a matching doc page, and unshipped items are clearly labeled “coming soon” in marketing and docs.
## Validation:
- [ ] A new host can follow docs to publish a booking page and receive a test booking.
