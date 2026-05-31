# Accessibility audit

## Description:
Outcome:
- Keyboard-only and screen reader users can complete all core flows (publish meeting type, book, cancel).
- Components meet color contrast, focus visibility, and semantic markup requirements.

Current state / gaps:
- No automated a11y checks (Lighthouse/axe) in CI.
- Unknown contrast/focus states for dashboard components; forms may lack labels/ARIA.

Scope:
- Pages: marketing homepage, contact, booking flow, dashboard (meeting types, availability, bookings).
- Components: buttons/links, form fields, tables, modals/drawers, toasts.
- Media: alt text for logos/illustrations; decorative images hidden from AT.

Implementation outline:

## Acceptance Criteria:
- [ ] Axe/Lighthouse audits on marketing, booking, and dashboard pages show zero critical/serious issues and WCAG 2.1 AA criteria are met.
- [ ] Inputs have explicit labels/aria-describedby and required/invalid states are announced by screen readers.
- [ ] Focus is visible and correctly managed (including modals/drawers), and contrast meets AA for text and controls.
- [ ] Keyboard-only users can complete core flows (publish meeting type, book, cancel) without without traps; controls remain accessible.
## Validation:
- [ ] Run axe-core/Lighthouse on key routes and document before/after violations.
- [ ] Manually keyboard-test focus order and modal behavior on marketing, booking, and dashboard pages.
- [ ] Add Playwright axe checks (or equivalent) for booking and dashboard pages to catch regressions.
