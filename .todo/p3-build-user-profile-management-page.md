# User profile management page (dashboard)

## Description:
Outcome:
- There is a dedicated, working profile page in the dashboard where users can manage their identity/settings.

Current State (in this repo):
- The UI links to `/dashboard/profile` but the route is missing (see `.todo/p0-add-missing-routes-currently-linked-in-the-ui-or-update-links.md`).
- A Settings page exists at `app/(dashboard)/dashboard/settings/page.tsx`, but its “Profile Information” save is mocked.
- User data lives in `prisma/schema.prisma` (`User.name`, `User.email`, `User.image`).

Decision: Profile page vs Settings page:
Pick one (MVP):
- Option A (fast): create `/dashboard/profile` as a thin wrapper that renders the Settings profile section (or redirects to `/dashboard/settings`).
- Option B (clean): create a dedicated profile page and keep Settings for preferences/security only.

## Acceptance Criteria:
- [ ] Add the missing route:
- [ ] Wire profile persistence (don’t keep mocked saves):
- [ ] Update UI to call it and show validation errors
- [ ] Decide what fields are editable in MVP:
- [ ] Updating profile fields persists to DB and survives refresh
- [ ] If email change is not implemented, UI clearly blocks it (no misleading editable field)
- [ ] **BRI-726**: Build user profile management page
