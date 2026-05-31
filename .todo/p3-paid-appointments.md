# Paid appointments

## Description:
Outcome:
- Guests pay during booking; bookings are confirmed only after successful payment.
- Hosts see payment status in the dashboard and in notifications.

Current state / gaps:
- No payment integration or paid flag on meeting types.
- Booking flows do not handle payment-required states.

Scope:
- Meeting type settings: price, currency, refund policy, whether payment is required to confirm.
- Booking flow: payment step integrated with provider checkout; handle failure/cancel paths.
- Webhooks: sync payment status and update booking.
- Notifications: include payment status and receipt link.

Implementation outline:

## Acceptance Criteria:
- [ ] Meeting types store price/currency/refund policy and a payment-required flag; bookings store payment status and provider IDs for reconciliation.
- [ ] Stripe (or chosen provider) creates price/products per meeting type, and Checkout/PaymentIntent is used; webhooks (validated) update booking payment status.
- [ ] Booking page requires a payment step before confirmation, handles failure/cancel paths, and prevents double-booking without payment (idempotent/transactional).
- [ ] Dashboard shows paid/unpaid badge and links to invoice/receipt; guests receive a receipt and hosts can view payment history per booking.
## Validation:
- [ ] Automated tests cover happy path, failure, and webhook replay to ensure payment status updates and no duplicate bookings without payment.
