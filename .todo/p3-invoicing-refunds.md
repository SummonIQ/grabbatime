# Invoicing + refunds

## Description:
Outcome:
- Hosts can charge for bookings, send invoices/receipts, and issue refunds or voids with an audit trail.
- Guests receive clear payment confirmations and refund notices.

Current state / gaps:
- No payment backend is wired; “paid appointments” are roadmap-only.
- No data model for invoices, payments, or refunds; no provider integration.

Scope:
- Data model: `Invoice`, `Payment`, `Refund` linked to `Booking` + customer contact.
- Provider: Stripe as primary (cards + wallets); abstract to swap later.
- Flows:
  - Issue invoice when a paid meeting type is booked.
  - Collect payment via hosted page or embedded elements.
  - Persist webhook events for success/failure/refund and sync booking status.
  - Support partial and full refunds with reason + user who initiated.
- Artifacts: email invoice, receipt, refund confirmation (HTML + plaintext).
- Dashboard UI: invoice/payment timeline on booking detail + CSV export.

Implementation outline:

## Acceptance Criteria:
- [ ] Stripe products/prices are created per paid meeting type; bookings create PaymentIntents/Checkout Sessions and webhooks (with signature validation + idempotency) update paid/failed/refunded status.
- [ ] Booking UI shows price and a payment-required step with error handling and receipt link; dashboard shows payment status badges and allows refunds with confirmation/reason.
- [ ] Paid meeting types can be booked end-to-end; invoices/payments are persisted and visible with status/timestamps; refunds update status and notify the guest without double-refunds; secrets remain server-side.
## Validation:
- [ ] Automated tests mock provider webhooks and cover success/failure/refund paths, double-refund prevention, and currency formatting.
