# Booking details/actions (video link, email guest) — after underlying features exist

## Description:
Outcome:
- Booking actions are real (not dead buttons): add/see video link and email the guest.

Current State (in this repo):
- `app/(dashboard)/dashboard/bookings/page.tsx` renders “Add Video Link” and “Send Email” buttons, but nothing is wired.
- Video conferencing link generation and email delivery are not implemented yet.

Implementation checklist (once prerequisites land):

## Acceptance Criteria:
- [ ] Conferencing:
- [ ] Email guest:
- [ ] Provide a UI form (subject/body) and record an audit trail (optional)
- [ ] Until those exist:
- [ ] Feature works end-to-end and the UI does not claim unavailable functionality.
- [ ] Feature works end-to-end and the UI does not claim unavailable functionality.
- [ ] Add booking details / actions (video link, email guest) only once the underlying features exist
## Validation:
- [ ] Generate/store a meeting URL per booking (Zoom/Meet/Teams) or store a manual link.
