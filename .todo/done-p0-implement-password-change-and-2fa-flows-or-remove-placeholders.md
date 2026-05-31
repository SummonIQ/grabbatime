# Password change + 2FA (or remove placeholders)

## Description:
Outcome:
Pick one for MVP:
- Implement working password change + 2FA flows, or
- Remove/disable the UI so the app isn’t misleading.

Current State (in this repo):
- Settings page renders “Change Password” and “Enable 2FA” buttons, but they don’t do anything (`app/(dashboard)/dashboard/settings/page.tsx`).
- Auth is via `better-auth` with email+password enabled (`lib/auth.ts`).

Implementation options:
Option A: Implement now:
- Password change:
  - Add a dedicated UI (current password, new password, confirm)
  - Add an authenticated API endpoint that verifies current password and updates it
- 2FA:
  - Decide method (TOTP recommended)
  - Add enrollment (QR + secret), verification, and recovery codes
  - Store 2FA state securely in DB

Option B: MVP truthfulness:

## Acceptance Criteria:
- [ ] Password change flow verifies current password, updates the stored hash, and shows clear success/error states in settings.
- [ ] 2FA (TOTP) enrollment, verification, and recovery code flows work end-to-end with secure storage and enable/disable controls.
- [ ] Settings page only shows these controls when they work; misleading/non-functional password/2FA buttons are removed.
