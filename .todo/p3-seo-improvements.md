# SEO improvements

## Description:
Outcome:
- Landing and docs pages ship correct titles, descriptions, canonical URLs, and OpenGraph/Twitter cards.
- CLS/LCP are within “good” thresholds for the homepage and docs.

Current state / gaps:
- Unknown meta tags/canonicals; no sitemap/robots; possible CLS from late-loading fonts/assets.
- Contact/booking pages may not set structured data.

Scope:
- Metadata: titles/descriptions per page, canonical tags, OpenGraph/Twitter images.
- Sitemap + robots.txt covering marketing + docs.
- Performance: ensure font loading strategy, image optimization, and no layout shift from hero media.
- Structured data: organization + product FAQ if applicable.
- Analytics/consent alignment with cookie banner (if enabled).

Implementation outline:

## Acceptance Criteria:
- [ ] Add metadata config in Next.js layout files; generate OG images/static assets per page
- [ ] Add JSON-LD for organization/contact; optional FAQ for common questions
- [ ] All marketing pages have non-empty title/description and OG/Twitter cards
- [ ] Sitemap lists marketing + docs; robots.txt allows crawl of public pages
- [ ] Make marketing/docs pages crawlable, fast, and metadata-complete
## Validation:
- [ ] Run Lighthouse on homepage/docs, address LCP/CLS issues (preload hero media, font-display swap).
- [ ] Lighthouse SEO score ≥ 95 on homepage and docs index.
- [ ] No major CLS reported in Lighthouse/CrUX-style throttling for hero sections.
