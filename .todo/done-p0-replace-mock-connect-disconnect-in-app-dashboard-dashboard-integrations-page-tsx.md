# Integrations dashboard: replace mock connect/disconnect with real state

## Description:
Outcome:
- The Integrations page reflects real connection status from the DB and connect/disconnect performs real actions (or is clearly “coming soon”).

Current State (in this repo):
- `app/(dashboard)/dashboard/integrations/page.tsx` uses local `connections` state and `setTimeout(...)` for connect/disconnect.
- `CalendarConnection` exists in Prisma (`prisma/schema.prisma`), but there are no OAuth routes.

## Acceptance Criteria:
- [ ] Define a minimal “connections API”:
- [ ] Update UI:
- [ ] Load real connection state on mount
- [ ] Connect button triggers OAuth start (redirect)
- [ ] Disconnect button calls API and refreshes list
- [ ] Decide how to handle non-calendar integrations (Zapier/Mailchimp) in MVP:
- [ ] Integrations UI only shows connected states when the provider truly works; non-functional providers are clearly disabled/not advertised as connected.
- [ ] Connection status is correct after refresh (DB-backed)
- [ ] At least one provider (e.g., Google) supports full connect/disconnect end-to-end; unsupported providers are clearly marked as not available.
