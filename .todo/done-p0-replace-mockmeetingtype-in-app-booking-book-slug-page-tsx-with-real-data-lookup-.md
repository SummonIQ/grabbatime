# Booking page: load meeting type by slug (no mockMeetingType)

## Description:
Outcome:
- `/book/[slug]` renders real meeting type + host info based on the slug.

Current State (in this repo):
- `app/(booking)/book/[slug]/page.tsx` uses `mockMeetingType`.
- Existing meeting type APIs are authenticated and ID-based; there is no public slug lookup endpoint yet.

## Acceptance Criteria:
- [ ] Add a public read endpoint, e.g.:
- [ ] Meeting type name/description/duration/color/buffers
- [ ] Host display name + avatar (no private info)
- [ ] MeetingTypeId (needed for booking creation)
- [ ] Update the booking page to:
- [ ] Fetch by slug on load
- [ ] Handle 404 (unknown slug) with a friendly error page
- [ ] Use returned meeting type values (instead of mocks)
