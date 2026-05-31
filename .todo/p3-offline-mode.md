# Offline mode

## Description:
Outcome:
- Users can open the app offline to view recent bookings and queue simple actions that sync later.
- Sync conflicts are handled safely when connectivity returns.

Current state / gaps:
- No offline caching or sync queue; relies entirely on live APIs.

Scope (MVP):
- Cache recent bookings and meeting types locally (IndexedDB/AsyncStorage).
- Allow creating/canceling bookings offline by queueing requests; mark pending until sync.
- Show connectivity status and conflict resolution (e.g., booking slot no longer available).

Implementation outline:

## Acceptance Criteria:
- [ ] Key queries (bookings, meeting types) hydrate from an offline cache before network fetch and show a stale indicator when offline.
- [ ] An action queue stores create/cancel actions offline with retry/backoff and conflict handling on reconnect; pending actions are visible with cancel/retry controls.
- [ ] Opening offline shows cached bookings/meeting types instead of errors, and reconnecting syncs pending actions; conflicts surface clear errors to the user.
- [ ] Users can see when data last synced and whether current data is stale.
## Validation:
- [ ] Simulate offline/online transitions in Playwright/Expo to verify cache load, pending action queueing, and conflict handling on reconnect.
