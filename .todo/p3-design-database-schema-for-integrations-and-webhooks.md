# Design database schema for integrations & webhooks

## Description:
Outcome:
- Webhook deliveries, retries, secrets, and integration connections are first-class data with observability.
- Future connectors (Slack, CRM, Zapier) share the same core tables and event model.

Current state / gaps:
- No tables for webhook endpoints, deliveries, secrets, or integration tokens.
- Event catalog not formalized; retries not persisted.

Scope:
- Entities:
  - `WebhookEndpoint` (url, secret, status, owner user/team, metadata).
  - `WebhookEventType` catalog and versioning.
  - `WebhookDelivery` with status, attempt count, response code/body, next retry time, idempotency key.
  - `IntegrationConnection` for OAuth/API-key based connectors (provider, tokens, scopes, expiresAt).
- Access control: endpoints scoped to user/team/tenant.
- Operational metadata: last success/failure times; disable after repeated failures.

Implementation outline:

## Acceptance Criteria:
- [ ] Data modeling
- [ ] Add Prisma models with appropriate indexes (endpoint id, event type, status, next retry)
- [ ] Include soft-delete flags where useful to retain history
- [ ] Event pipeline
- [ ] Emit normalized event payloads with version; store before dispatch
- [ ] Background dispatcher reads pending deliveries, sends signed requests, updates status, schedules retries with backoff
- [ ] Dashboard/UX
- [ ] Surfaces for endpoint management, rotating secrets, viewing recent deliveries with codes/latency
- [ ] Ability to replay a delivery with a new signature
- [ ] Webhook endpoints and deliveries persist to the DB with history
- [ ] Secrets can be rotated without losing history; events are versioned and documented
- [ ] Define and implement the persistence model for outbound webhooks and third-party integrations
## Validation:
- [ ] Testing
- [ ] Unit tests for signing, retries, exponential backoff limits.
- [ ] Integration tests for event creation → delivery persistence → retry on 500.
- [ ] Failed deliveries retry with capped backoff; manual replay works.
