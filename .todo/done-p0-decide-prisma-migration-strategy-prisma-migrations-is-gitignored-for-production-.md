# Decide Prisma migration strategy (migrations are gitignored)

## Description:
Outcome:
- DB schema changes are reproducible for new devs and production deploys.

Current State (in this repo):
- `.gitignore` ignores `/prisma/migrations`.
- Prisma scripts exist (`prisma migrate dev`, `prisma db push`, etc.) but without migrations committed, production setup is ambiguous.

Decision checklist:

## Acceptance Criteria:
- [ ] If you want repeatable environments (recommended):
- [ ] If you want schema-push workflow (not recommended for prod):
- [ ] A new developer can run the documented commands and end up with the correct schema
- [ ] Production deploy has a clear, automated DB migration step
