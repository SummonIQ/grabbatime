# GDPR & CCPA compliance

## Description:
Outcome:
- Users can request/export/delete their data; data processing is documented with lawful basis.
- Cookies/analytics respect consent; subprocessors are listed and controlled.

Current state / gaps:
- Legal pages exist but may lack effective dates/contact info (see P2 tasks).
- No workflow for DSRs (access/erasure) or cookie consent enforcement.

Scope:
- Policies: up-to-date Privacy Policy + DPA with subprocessors and contacts.
- Data subject rights: request access/export, request deletion, verify identity, response SLAs.
- Retention: define retention windows for logs, bookings, webhook deliveries.
- Cookie/consent: block analytics until consent; record consent state.
- Security: breach notification process and minimal data collection (PII minimization).

Implementation outline:

## Acceptance Criteria:
- [ ] Data subject requests (export/delete) can be executed from an admin tool with an audit trail, following documented soft-delete vs hard-delete policies.
- [ ] Cookie/consent flow blocks analytics/ads until consent; consent records (timestamp/version) are stored and can be revoked/changed.
- [ ] Privacy/DPA documentation lists subprocessors, contact emails, and effective dates, and is linked from the product.
- [ ] A dry-run against a seeded user demonstrates successful export and delete within the stated SLA.
## Validation:
- [ ] Automated/manual checks confirm analytics are blocked before consent and enabled after acceptance; export/delete flows are exercised on a test user.
