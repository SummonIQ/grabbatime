# Webhooks system (endpoints, signing, retries)

## Description:
Outcome:
- Users can register webhook endpoints and reliably receive event deliveries with signatures and retries.

Current State (in this repo):
- No webhook models, endpoints, or delivery worker exist yet.
- Marketing/docs imply webhooks exist (or will).

Proposed Implementation:
Data model:
Add models such as:
- `WebhookEndpoint` (userId/teamId, url, secret, enabled, eventSubscriptions, createdAt)
- `WebhookDelivery` (endpointId, eventType, payload, status, attemptCount, nextAttemptAt, lastError)

Event catalog (define first):
Start with a small set:
- `booking.created`
- `booking.cancelled`
- `booking.rescheduled`
- `meeting_type.created/updated/deleted` (optional)

Signing:
- Sign payloads with HMAC (include timestamp header).
- Document verification steps for consumers.

Delivery + retries:
- Async delivery worker (pairs with the “scheduler/queue” todo):
  - Exponential backoff
  - Max attempts
  - DLQ / “paused endpoint” after repeated failures

Endpoint management UI:

## Acceptance Criteria:
- [ ] Create/list/update/delete endpoints in dashboard
- [ ] Show delivery logs and last error
- [ ] Retries work and stop after max attempts
- [ ] Users can rotate signing secret without downtime
- [ ] Webhooks system (endpoint management, signing secrets, retries, event catalog)
## Validation:
- [ ] Test endpoint receives signed deliveries for booking events.
