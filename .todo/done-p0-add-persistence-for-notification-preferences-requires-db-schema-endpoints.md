# Notification preferences: persist settings (DB + API)

## Description:
Outcome:
- Email notification toggles in Settings persist and are respected by email sending logic.

Current State (in this repo):
- `app/(dashboard)/dashboard/settings/page.tsx` stores preferences in local state only.
- No DB schema exists for notification preferences today.

Proposed design (v1):
Data model:
Add either:
- Columns on `User` (simple): `emailBookings`, `emailReminders`, `emailCancellations`, or
- A separate `NotificationPreferences` table keyed by `userId` (more flexible).

API:
- `GET /api/me/notifications` (optional) and `PUT/PATCH /api/me/notifications`
- Validate payload and store preferences.

Wiring:

## Acceptance Criteria:
- [ ] Settings page loads current preferences on mount and saves via API
- [ ] Email-sending code checks these preferences before sending (ties to email delivery todo)
- [ ] Preferences persist across refresh
- [ ] Email sends respect the saved preferences (no reminders if disabled, etc.)
- [ ] Add persistence for notification preferences (requires DB schema + endpoints)
