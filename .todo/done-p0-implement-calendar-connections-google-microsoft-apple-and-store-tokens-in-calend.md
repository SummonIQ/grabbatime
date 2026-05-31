# Calendar connections (Google/Microsoft/Apple) + token storage

## Description:
Outcome:
- Users can connect at least one calendar provider via OAuth and the app stores refreshable tokens securely.

Current State (in this repo):
- `CalendarConnection` model exists in `prisma/schema.prisma`.
- There are no OAuth start/callback route handlers yet.

## Acceptance Criteria:
- [ ] Pick a first provider to implement end-to-end (Google recommended), then expand
- [ ] OAuth flow:
- [ ] “Start” endpoint redirects to provider auth URL with correct scopes
- [ ] “Callback” endpoint exchanges code for tokens and stores:
- [ ] Provider, providerAccountId, accessToken, refreshToken, expiresAt
- [ ] Selected calendarId + calendarName, isPrimary
- [ ] Storage/security:
- [ ] Encrypt tokens at rest if possible (or document risk for MVP)
- [ ] Ensure disconnect revokes tokens and deletes rows
- [ ] After connecting, Integrations page shows “Connected”
- [ ] Token refresh works and access tokens can be renewed without re-consent (where supported)
