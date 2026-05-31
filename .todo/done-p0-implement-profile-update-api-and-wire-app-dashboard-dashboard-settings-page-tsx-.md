# Profile updates: persist name/email from Settings

## Description:
Outcome:
- Users can update their profile information and see it reflected across sessions and UI.

Current State (in this repo):
- `app/(dashboard)/dashboard/settings/page.tsx` uses mocked `setTimeout(...)` for profile saves.
- User data lives in `prisma/schema.prisma` (`User.name`, `User.email`).
- Auth is handled via `better-auth` (`lib/auth.ts`), which may have opinions about email changes/verification.

## Acceptance Criteria:
- [ ] Decide what fields are editable in MVP:
- [ ] Reads session user id
- [ ] Validates payload (Zod recommended)
- [ ] Update Settings UI to call the endpoint and update local session state if needed
- [ ] Updating name persists and appears on refresh and in session UI
- [ ] Feature works end-to-end and the UI does not claim unavailable functionality.
