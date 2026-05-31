# Product analytics + error tracking (Sentry)

## Description:
Outcome:
- Product analytics events are captured intentionally (page views + key funnel events).
- Error tracking is either correctly configured (Sentry) or removed to avoid a broken/placeholder setup.

Current State (in this repo):
- `next.config.ts` wraps the config with `withSentryConfig(...)` and includes org/project placeholders (`chatterworks-nm`, `javascript-nextjs`).
- No PostHog (or similar) client setup exists in the app.
- No obvious `SENTRY_DSN`/analytics env vars are documented beyond what’s in `.env.example`.

Proposed Implementation:
Decide the approach:
- If you want Sentry:
  - Add the required env vars + client/server/edge init files expected by `@sentry/nextjs`
  - Ensure the tunnel route (`/monitoring`) won’t clash with middleware routing
  - Replace placeholder org/project with your real Sentry project
- If you don’t want Sentry yet:
  - Remove `withSentryConfig(...)` from `next.config.ts` and uninstall Sentry packages (or defer)

Product analytics (PostHog/etc):

## Acceptance Criteria:
- [ ] Product analytics (PostHog/etc) is initialized once (layout/provider), with env vars set, and tracks key events: page views (marketing + app), sign-up/sign-in, meeting type CRUD, booking create/cancel/reschedule.
- [ ] Analytics runs intentionally (tied to cookie consent for anonymous traffic where required) and uses real keys—no placeholder config left behind.
- [ ] Sentry is fully configured (real project, DSN, sourcemaps in CI, tunnel route working), and any unused Sentry config is removed cleanly.
