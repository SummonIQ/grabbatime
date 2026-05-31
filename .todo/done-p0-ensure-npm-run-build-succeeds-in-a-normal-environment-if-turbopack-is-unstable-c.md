# Ensure `npm run build` succeeds (Turbopack / config stability)

## Description:
Outcome:
- CI/build is deterministic and doesn’t depend on local-only quirks.

Current State (in this repo):
- `package.json` uses `next build`.
- Dev uses Turbopack (`next dev --turbopack`), and `next.config.ts` has many experimental flags.

## Acceptance Criteria:
- [ ] If failures are Turbopack-specific:
- [ ] Consider limiting Turbopack usage to dev only (keep build stable), or
- [ ] Pin Next to a canary that works reliably for your feature set
