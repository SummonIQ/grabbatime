## P2 — Marketing, docs, and truthfulness

## Description:
Legal + compliance placeholders:


- Build and wire a consent experience that blocks analytics/ads until accepted, lets users choose/revoke preferences, and updates legal copy accordingly.
- Verify no tracking fires before consent and that users can reopen/adjust choices later.

Tasks:

## Acceptance Criteria:
- [ ] Decide scope: which scripts require consent (analytics, ads, trackers) and default state (off until accept)
- [ ] Implement banner/component:
- [ ] Create a reusable consent banner/toast; show on marketing + docs + booking pages if tracking is present
- [ ] Provide Accept + Reject + Preferences; persist choice in a cookie/localStorage with versioning
- [ ] Wire script loading:
- [ ] Gate analytics/ads initialization on consent state; ensure no requests fire before accept
- [ ] Add a “reopen preferences” link in footer/settings
- [ ] Update legal copy:
- [ ] Link to Privacy/Cookie policy; ensure policies mention the tools used
- [ ] Analytics/ads do not fire before explicit consent
- [ ] Users can change/revoke consent and scripts respond accordingly
- [ ] Banner appears only when needed (fresh device/version bump) and is dismissible after a choice
- [ ] Add cookie consent UI if running analytics/ads
## Validation:
- [ ] Verify:
- [ ] Manual: load page in a clean session, confirm no analytics requests before consent; accepting enables scripts; rejecting keeps them blocked.
- [ ] Optional: add a Playwright check for pre-consent network calls.
