# Teams: creation + invites + roles + member management

## Description:
Outcome:
- Teams are usable end-to-end (create team, invite members, manage roles, remove members).

Current State (in this repo):
- DB models exist (`Team`, `TeamMember`) but there are no API routes or UI flows yet.
- Team page buttons (“Invite Member”, “Remove”) are not wired.

Proposed implementation (v1):

## Acceptance Criteria:
- [ ] Role changes (owner/admin/member) are enforced server-side so unauthorized users cannot perform owner/admin actions.
- [ ] Removing members is allowed for owner/admin, updates the UI, and prevents removing the last remaining owner.
