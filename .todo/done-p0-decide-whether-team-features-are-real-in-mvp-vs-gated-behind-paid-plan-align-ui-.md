# Decide MVP scope for teams (real vs gated) + align UI/marketing

## Description:
Why this matters:
Right now, the app UI contains team pages and “Upgrade to Pro” messaging, but there’s no implemented plan enforcement or team backend.

Decision checklist:

## Acceptance Criteria:
- [ ] Are teams in MVP?
- [ ] If yes: prioritize the team APIs + UI wiring and remove “Upgrade to Pro” placeholder unless you also implement billing/entitlements
- [ ] If no: hide team routes/links and label team features “coming soon”
- [ ] If teams are gated:
- [ ] Define where entitlements are checked (middleware + API)
- [ ] Ensure marketing/pricing copy matches reality
- [ ] UI and marketing do not imply a working team feature set unless it’s actually implemented
- [ ] Decide whether team features are “real” in MVP vs gated behind paid plan; align UI + marketing copy accordingly
