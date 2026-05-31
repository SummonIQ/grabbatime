/**
 * Data for /vs/[competitor] comparison pages. Used by the dynamic route and
 * a subtle link on the landing page. Each entry is designed to rank for
 * "{competitor} alternative" searches while staying honest.
 */

export type Competitor = {
  slug: string;
  name: string;
  headline: string;
  subheadline: string;
  // Short quip for the landing page link strip
  linkLabel: string;
  // SEO
  seoTitle: string;
  seoDescription: string;
  // Structured comparison rows — shown as a feature matrix
  rows: {
    feature: string;
    grabbatime: string | boolean;
    competitor: string | boolean;
    note?: string;
  }[];
  // Key differentiators displayed as highlight cards
  highlights: { title: string; description: string }[];
  // Pricing fact-check
  pricing: {
    grabbatime: { plan: string; price: string; note: string }[];
    competitor: { plan: string; price: string; note: string }[];
  };
  // Long-form SEO body paragraphs
  intro: string;
  whySwitch: string;
  whoItsFor: string;
};

const SHARED_GRABBATIME_PRICING = [
  { plan: 'Free', price: '$0', note: 'Forever, no card' },
  { plan: 'Pro', price: '$12/mo', note: 'All features' },
];

export const COMPETITORS: Competitor[] = [
  {
    slug: 'calendly',
    name: 'Calendly',
    headline: 'GrabbaTime vs Calendly',
    subheadline:
      'The free Calendly alternative that gives you Calendly Pro features without the Pro price.',
    linkLabel: 'vs Calendly',
    seoTitle: 'GrabbaTime vs Calendly — Free Calendly Alternative',
    seoDescription:
      'Side-by-side comparison of GrabbaTime and Calendly. See how the free Calendly alternative compares on pricing, calendar sync, team scheduling, workflows, analytics, payments, and more.',
    rows: [
      { feature: 'Meeting types on free plan', grabbatime: '2', competitor: '1' },
      { feature: 'Unlimited bookings', grabbatime: true, competitor: true },
      { feature: 'Calendar sync (Google, Outlook, Apple, ICS)', grabbatime: true, competitor: 'Google, Outlook, Apple' },
      { feature: 'Buffer times & minimum notice', grabbatime: 'Free', competitor: 'Paid' },
      { feature: 'Booking limits (per day / per week)', grabbatime: 'Free', competitor: 'Paid' },
      { feature: 'Team scheduling', grabbatime: 'Free', competitor: 'Paid ($20/mo)' },
      { feature: 'Guest self-serve reschedule/cancel', grabbatime: 'Free', competitor: true },
      { feature: 'Google Meet & Zoom auto-links', grabbatime: 'Free', competitor: 'Paid' },
      { feature: 'Custom branding (logo, colors)', grabbatime: 'Pro $12/mo', competitor: 'Paid $12/mo' },
      { feature: 'Custom domain', grabbatime: 'Pro $12/mo', competitor: 'Paid $20/mo' },
      { feature: 'Stripe payment collection', grabbatime: 'Pro $12/mo', competitor: 'Paid $16/mo' },
      { feature: 'Workflows & automations', grabbatime: 'Pro $12/mo', competitor: 'Paid $16/mo' },
      { feature: 'AI scheduling suggestions', grabbatime: 'Pro $12/mo', competitor: false },
      { feature: 'Slack & Discord notifications', grabbatime: 'Pro $12/mo', competitor: 'Slack only, paid' },
      { feature: 'Signed webhooks + retry', grabbatime: 'Pro $12/mo', competitor: 'Enterprise only' },
      { feature: 'Analytics heatmap + per-type drilldown', grabbatime: 'Pro $12/mo', competitor: false },
      { feature: 'CSV export for bookings', grabbatime: 'Free', competitor: 'Paid' },
    ],
    highlights: [
      {
        title: 'Free plan that actually works',
        description:
          'Calendly Free gives you one meeting type. GrabbaTime gives you two, plus buffers, booking limits, team scheduling, and guest self-serve — all without opening your wallet.',
      },
      {
        title: 'Pro is $12/mo and includes everything',
        description:
          'Calendly charges $12-$20/mo for different tiers just to unlock payments, workflows, or a custom domain. GrabbaTime Pro is one price and includes every Pro feature.',
      },
      {
        title: 'Built-in Slack and Discord notifications',
        description:
          'Paste an incoming webhook URL and get a formatted booking alert in your team channel. Calendly only supports Slack on higher tiers.',
      },
    ],
    pricing: {
      grabbatime: SHARED_GRABBATIME_PRICING,
      competitor: [
        { plan: 'Free', price: '$0', note: '1 event type' },
        { plan: 'Standard', price: '$12/mo', note: 'Unlimited events' },
        { plan: 'Teams', price: '$20/mo', note: 'Round robin + team features' },
        { plan: 'Enterprise', price: 'Custom', note: 'SSO, SCIM, SLA' },
      ],
    },
    intro:
      'Calendly pioneered the "share a link, pick a time" workflow, and it still handles that core job well. But over the years it has quietly paywalled the features most professionals consider table stakes — buffers, booking limits, group scheduling, payments, and analytics. GrabbaTime is a free Calendly alternative built with a simple rule: the features you actually need to run meetings stay free, and the $12/mo Pro plan unlocks advanced tooling without splitting it across three different pricing tiers.',
    whySwitch:
      'If you are bumping into Calendly\'s free plan limits — one event type, no buffers, no team scheduling — you are the exact person GrabbaTime is built for. You get two meeting types free, real calendar sync with Google, Outlook, Apple, and ICS, buffers and booking limits, team scheduling, and guest self-service. When you need analytics, workflows, custom branding, Stripe payments, or Slack/Discord notifications, Pro is $12/mo flat instead of Calendly\'s tiered pricing that charges you separately for each.',
    whoItsFor:
      'Solo consultants, sales teams, recruiters, customer success managers, coaches, and anyone running client meetings who is tired of hitting Calendly\'s free plan limits. If you want more than one meeting type without paying $12/mo, or if you need team scheduling without paying $20/mo, GrabbaTime saves you both time and money.',
  },
  {
    slug: 'cal-com',
    name: 'Cal.com',
    headline: 'GrabbaTime vs Cal.com',
    subheadline:
      'A hosted scheduling platform without the open-source setup burden or bloated feature matrix.',
    linkLabel: 'vs Cal.com',
    seoTitle: 'GrabbaTime vs Cal.com — Simpler Hosted Scheduling',
    seoDescription:
      'Comparing GrabbaTime and Cal.com. Hosted, zero-setup scheduling with a tighter free tier, clearer pricing, and less feature sprawl than Cal.com.',
    rows: [
      { feature: 'Fully hosted, zero setup', grabbatime: true, competitor: 'Hosted or self-host' },
      { feature: 'Meeting types on free plan', grabbatime: '2', competitor: 'Unlimited' },
      { feature: 'Unlimited bookings', grabbatime: true, competitor: true },
      { feature: 'Calendar sync', grabbatime: 'Google, Outlook, Apple, ICS', competitor: 'Google, Outlook, Apple, ICS' },
      { feature: 'Buffer times & minimum notice', grabbatime: 'Free', competitor: 'Free' },
      { feature: 'Team scheduling', grabbatime: 'Free', competitor: 'Paid $15/mo' },
      { feature: 'Guest self-serve reschedule/cancel', grabbatime: 'Free', competitor: 'Free' },
      { feature: 'Custom branding (logo, colors)', grabbatime: 'Pro $12/mo', competitor: 'Paid' },
      { feature: 'Stripe payment collection', grabbatime: 'Pro $12/mo', competitor: 'Paid' },
      { feature: 'Workflows & automations', grabbatime: 'Pro $12/mo', competitor: 'Paid' },
      { feature: 'AI scheduling suggestions', grabbatime: 'Pro $12/mo', competitor: false },
      { feature: 'Analytics heatmap + per-type drilldown', grabbatime: 'Pro $12/mo', competitor: 'Limited' },
      { feature: 'CSV export for bookings', grabbatime: 'Free', competitor: 'Paid' },
    ],
    highlights: [
      {
        title: 'Hosted from day one',
        description:
          'Cal.com is open source, but self-hosting it is a real project — Postgres, env vars, updates, maintenance. GrabbaTime is hosted, zero setup, and starts working the moment you sign up.',
      },
      {
        title: 'One focused product, not a feature catalog',
        description:
          'Cal.com keeps adding features faster than most teams can adopt them. GrabbaTime sticks to the core scheduling workflow and polishes it.',
      },
      {
        title: 'Team scheduling on free, not paid',
        description:
          'Cal.com puts shared team scheduling on its paid plan. GrabbaTime includes team scheduling in the free plan.',
      },
    ],
    pricing: {
      grabbatime: SHARED_GRABBATIME_PRICING,
      competitor: [
        { plan: 'Free', price: '$0', note: 'Individual' },
        { plan: 'Teams', price: '$15/mo', note: 'Per user, team features' },
        { plan: 'Organizations', price: '$37/mo', note: 'Per user, SSO + admin' },
      ],
    },
    intro:
      'Cal.com is the open-source heavyweight in scheduling. If you want to self-host, fork the code, and build on top of it, Cal.com is excellent. But most people just want meeting links that work. GrabbaTime is the hosted, opinionated alternative — a single focused product instead of a platform, with team scheduling and unlimited bookings in the free plan.',
    whySwitch:
      'Switch if you tried self-hosting Cal.com and burned time on Postgres, environment variables, and upgrades. Switch if Cal.com\'s feature sprawl feels overwhelming and you just want a booking link. Switch if you need team scheduling without jumping to the $15/user/month Teams plan.',
    whoItsFor:
      'Teams and solo professionals who want hosted scheduling without self-hosting complexity, and who don\'t need Cal.com\'s broader platform surface.',
  },
  {
    slug: 'savvycal',
    name: 'SavvyCal',
    headline: 'GrabbaTime vs SavvyCal',
    subheadline:
      'Polished scheduling without a paywall on day one.',
    linkLabel: 'vs SavvyCal',
    seoTitle: 'GrabbaTime vs SavvyCal — Free SavvyCal Alternative',
    seoDescription:
      'SavvyCal is polished but starts at $12/mo with no free tier. GrabbaTime gives you a free plan with the features you need, plus Pro at the same $12/mo.',
    rows: [
      { feature: 'Free plan', grabbatime: true, competitor: false },
      { feature: 'Meeting types on free plan', grabbatime: '2', competitor: '—' },
      { feature: 'Unlimited bookings', grabbatime: true, competitor: true },
      { feature: 'Calendar sync', grabbatime: 'Google, Outlook, Apple, ICS', competitor: 'Google, Outlook, iCloud' },
      { feature: 'Overlay your calendar on the picker', grabbatime: false, competitor: true },
      { feature: 'Buffer times & minimum notice', grabbatime: 'Free', competitor: 'Paid $12/mo' },
      { feature: 'Team scheduling', grabbatime: 'Free', competitor: 'Paid $20/mo' },
      { feature: 'Custom branding', grabbatime: 'Pro $12/mo', competitor: 'Paid $20/mo' },
      { feature: 'Stripe payment collection', grabbatime: 'Pro $12/mo', competitor: 'Paid $20/mo' },
      { feature: 'AI scheduling suggestions', grabbatime: 'Pro $12/mo', competitor: false },
      { feature: 'Slack & Discord notifications', grabbatime: 'Pro $12/mo', competitor: false },
    ],
    highlights: [
      {
        title: 'Free plan that actually exists',
        description:
          'SavvyCal has no free plan. GrabbaTime lets you use two meeting types, calendar sync, team scheduling, and guest self-serve without paying a cent.',
      },
      {
        title: 'Same price for way more',
        description:
          'SavvyCal starts at $12/mo Basic with buffers and payments locked behind higher tiers. GrabbaTime Pro is also $12/mo and includes every Pro feature.',
      },
      {
        title: 'Built-in Slack and Discord',
        description:
          'SavvyCal doesn\'t offer native Slack or Discord notifications. GrabbaTime Pro has both built in.',
      },
    ],
    pricing: {
      grabbatime: SHARED_GRABBATIME_PRICING,
      competitor: [
        { plan: 'Basic', price: '$12/mo', note: 'Individual' },
        { plan: 'Premium', price: '$20/mo', note: 'Per user, team' },
      ],
    },
    intro:
      'SavvyCal is polished and has a smart calendar-overlay picker. But it has no free plan — you pay from the day you sign up, and key features like payments and branding sit on a higher tier. GrabbaTime gives you a proper free plan, and Pro matches SavvyCal\'s Basic price while including every Pro feature.',
    whySwitch:
      'Switch if you want a free plan with real features, or if you like SavvyCal\'s price point but not its tiered lockouts on payments, workflows, and branding.',
    whoItsFor:
      'Anyone on a SavvyCal Basic plan who wants more for the same price, and anyone who refuses to pay for scheduling software they haven\'t tried yet.',
  },
  {
    slug: 'acuity',
    name: 'Acuity',
    headline: 'GrabbaTime vs Acuity Scheduling',
    subheadline:
      'Simpler, cheaper, and without the Squarespace dependency.',
    linkLabel: 'vs Acuity',
    seoTitle: 'GrabbaTime vs Acuity Scheduling — Simpler Alternative',
    seoDescription:
      'Acuity starts at $16/mo and is tied to Squarespace. GrabbaTime offers a free plan and a $12/mo Pro plan with the features most service businesses actually need.',
    rows: [
      { feature: 'Free plan', grabbatime: true, competitor: false },
      { feature: 'Starting paid price', grabbatime: '$12/mo', competitor: '$16/mo' },
      { feature: 'Unlimited bookings', grabbatime: true, competitor: true },
      { feature: 'Calendar sync', grabbatime: 'Google, Outlook, Apple, ICS', competitor: 'Google, Outlook, iCloud' },
      { feature: 'Buffer times & min notice', grabbatime: 'Free', competitor: 'Paid' },
      { feature: 'Team scheduling', grabbatime: 'Free', competitor: 'Paid $23/mo' },
      { feature: 'Stripe payment collection', grabbatime: 'Pro $12/mo', competitor: 'Paid' },
      { feature: 'Custom branding', grabbatime: 'Pro $12/mo', competitor: 'Paid' },
      { feature: 'Workflows & automations', grabbatime: 'Pro $12/mo', competitor: 'Paid' },
      { feature: 'AI scheduling suggestions', grabbatime: 'Pro $12/mo', competitor: false },
      { feature: 'Independent of Squarespace', grabbatime: true, competitor: false },
    ],
    highlights: [
      {
        title: '$4/mo cheaper at the entry tier',
        description:
          'Acuity starts at $16/mo. GrabbaTime Pro is $12/mo and covers the same ground plus AI suggestions and native Slack/Discord.',
      },
      {
        title: 'Not tied to Squarespace',
        description:
          'Acuity is now a Squarespace product. GrabbaTime is a standalone scheduling tool with no forced ecosystem lock-in.',
      },
      {
        title: 'Free plan with the basics',
        description:
          'Acuity has no free plan. GrabbaTime gives you unlimited bookings, calendar sync, and team scheduling free.',
      },
    ],
    pricing: {
      grabbatime: SHARED_GRABBATIME_PRICING,
      competitor: [
        { plan: 'Emerging', price: '$16/mo', note: 'Entry tier' },
        { plan: 'Growing', price: '$23/mo', note: 'Multiple staff' },
        { plan: 'Powerhouse', price: '$49/mo', note: 'Multi-location' },
      ],
    },
    intro:
      'Acuity Scheduling is a long-standing booking tool, now owned by Squarespace. It\'s feature-rich for service businesses but starts at $16/mo and assumes you\'re comfortable in the Squarespace ecosystem. GrabbaTime is a lighter, cheaper alternative that starts free and costs $12/mo for Pro.',
    whySwitch:
      'Switch if Acuity\'s entry tier feels expensive, if you don\'t want your scheduling tool tied to Squarespace, or if you want Slack/Discord notifications and AI suggestions that Acuity doesn\'t offer.',
    whoItsFor:
      'Service businesses, coaches, consultants, and small teams who want Acuity-level scheduling without the Acuity price or the Squarespace tie-in.',
  },
];

export function getCompetitor(slug: string): Competitor | undefined {
  return COMPETITORS.find((c) => c.slug === slug);
}

export function getCompetitorSlugs(): string[] {
  return COMPETITORS.map((c) => c.slug);
}
