# Performance optimization

## Description:
Outcome:
- Fast first load and navigation; minimal hydration cost; predictable API latency.
- No obvious jank on booking calendars or dashboard tables.

Current state / gaps:
- Turbopack build instability noted; unknown bundle sizes and API latency.
- Mock removal may increase data loading without caching.

Scope:
- Measure and budget: set LCP/TTFB targets for homepage + booking + dashboard.
- Client bundle trims: code-split heavy components, remove unused deps, lazy-load charts.
- API latency: add indexes on bookings/meeting types, reduce N+1 queries.
- Caching: HTTP caching for static marketing/docs, ISR/Cache for public meeting-type lookup if safe.
- Image/font strategy: optimized hero images, font preloads where needed.

Implementation outline:

## Acceptance Criteria:
- [ ] Instrument
- [ ] Add Web Vitals logging (Next.js) to surface poor LCP/CLS/FID in analytics
- [ ] Profile API routes with timing logs; add Prisma query logging in dev
- [ ] Optimize client
- [ ] Dynamic import charts/large UI; avoid shipping dashboard code to booking routes
- [ ] Audit dependencies; tree-shake unused icons/components
- [ ] Optimize server/data
- [ ] Add DB indexes for common queries (bookings by user/time range, meeting types by slug)
- [ ] Cache stable lookups (public meeting type) with revalidation; avoid excessive parallel queries
- [ ] Booking calendar renders within budget (slots visible <2s on warm data)
- [ ] Dashboard tables/charts load without blocking main thread; navigation feels instant via caching/prefetch
- [ ] Improve page speed (LCP/TTI) for marketing, booking, and dashboard views
## Validation:
- [ ] Testing
- [ ] Run Lighthouse against homepage/booking.
- [ ] Homepage and booking page score ≥90 performance in Lighthouse on a throttled profile.
