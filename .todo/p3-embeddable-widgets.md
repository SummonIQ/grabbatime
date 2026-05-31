# Embeddable widgets

## Description:
Outcome:
- Hosts can drop a script/snippet into their website/CMS to embed the booking experience.
- Widget respects the same availability, buffers, branding, and analytics as the main booking page.

Current state / gaps:
- Only standalone booking page exists; no embeddable script or iframe experience.
- No cross-origin communication or host page styling guidance.

Scope:
- Embed options: inline iframe widget + floating modal launcher.
- Configuration: meeting type slug, theme (light/dark/custom colors), language, initial timezone.
- Security: optional allowlisted domains; protect against clickjacking.
- Analytics: emit events for view/start/complete; support PostHog/Sentry hooks.

Implementation outline:

## Acceptance Criteria:
- [ ] A JS loader + React wrapper are published that inject an iframe widget with theme/lang/slug params and support inline + floating modal modes.
- [ ] The booking app exposes an embed-friendly layout (no nav) with theme overrides and a postMessage channel for resize and events (view/completed).
- [ ] Embedding the snippet in a static page allows completing a booking end-to-end, with no scroll traps and correct dynamic resizing.
- [ ] Snippet attributes configure meeting type and theme, and events (view/completed) emit for analytics; documentation covers installation on common CMS and accessibility/SEO guidance.
## Validation:
- [ ] Manual and automated embeds in a sample static page verify booking completion, resizing, and cross-origin constraints.
