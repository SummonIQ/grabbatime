# Authentication: configure `better-auth` end-to-end

## Description:
Outcome:
- Email/password sign-up + sign-in work reliably.
- Social sign-in (Google/GitHub) is either fully working or explicitly disabled/hidden.
- Dashboard route protection is correct (no redirect loops, no “cookie exists but session invalid” bugs).

Current State (in this repo):
- `better-auth` is wired in:
  - Server: `lib/auth.ts`
  - Client: `lib/auth-client.ts`
  - Handler: `app/api/auth/[...all]/route.ts`
- Auth pages exist and call `better-auth` client helpers:
  - `app/(auth)/sign-in/page.tsx`
  - `app/(auth)/sign-up/page.tsx`
- Route protection uses `proxy.ts` and checks a session cookie name directly.
- `.env.example` includes some auth vars, but GitHub OAuth vars are missing even though `lib/auth.ts` references them.

1) Environment variables (make auth actually configurable):
- Ensure `.env.example` + runtime env include:
  - `BETTER_AUTH_SECRET` (real random secret in prod)
  - `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` (match actual dev/prod URL)
  - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (if enabling Google)
  - `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` (if enabling GitHub)

2) Server auth config:
- Confirm `lib/auth.ts` includes all required `better-auth` options for your deployment (secret/baseURL/trusted origins if required by better-auth).
- Confirm Prisma adapter tables match the configured auth flows (`User`, `Account`, `Session`, `VerificationToken` exist).

3) Social OAuth correctness (if enabled):
- Verify provider console settings:
  - Callback URL points to your running app and matches `BETTER_AUTH_URL`.
  - Required scopes are minimal.
- Verify `signIn.social({ provider, callbackURL })` completes and returns the user to `/dashboard`.

4) Route protection correctness:
- Validate `proxy.ts` cookie name matches what better-auth actually sets.
- Ensure the middleware behavior matches desired UX:
  - unauthenticated → `/sign-in`
  - authenticated → can’t access `/sign-in` or `/sign-up`
- Consider strengthening checks beyond “cookie exists” (e.g., treat missing/expired session as logged out).

5) Core auth flows completeness:

## Acceptance Criteria:
- [ ] Decide whether password reset + email verification are in MVP:
- [ ] If no: remove links/claims that imply they exist
- [ ] Sign-out clears session and returns to public pages
- [ ] Social sign-in works end-to-end (or is hidden/disabled everywhere)
- [ ] **BRI-714**: Configure better-auth for authentication (In Progress)
