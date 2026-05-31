# Account deletion: wire “Danger Zone” and delete user data

## Description:
Outcome:
- Users can delete their account, and the system removes or anonymizes their data appropriately.

Current State (in this repo):
- Settings page has a “Delete Account” button that is not wired (`app/(dashboard)/dashboard/settings/page.tsx`).
- Prisma relations mostly cascade on delete, but confirm all data types are covered (`prisma/schema.prisma`).

## Acceptance Criteria:
- [ ] Add a confirm flow (type-to-confirm + password re-auth if required)
- [ ] Perform deletion (or anonymization strategy)
- [ ] Clear sessions and redirect to landing/sign-in
- [ ] Decide how to handle guest bookings:
- [ ] Hard delete vs keep bookings but anonymize host reference (product decision)
- [ ] Account deletion removes access immediately and deletes associated data as intended
- [ ] Implement account deletion (confirm + data cleanup) and wire the “Danger Zone” button
## Validation:
- [ ] Verify session
