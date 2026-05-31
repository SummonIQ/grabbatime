# Marketing Feature Audit

Last reviewed: 2026-03-19

This audit compares the current marketing claims in [app/page.tsx](/Users/steven/Projects/grabbatime/app/page.tsx), [app/(marketing)/features/page.tsx](/Users/steven/Projects/grabbatime/app/(marketing)/features/page.tsx), and [app/(marketing)/pricing/page.tsx](/Users/steven/Projects/grabbatime/app/(marketing)/pricing/page.tsx) against implemented product behavior in the app.

## Implemented or mostly implemented

- Unlimited bookings: booking creation and management are live.
- Calendar sync for availability blocking: Google, Microsoft, Apple, and ICS imports exist for conflict checks and slot generation.
- Email confirmations and reminders: booking emails and reminder scheduling are implemented.
- Custom booking page URL: public booking pages exist per meeting type.
- Basic team management: teams, members, and roles exist.
- Basic page customization: brand colors, copy, and logo settings exist behind paid plans.
- Early public API access: API keys, OpenAPI, and `GET /api/v1/meeting-types` exist.

## Claimed but missing or materially incomplete

### 1. Webhooks

- Claimed on home, features, pricing, help, and status pages.
- Current state: no webhook endpoint model, no user-facing webhook management API, no outbound delivery from booking events.
- What we need:
  - Store webhook endpoints per user.
  - Sign outbound payloads.
  - Deliver booking lifecycle events with retries / delivery logging.
  - Add dashboard management UI.

### 2. Round-robin and advanced routing

- Claimed on home, features, and pricing pages.
- Current state: teams exist, but booking flow targets one host via `meetingType.userId`; there is no routing engine, no pooled meeting ownership, and no collective availability computation.
- What we need:
  - Model bookable team-owned meeting types or routing rules.
  - Compute candidate hosts from team membership and availability.
  - Assign hosts fairly and persist the assignment.
  - Update booking pages and dashboards for routed/team events.

### 3. Advanced analytics and reporting

- Claimed on home, features, and pricing pages.
- Current state: PostHog page/event capture exists and dashboard stats show only total bookings, this week, active meeting types, and average duration.
- What we need:
  - Define reporting metrics and retention windows.
  - Aggregate booking outcomes by type, source, cancellation, and no-show proxies.
  - Add analytics dashboard pages/components.
  - Decide whether analytics is product telemetry only, customer-facing reporting, or both.

### 4. Payment collection

- Claimed on home, features, and pricing pages.
- Current state: Stripe subscription billing exists for GrabbaTime plans, but bookings do not collect guest payments.
- What we need:
  - Add payment requirements to meeting types.
  - Create checkout/payment intents for guests during booking.
  - Confirm payment before finalizing booking.
  - Handle refunds/cancellations.

### 5. CRM integrations

- Claimed on home, features, and pricing pages.
- Current state: none found beyond placeholder copy.
- What we need:
  - Pick initial CRM targets.
  - Add OAuth/app credentials, contact upsert, and booking event sync.
  - Expose connection management and failure handling.

### 6. AI scheduling suggestions

- Claimed on home, features, and pricing pages.
- Current state: no AI recommendation or scheduling assistance flow exists.
- What we need:
  - Define product behavior first: slot ranking, suggested availability, or assistant UX.
  - Add model-backed ranking and user-visible explanations.
  - Gate behind plan/feature flags if needed.

### 7. Video meeting links

- Claimed on home/pricing and integrations page.
- Current state: Zoom/Meet/Teams are marketing cards only; no meeting link generation in booking flow or meeting type settings.
- What we need:
  - Add conferencing provider connections.
  - Store provider choice per meeting type.
  - Generate and persist meeting links at booking creation/reschedule.
  - Include links in emails and booking management views.

### 8. Custom domains / full white-labeling

- Claimed on home/features/pricing.
- Current state: booking page theming exists, but there is no domain mapping, hostname-based rendering, or email branding system.
- What we need:
  - Domain ownership verification and TLS strategy.
  - Hostname-aware routing/rendering.
  - Brand-aware assets/email templates.

### 9. Mobile apps

- Claimed explicitly in the homepage FAQ.
- Current state: no native mobile app codebase and no mobile-specific backend surface.
- What we need:
  - Either remove the claim or build actual iOS/Android clients.

## Priority order

Recommended build order based on claim frequency, implementation cost, and leverage from existing code:

1. Webhooks
2. Video meeting links
3. Advanced analytics
4. Payment collection
5. Round-robin / team routing
6. CRM integrations
7. AI scheduling
8. Custom domains
9. Mobile apps

## Started in this branch

- Webhook infrastructure
