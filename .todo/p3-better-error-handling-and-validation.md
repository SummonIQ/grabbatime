# Better error handling + validation (make failures understandable)

## Description:
Outcome:
- Users get clear, actionable error messages (field-level where possible) instead of generic “failed” toasts.
- APIs return consistent error shapes/status codes so the UI can behave predictably.
- Validation rules are enforced server-side (authoritative) and mirrored client-side for good UX.

Current State (in this repo):
- Many UIs still use mocked `setTimeout(...)` flows, which means errors aren’t exercised realistically yet (e.g. meeting type create, bookings list, availability save).
- Route handlers use ad-hoc validation and return inconsistent error payloads (`{ error: "..." }` strings, sometimes 400/401/409/500).
- Forms do some manual checks (e.g. password confirmation in sign-up) but most fields rely on HTML `required` only.

Scope (what to implement):
1) Standardize API error responses:
- Define a single JSON error contract, e.g.:
  - `code` (string enum like `UNAUTHORIZED`, `VALIDATION_ERROR`, `CONFLICT`, `NOT_FOUND`)
  - `message` (human-readable)
  - `fieldErrors` (optional map for form fields)
- Add a helper in `lib/api/*` so route handlers don’t hand-roll responses.

2) Introduce Zod validation where it matters:
- Server-side validation (authoritative) for:
  - meeting type create/update
  - availability save
  - booking create/reschedule/cancel
- Client-side validation for the same shapes (so forms can show field errors before submit).

3) Improve UI error UX:
- Use `react-hook-form` + `@hookform/resolvers` + Zod schemas for complex forms.
- When an API call fails:
  - show field errors inline (if present)
  - show a single toast for non-field errors
  - avoid dumping raw errors to console unless in dev

4) Add “error boundary” coverage for the app:
- Ensure there are segment-level `error.tsx` (and optionally `not-found.tsx`) where needed so unexpected failures don’t white-screen.

Implementation Checklist (concrete steps):

## Acceptance Criteria:
- [ ] Ensures client forms on meeting types, availability, booking page, and auth pages render field-level errors from the standardized payload and show a single non-field message for general failures.
- [ ] Provides route-level error boundaries and graceful error UI so unexpected failures surface a user-facing message and a logged location instead of blank screens, avoiding raw stack traces.
## Validation:
- [ ] Add automated tests (unit or integration) that assert the error schema and status codes for validation, conflict, and unauthorized cases on the targeted routes.
- [ ] Add UI-level checks that field errors render inline and non-field errors render in a toast/inline alert for the specified forms.
