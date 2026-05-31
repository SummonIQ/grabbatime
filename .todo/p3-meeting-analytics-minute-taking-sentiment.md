# Meeting analytics (notes, sentiment)

## Description:
Outcome:
- Hosts receive structured summaries and action items after meetings.
- Sentiment or follow-up signals indicate meeting quality; data ties back to bookings.

Current state / gaps:
- No call recording/transcription; no attachment of notes to bookings.
- No consent UX for recording/processing audio.

Scope:
- Input: assume video provider supplies recording/transcript or host uploads notes (MVP: manual transcript upload or simple note entry).
- Outputs: summary, key decisions, action items, sentiment score, attendees list.
- UX: attach notes to booking detail; allow edits; send follow-up email with summary if enabled.
- Compliance: consent messaging and data retention settings.

Implementation outline:

## Acceptance Criteria:
- [ ] Booking data stores transcript location and generated summary/action items; sentiment/quality signal is stored per booking.
- [ ] LLM processing can generate notes from a transcript/host-provided text and can be retried; prompt/version metadata is retained.
- [ ] Booking detail shows notes (editable by host) and sentiment badge; optional email follow-up includes summary/action items when enabled.
- [ ] Consent and retention messaging is shown before processing recordings/transcripts, and processing honors those settings.
## Validation:
- [ ] Unit tests cover parsing/prompt scaffolding and an end-to-end flow: upload transcript → summary generated → visible in dashboard/email.
