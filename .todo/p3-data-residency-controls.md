# Data residency controls

## Description:
What this is:
Let customers choose where their data lives (e.g. US vs EU) and keep it in-region for storage, processing, and backups.

Related feature spec:
- **Data Residency**: Choose where your data is stored

Scope (practical v1):
- Add an “account/workspace region” setting (selected at creation; changing later may be a migration project).
- Ensure primary storage is region-scoped:
  - Postgres (separate clusters per region, or separate schemas + strict routing)
  - Object storage (uploads/attachments) in-region
  - Email provider configuration (sender domains/routing considerations) if required
- Keep operational data in scope:
  - Backups stay in-region
  - Logs/analytics: either region-scoped or clearly documented as out-of-region
- Document what is and isn’t covered (e.g., error tracking/analytics may be non-resident unless you choose regioned vendors).

Key design decisions:

## Acceptance Criteria:
- [ ] Multi-tenant vs single-tenant isolation model per region
- [ ] “Region locked” accounts vs supporting region migrations
- [ ] What counts as “customer data” (DB + files + logs + analytics)
- [ ] Compliance targets (GDPR, SOC2, HIPAA, etc) and whether residency is a states whether residency is a hard requirement versus best-effort
- [ ] A workspace is created with a region and all persisted data is stored in that region
- [ ] Requests are routed to the correct region (no cross-region data reads/writes)
- [ ] Backups and exports for that workspace are generated and stored in-region
- [ ] Data residency controls
