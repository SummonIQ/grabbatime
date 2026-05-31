## P2 — Documentation site completeness

## Description:
Docs nav and docs landing link to pages that don’t exist yet (they will 404). Either build them or remove the links:


Details:
- Decide: build the page(s) vs remove links so docs don’t 404.
- Create `app/docs/design-system/spacing/page.tsx` (or remove the nav link)
- If removing links, update all references in: `app/docs/layout.tsx`, `app/docs/page.tsx`, `app/docs/design-system/page.tsx`, `docs/README.md`.
- If building pages, ensure they have real content (not placeholders) and match the docs IA.

## Acceptance Criteria:
- [ ] Feature works end-to-end and the UI does not claim unavailable functionality.
