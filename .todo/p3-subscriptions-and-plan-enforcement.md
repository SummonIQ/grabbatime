## Roadmap backlog (from `GRABBATIME_FEATURES.md`)

## Description:
Payments:


Details:
- Define plans/entitlements (what features are gated).
- Add a billing provider (Stripe) and store subscription state.
- Enforce entitlements server-side (API + route protection), not just in UI.

## Acceptance Criteria:
- [ ] Plan state is persisted and gated features are enforced in API/middleware
- [ ] Subscriptions and plan enforcement
