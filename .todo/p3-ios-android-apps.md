# iOS + Android apps

## Description:
Outcome:
- Hosts can view upcoming bookings, respond to reschedule/cancel, and adjust availability from mobile.
- Push notifications for new bookings/changes; offline-friendly list caching.

Current state / gaps:
- No mobile app or mobile-specific APIs; only responsive web.
- No push notification infrastructure.

Scope (MVP):
- Platforms: iOS + Android via React Native/Expo.
- Features: login, list upcoming/past bookings, booking detail with cancel/confirm actions, basic availability toggle.
- Push notifications: new booking, cancellation, reschedule.
- Deep links: open booking detail from notification.

Implementation outline:

## Acceptance Criteria:
- [ ] Mobile-friendly API endpoints exist (pagination, auth token exchange/device code) and a push token registration endpoint stores per-device tokens.
- [ ] React Native/Expo app ships screens for login, bookings list/detail, and settings (notification toggle) using secure token storage.
- [ ] Push notifications are sent on new/canceled/rescheduled bookings via Expo Push/FCM/APNs and deep link to the correct booking detail.
- [ ] Offline/poor network state shows cached bookings and refresh controls instead of blank errors; hosts can cancel/reschedule where allowed.
## Validation:
- [ ] Device/emulator tests cover login → view bookings → cancel/reschedule and verify push notifications open the correct detail screen.
