# Fix `npm run lint` (Next CLI `next lint` issue)

## Description:
Outcome:
- `npm run lint` works reliably in local dev and CI.

Current State (in this repo):
- `package.json` defines `"lint": "next lint"`.
- The repo already has `eslint` + `eslint-config-next` installed.

Implementation options:
Option A (simplest): use ESLint directly:
- Change script to: `eslint .` (and optionally `--max-warnings=0` in CI).

Option B: keep `next lint`:

## Acceptance Criteria:
- [ ] Feature works end-to-end and the UI does not claim unavailable functionality.
