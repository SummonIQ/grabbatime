# Team page: replace mock members with real DB-backed team data

## Description:
Outcome:
- The Team page reflects real team membership from the DB (or is hidden if teams aren’t in MVP).

Current State (in this repo):
- `app/(dashboard)/dashboard/team/page.tsx` uses hard-coded team members.
- Prisma models exist: `Team` and `TeamMember` (`prisma/schema.prisma`), but there are no API routes yet.

## Acceptance Criteria:
- [ ] Decide MVP scope (ties to the “team features real vs gated” todo):
- [ ] If teams are in MVP: build minimal team APIs + wire this page
- [ ] If not: remove/hide page and links
- [ ] If implementing:
- [ ] Wire UI to fetch and render members
- [ ] Add invite/remove actions once invite flow exists
- [ ] Page loads members from DB for the logged-in user (or is removed/hidden if not supported)
