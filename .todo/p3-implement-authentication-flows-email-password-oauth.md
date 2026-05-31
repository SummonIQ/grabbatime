# Implement authentication flows (email/password + OAuth)

## Description:
Outcome:
- Users can sign up/sign in with email+password or OAuth; sessions persist securely.
- Password reset, email verification, and logout all work; tokens/secrets are rotated safely.

Current state / gaps:
- Auth is in-progress (see `p3-configure-better-auth-for-authentication-in-progress.md`); UI may be stubbed.
- OAuth configuration and callback handling not fully wired; session security not validated.

Scope:
- Email/password: signup, login, logout, password reset, email verification.
- OAuth providers: Google, GitHub (first class); store provider IDs and refresh tokens if needed.
- Session management: httpOnly secure cookies, CSRF protection for mutations.
- Security: rate limiting, lockout/backoff for repeated failures.
- UX: clear errors, success messages, and redirect targets after login/signup.

Implementation outline:

## Acceptance Criteria:
- [ ] Email/password and OAuth (Google/GitHub) logins succeed and create secure sessions; auth pages call real endpoints with loading/error states.
- [ ] OAuth callbacks link accounts by email with confirmation when needed, and password reset/email verification links are single-use and expire correctly.
- [ ] Rate limiting/lockout is enforced after repeated failed attempts to protect login endpoints.
- [ ] Required env vars and setup for auth are documented in README/QUICKSTART.
## Validation:
- [ ] Unit tests cover auth adapters and token expiry; E2E covers signup → verify email → login → logout, OAuth login, and password reset flow.
