# Fix Turbopack SVG rule (`@svgr/webpack` missing)

## Description:
Outcome:
- Dev/build doesn’t fail due to a missing SVG loader dependency.

Current State (in this repo):
- `next.config.ts` includes a Turbopack rule using `@svgr/webpack`.
- `@svgr/webpack` is not listed in `package.json`.

Implementation options:
Option A: install the missing loader:
- Add `@svgr/webpack` as a dev dependency and confirm Turbopack supports this rule for your Next version.

Option B: remove/replace the rule:

## Acceptance Criteria:
- [ ] If you’re not importing SVGs as React components, remove the rule entirely
- [ ] If you are, switch to a supported approach for Next 16/Turbopack
