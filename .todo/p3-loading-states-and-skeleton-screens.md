# Loading states and skeleton screens

## Description:
Outcome:
- Users always see progress indicators and skeletons while data loads; no content flashes or layout jumps.
- Booking/availability pages clearly distinguish loading vs. empty vs. error.

Current state / gaps:
- Many dashboard pages render nothing until data resolves (mock placeholders now removed).
- Some routes throw raw errors instead of showing retry affordances.

Scope:
- Booking surface: meeting-type lookup, slot generation, booking submission/confirmation.
- Dashboard: meeting types, bookings, availability, team, integrations, settings, stats.
- Marketing/docs: contact form submit state.
- Skeleton styles aligned with design system (cards, list rows, charts).

Implementation outline:

## Acceptance Criteria:
- [ ] Add shared skeleton components (list/table rows, chart cards) and a minimal shimmer token in the design system
- [ ] Add retry buttons + user-friendly copy for network/API errors
- [ ] Ensure submit buttons have pending/disabled states with spinner text for all forms (booking, meeting types, settings, contact)
- [ ] Each data grid/list shows a skeleton placeholder while fetching, not a blank page
- [ ] All forms show a disabled state with spinner text while submitting, and errors are rendered inline
- [ ] Booking page still shows host/meeting info while slots load; slots area skeletons until data arrives
- [ ] No raw error stacks reach the user; errors have actionable retry/refresh guidance
- [ ] P0 tasks that replace mocks with real data: meeting types, bookings, availability, integrations
- [ ] Add purposeful loading, empty, and error states across dashboard and booking flows
## Validation:
- [ ] Test slow-network scenarios with `--throttle` in Playwright and ensure no layout shift (CLS) on hydration.
