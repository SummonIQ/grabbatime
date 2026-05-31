# Conferencing links (Zoom/Meet/Teams) — implement or remove claims

## Description:
Outcome:
Pick one for MVP:
- Automatically generate conferencing links for bookings, or
- Remove/disable the UI and marketing claims that imply this works.

Current State (in this repo):
- Integrations page lists Zoom/Meet/Teams, but connect flows are mocked.
- Booking flows mention “video link will be provided”, but no link exists.

Implementation options:
Option A: Implement one provider (recommended):
- Start with Google Meet (often via Google Calendar event creation) or Zoom (direct API).
- Store the generated meeting link on the booking record (requires schema change) and include it in emails + `.ics`.

Option B: Make it truthful:

## Acceptance Criteria:
- [ ] Conferencing link creation works end-to-end for at least one provider (Zoom/Meet/Teams) and the link is stored on the booking and shown in confirmation/dashboard/email.
- [ ] Until shipped, booking/confirmation UI and integrations are clearly labeled “coming soon” and do not promise a video link.
