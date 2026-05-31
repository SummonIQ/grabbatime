# Shared Zod schemas for meeting types (client + API)

## Description:
Outcome:
- Meeting type payloads are validated consistently on both client and server, and error messages are predictable.

Current State (in this repo):
- Meeting type routes do manual validation (`if (!name || !duration || !slug)`) in `app/api/meeting-types/route.ts`.
- UI forms have implicit validation (HTML `required`) and ad-hoc parsing.

## Acceptance Criteria:
- [ ] Use schemas in:
- [ ] Meeting type create/edit UI pages (client-side validation + parsing)
- [ ] Standardize error responses (field-level errors vs generic)
- [ ] Invalid payloads return consistent 400 responses with actionable messages
- [ ] UI displays field-level errors without guessing what went wrong
- [ ] Add shared Zod schemas for meeting type payloads (client + route handlers) to avoid drift
