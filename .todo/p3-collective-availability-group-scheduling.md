# Collective availability / group scheduling

## Description:
What this is:
Scheduling that finds the intersection of availability across multiple participants (team members and/or guests) and offers only times that work for everyone.

Related feature spec:
- **Collective Availability**: Find times that work for multiple team members
- **Group Scheduling**: Allow multiple participants to book the same slot

Scope (practical v1):
- Input: a set of participants (team members, or emails tied to connected calendars).
- Compute candidate slots by intersecting:
  - Each participant’s working hours (availability rules)
  - Calendar busy events (from connected calendars)
  - Meeting duration + buffers
  - Notice / max window limits (if configured)
- Booking flow:
  - Reserve a slot for all participants
  - Create events on all connected calendars (where authorized)
  - Send a single confirmation to all attendees

Key design decisions:

## Acceptance Criteria:
- [ ] Source of truth for availability:
- [ ] App-configured availability rules vs “whatever is free on calendar”
- [ ] How to handle partial connectivity:
- [ ] Some participants have calendar connections, others don’t
- [ ] Concurrency:
- [ ] How to prevent race conditions when multiple people try to book the same group slot
- [ ] Timezone UX:
- [ ] Display in guest timezone but compute intersection in a consistent way
- [ ] The slot picker only shows times that are available for every required participant
- [ ] Confirmation emails include all attendees and correct timezone display
- [ ] Collective availability / group scheduling
