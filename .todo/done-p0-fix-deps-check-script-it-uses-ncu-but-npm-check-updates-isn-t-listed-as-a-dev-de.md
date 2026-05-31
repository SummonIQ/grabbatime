# Fix `deps:check` script (`ncu` missing) or remove it

## Description:
Outcome:
- `npm run deps:check` either works, or it doesn’t exist (no dead scripts).

Current State (in this repo):
- `package.json` defines `deps:check: "ncu -i --format group -p bun"`.
- `npm-check-updates` is not listed in `devDependencies`.

Implementation options:

## Acceptance Criteria:
- [ ] Remove the script if you don’t use it
- [ ] Running the script doesn’t error due to missing binaries
