## P2 — Documentation site completeness

## Description:
Docs nav and docs landing link to pages that don’t exist yet (they will 404). Either build them or remove the links:


Details:
- Decide: build the page(s) vs remove links so docs don’t 404.
- Create `app/docs/development/architecture/page.tsx` (or remove the nav link)
- If removing links, update all references in: `app/docs/layout.tsx`, `app/docs/page.tsx`, `app/docs/design-system/page.tsx`, `docs/README.md`.
- If building pages, ensure they have real content (not placeholders) and match the docs IA.

## Acceptance Criteria:
- [ ] Navigating to the docs route(s) does not 404
- [ ] Docs nav and docs landing contain only real, working links
