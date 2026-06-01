<!-- SUMMONIQ-OSS-HEADER:START -->
<div align="center">

  <img src="public/logo.svg" alt="Grabbatime logo" width="112">

  <h1>Grabbatime</h1>
  <p>Modern scheduling platform. The free alternative to Calendly with Pro features available.</p>

  <p>
    <a href="https://github.com/SummonIQ/grabbatime"><img alt="Repository" src="https://img.shields.io/badge/github-SummonIQ%2Fgrabbatime-24292f?logo=github"></a>
    <a href="https://unlicense.org/"><img alt="License: Unlicense" src="https://img.shields.io/badge/license-Unlicense-blue.svg"></a>
  </p>

</div>

---
<!-- SUMMONIQ-OSS-HEADER:END -->
# GrabbaTime

Modern scheduling platform. The free alternative to Calendly with Pro features available.

## Quickstart

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Fill in: DATABASE_URL, BETTER_AUTH_SECRET, RESEND_API_KEY, etc.

# Push database schema
npx prisma db push

# Generate Prisma client
npx prisma generate

# Start dev server (port 10070)
npm run dev
```

Open [http://localhost:10070](http://localhost:10070).

## Features

### Free

- Unlimited bookings with 2 meeting types
- Availability scheduling (weekly hours, buffers, min notice, booking limits)
- Calendar sync (Google Calendar, Outlook, Apple iCloud, ICS)
- Email confirmations and reminders (24h + 1h)
- SMS reminders via Sinch
- Webhooks with signing and delivery tracking
- Guest cancellation and rescheduling via secure token links
- Public API with API key auth, scopes, and rate limiting
- Username-based booking URLs (grabbatime.com/you/meeting)
- Time zone detection with guest override
- Dark/light mode

### Pro ($12/mo)

- Unlimited meeting types
- Custom branding (colors, headlines, backgrounds)
- Custom domains
- Workflows (email, SMS, webhook actions on booking events)
- Advanced analytics
- AI scheduling suggestions
- Developer tools (webhooks, API keys)
- Payment collection via Stripe

### Coming Soon

- Round-robin team routing
- CRM integrations (HubSpot, Salesforce)
- Video conferencing auto-links (Zoom, Google Meet, Teams)

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database**: PostgreSQL + Prisma
- **Auth**: better-auth (email/password + Google OAuth + 2FA)
- **Email**: Resend
- **SMS**: Sinch
- **Payments**: Stripe
- **Analytics**: Vercel Analytics (with cookie consent)
- **Hosting**: Vercel

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Yes | Auth session secret |
| `RESEND_API_KEY` | Yes | Resend email API key |
| `RESEND_FROM_EMAIL` | Yes | Sender email address |
| `NEXT_PUBLIC_HOST` | Yes | App URL (http://localhost:10070 locally) |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | No | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | No | Stripe webhook signing secret |
| `SINCH_API_TOKEN` | No | Sinch SMS API token |
| `SINCH_FROM_NUMBER` | No | Sinch sender phone number |
| `CRON_SECRET` | No | Secret for cron job auth |
| `OPENAI_API_KEY` | No | For AI suggestions + changelog generation |

## Project Structure

```
app/
  (auth)/          # Sign in, sign up, 2FA
  (booking)/       # Public booking pages
  (dashboard)/     # Authenticated dashboard
  (marketing)/     # Landing, features, pricing, changelog
  api/             # API routes
components/
  ui/              # shadcn/ui components
  dashboard/       # Dashboard-specific components
  booking/         # Booking flow components
lib/               # Shared utilities, auth, db, email, sms
prisma/            # Database schema
data/              # Changelog entries
scripts/           # AI changelog generator
```

## License

Private.
