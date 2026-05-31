# Multi-language / i18n

## Description:
Outcome:
- Guests can book and receive emails in their preferred language; hosts can choose locales per page.
- Adding a new language follows a repeatable translation workflow.

Current state / gaps:
- UI strings likely hardcoded in English; no locale switcher or translations pipeline.
- Email templates not localized.

Scope:
- Localize: marketing pages, booking flow, dashboard core pages, system emails.
- Locale detection and selection: from URL, browser, or host setting on booking page.
- Translation management: JSON/message catalogs; process for adding/updating strings.
- RTL support considerations if needed later.

Implementation outline:

## Acceptance Criteria:
- [ ] Externalize strings into message catalogs; add lint to block new hardcoded strings
- [ ] Localize email templates; include fallback if translation missing
- [ ] Booking and marketing pages render in at least one additional language with a switcher
- [ ] Emails reflect the selected locale
- [ ] Adding a new locale requires only adding translation files and updating config—no code rewrite
- [ ] Localize marketing, booking, emails, and dashboard surfaces for multiple languages
## Validation:
- [ ] Testing: snapshot/unit tests for translations; manual QA for at least two locales (e.g., en/es).
