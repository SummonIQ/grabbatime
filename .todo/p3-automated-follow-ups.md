# Automated follow-ups (post-meeting emails)

## Description:
What this is:
Automatically send post-meeting emails (thank you, recap, feedback request). “AI-generated personalized follow-ups” is an optional enhancement on top of a solid template-based v1.

Related feature spec:
- **Automated Follow-ups**: AI-generated personalized follow-up messages
- **Follow-ups**: Automated thank you emails and feedback requests

Scope (practical v1):
- Template-based follow-ups (no AI):
  - “Thanks for meeting” email sent after meeting end time
  - Optional feedback link (e.g. Typeform/Google Form)
- Configurable per meeting type:
  - enable/disable follow-ups
  - delay (e.g. 1h after end)
  - email subject/body template

Dependencies:
- Email delivery module: `.todo/p1-wire-email-delivery-resend-env-vars-exist-for.md`
- Scheduler/queue/cron for delayed jobs: `.todo/p1-add-scheduler-queue-for-reminders-cron-background-job-or-provider.md`

Implementation outline:
- Data model:
  - Store follow-up settings per meeting type (or per user) and track sent follow-ups per booking (idempotency).
- Scheduler:
  - Query for bookings that ended in the last N minutes where follow-up should be sent and hasn’t been sent.
- Email content:
  - Include meeting details + optional feedback URL.

AI enhancement (later):

## Acceptance Criteria:
- [ ] Add an AI provider to generate personalized copy using:
- [ ] Meeting type name/description
- [ ] Guest notes
- [ ] (optional) host-provided “talking points”
- [ ] Guardrails:
- [ ] Always allow host to preview/approve templates
- [ ] Avoid hallucinating commitments and sensitive data
- [ ] Follow-up sends once per booking (no duplicates on retries)
- [ ] Cancelled bookings do not receive follow-ups
- [ ] Host can enable/disable follow-ups per meeting type and see the template used
- [ ] Automated follow-ups
