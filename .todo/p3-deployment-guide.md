# Deployment guide

## Description:
Outcome:
- Engineers can deploy to staging/production with a documented, automated process.
- Required secrets, migrations, and background workers are called out explicitly.

Current state / gaps:
- README/QUICKSTART focus on local dev; no production deploy steps or infra choices documented.
- Background jobs (reminders, webhooks) are not described operationally.

Scope:
- Target stack: Next.js app (server/render), database (Postgres), background worker/queue, object storage for assets (if needed), email provider keys.
- Required env vars with descriptions and defaults; secret management guidance.
- Build steps (install, generate prisma, lint/test optional, build, start) and runtime commands.
- Health checks and monitoring basics.
- Rollback guidance and migration strategy during deploy.

Implementation outline:

## Acceptance Criteria:
- [ ] Infra reference architectures (Vercel + external DB; container/K8s; Fly.io) with pros/cons
- [ ] CI/CD example pipeline YAML snippets
- [ ] Migration + seed steps during deploy; handling env var changes
- [ ] Background jobs: how to schedule reminders/queues (e.g., cron worker)
- [ ] Observability: logs, metrics, alerting suggestions
- [ ] A new engineer can deploy to a fresh environment following the guide without guessing env vars
- [ ] Guide covers migrations, background jobs, and rollbacks
- [ ] Links to relevant scripts exist (build/start/migrate/seed), and commands succeed on CI-like machine
- [ ] Provide a repeatable deployment playbook (env, infra, build steps, health checks)
