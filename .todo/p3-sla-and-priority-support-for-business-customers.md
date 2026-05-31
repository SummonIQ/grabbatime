# SLA & priority support (enterprise)

## Description:
Outcome:
- Enterprise customers know their response/resolution targets and how to reach support quickly.
- Support commitments are enforced in tooling (routing, pager) and reflected in contracts.

Current state / gaps:
- No plan enforcement or entitlement model yet (see subscriptions).
- No support channel surfaced in the app beyond the generic contact form.

Scope:
- Define SLAs (response/resolution) and coverage hours; publish in docs and contracts.
- Build entitlement checks: which plan gets priority routing + faster response.
- In-app support entry point: priority contact form with routing metadata (tenant, severity).
- Alerting/ops: pager rules for P1/P0 incidents; status page linkage.
- Reporting: monthly SLA performance summary.

Implementation outline:

## Acceptance Criteria:
- [ ] Data/entitlements
- [ ] Store tenant escalation contacts and escalation runbook links
- [ ] Support intake
- [ ] In-app support form flagged with tenant + severity; route to support queue (email/helpdesk)
- [ ] Auto-ack emails with SLA expectations and status page link
- [ ] Ops/process
- [ ] PagerDuty/on-call rotation for P0/P1 tickets
- [ ] Incident template and postmortem expectation for SLA breaches
- [ ] Enterprise tenants have a documented SLA page linked from the app and contracts
- [ ] Support requests from enterprise tenants are routed with priority metadata and acknowledgements
- [ ] SLA performance can be reported (met/missed counts) per period
- [ ] Offer enterprise-grade support SLAs, escalation paths, and in-product contact options
## Validation:
- [ ] Testing
- [ ] Simulate enterprise tenant submission; verify routing and auto-ack.
- [ ] Unit tests on entitlement guardrails.
