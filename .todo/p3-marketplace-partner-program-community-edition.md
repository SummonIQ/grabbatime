# Marketplace / partner program / community edition

## Description:
Outcome:
- Clear packaging for a free/community edition with feature limits.
- Partner program terms, onboarding, and referral/revenue tracking exist.

Current state / gaps:
- No pricing/plan enforcement yet (see subscriptions task).
- No referral tracking or partner portal.

Scope:
- Community edition: feature entitlements, usage caps, branding requirements, support level.
- Partner program: referral links, revenue share, co-branding rules, listing page.
- Marketplace listing: public page describing plans and partner benefits.

Implementation outline:

## Acceptance Criteria:
- [ ] Pricing/entitlements
- [ ] Define plan matrix and gate features (teams, integrations, API/webhooks) via middleware/feature flags
- [ ] Partner mechanics
- [ ] Generate partner referral links/codes and track signups and conversions
- [ ] Provide partner resources (logos, messaging) in a portal page
- [ ] Community edition
- [ ] Create a signup path labeled as community/free; enforce limits (meeting types count, team size)
- [ ] Docs/marketing
- [ ] Publish pricing/plan comparison and partner program terms
- [ ] Referral tracking flows produce correct attribution in analytics
- [ ] A free/community plan can be created and is visibly gated in-app
- [ ] Marketing/docs clearly describe limits and benefits; app enforces them
- [ ] Define offerings for a free/community tier and partner/reseller program; enable distribution
## Validation:
- [ ] Testing
- [ ] Verify entitlements enforced across UI/API.
- [ ] Partner signups generate referral tracking and payouts/reporting (even if manual initially).
