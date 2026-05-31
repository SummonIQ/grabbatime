import {
  AppWindow,
  BarChart3,
  Bug,
  CalendarCheck2,
  CalendarDays,
  Code2,
  MessageSquareText,
  Palette,
  ShieldCheck,
  Unplug,
  type LucideIcon,
} from 'lucide-react';

// Each category has a unique color scheme used consistently across the
// changelog page, the shipping-in-public section on the landing page, and
// the features page. Colors are chosen for maximum pairwise distance.

export type ChangelogEntry = {
  title: string;
  description: string;
  size?: 'major' | 'minor';
};

/**
 * True when an entry should be grouped under "Fixes" — i.e. it was classified
 * as Bug by the auto-categorizer. Used to split the minor row into Fixes vs
 * Other.
 */
export function isBugEntry(entry: ChangelogEntry): boolean {
  return getEntryCategory(entry).label === 'Bug';
}

/**
 * Decide whether an entry should live in the condensed footer rows instead of
 * a large card. Explicit `size` field wins; otherwise we infer from the
 * entry's category (Bug → minor) and a few keyword heuristics on the title.
 */
export function isMinorEntry(entry: ChangelogEntry): boolean {
  if (entry.size === 'minor') return true;
  if (entry.size === 'major') return false;

  const category = getEntryCategory(entry);
  if (category.label === 'Bug') return true;

  const title = entry.title.toLowerCase();
  // Heuristics for visual/copy tweaks we'd want condensed even without an
  // explicit size field on older entries.
  if (
    title.startsWith('updated ') ||
    title.startsWith('tweaked ') ||
    title.startsWith('adjusted ') ||
    title.startsWith('tiny ') ||
    title.startsWith('small ')
  ) {
    return true;
  }

  return false;
}

export type CategoryStyle = {
  label: string;
  icon: LucideIcon;
  // For changelog page + shipping-in-public badge
  glow: string;
  badgeClass: string;
  iconTileClass: string;
  iconClass: string;
  // For features page cards (the richer iconBg + text-* colors)
  featuresIconColor: string;
  featuresIconBg: string;
  featuresGlow: string;
};

export const CATEGORIES: Record<string, CategoryStyle> = {
  Bug: {
    label: 'Bug',
    icon: Bug,
    glow: 'rgba(248,113,113,0.12)',
    badgeClass:
      'border-red-400/28 bg-[linear-gradient(180deg,rgba(248,113,113,0.16),rgba(248,113,113,0.06))] text-red-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-red-400/18 bg-[radial-gradient(circle_at_top_left,rgba(252,165,165,0.2),rgba(248,113,113,0.08)_58%,transparent_100%)]',
    iconClass: 'text-red-300/90',
    featuresIconColor: 'text-red-400',
    featuresIconBg: 'from-red-500/20 to-red-600/20',
    featuresGlow: 'bg-red-500/10',
  },
  Integrations: {
    label: 'Integrations',
    icon: Unplug,
    glow: 'rgba(96,165,250,0.1)',
    badgeClass:
      'border-sky-400/26 bg-[linear-gradient(180deg,rgba(56,189,248,0.14),rgba(56,189,248,0.05))] text-sky-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-sky-400/16 bg-[radial-gradient(circle_at_top_left,rgba(125,211,252,0.18),rgba(56,189,248,0.07)_58%,transparent_100%)]',
    iconClass: 'text-sky-300/86',
    featuresIconColor: 'text-sky-400',
    featuresIconBg: 'from-sky-500/20 to-sky-600/20',
    featuresGlow: 'bg-sky-500/10',
  },
  Booking: {
    label: 'Booking',
    icon: CalendarCheck2,
    glow: 'rgba(244,114,182,0.09)',
    badgeClass:
      'border-pink-400/26 bg-[linear-gradient(180deg,rgba(244,114,182,0.14),rgba(244,114,182,0.05))] text-pink-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-pink-400/16 bg-[radial-gradient(circle_at_top_left,rgba(249,168,212,0.18),rgba(244,114,182,0.07)_58%,transparent_100%)]',
    iconClass: 'text-pink-300/84',
    featuresIconColor: 'text-pink-400',
    featuresIconBg: 'from-pink-500/20 to-pink-600/20',
    featuresGlow: 'bg-pink-500/10',
  },
  Calendar: {
    label: 'Calendar',
    icon: CalendarDays,
    glow: 'rgba(34,197,94,0.09)',
    badgeClass:
      'border-emerald-400/26 bg-[linear-gradient(180deg,rgba(52,211,153,0.14),rgba(52,211,153,0.05))] text-emerald-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-emerald-400/16 bg-[radial-gradient(circle_at_top_left,rgba(110,231,183,0.18),rgba(52,211,153,0.07)_58%,transparent_100%)]',
    iconClass: 'text-emerald-300/86',
    featuresIconColor: 'text-emerald-400',
    featuresIconBg: 'from-emerald-500/20 to-emerald-600/20',
    featuresGlow: 'bg-emerald-500/10',
  },
  Messaging: {
    label: 'Messaging',
    icon: MessageSquareText,
    glow: 'rgba(251,191,36,0.08)',
    badgeClass:
      'border-amber-400/26 bg-[linear-gradient(180deg,rgba(251,191,36,0.14),rgba(251,191,36,0.05))] text-amber-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-amber-400/16 bg-[radial-gradient(circle_at_top_left,rgba(253,230,138,0.16),rgba(251,191,36,0.06)_58%,transparent_100%)]',
    iconClass: 'text-amber-300/86',
    featuresIconColor: 'text-amber-400',
    featuresIconBg: 'from-amber-500/20 to-amber-600/20',
    featuresGlow: 'bg-amber-500/10',
  },
  API: {
    label: 'API',
    icon: Code2,
    glow: 'rgba(167,139,250,0.09)',
    badgeClass:
      'border-violet-400/26 bg-[linear-gradient(180deg,rgba(167,139,250,0.14),rgba(167,139,250,0.05))] text-violet-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-violet-400/16 bg-[radial-gradient(circle_at_top_left,rgba(196,181,253,0.18),rgba(167,139,250,0.07)_58%,transparent_100%)]',
    iconClass: 'text-violet-300/86',
    featuresIconColor: 'text-violet-400',
    featuresIconBg: 'from-violet-500/20 to-violet-600/20',
    featuresGlow: 'bg-violet-500/10',
  },
  Design: {
    label: 'Design',
    icon: Palette,
    glow: 'rgba(132,204,22,0.1)',
    badgeClass:
      'border-lime-400/26 bg-[linear-gradient(180deg,rgba(163,230,53,0.14),rgba(163,230,53,0.05))] text-lime-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-lime-400/16 bg-[radial-gradient(circle_at_top_left,rgba(190,242,100,0.18),rgba(163,230,53,0.07)_58%,transparent_100%)]',
    iconClass: 'text-lime-300/86',
    featuresIconColor: 'text-lime-400',
    featuresIconBg: 'from-lime-500/20 to-lime-600/20',
    featuresGlow: 'bg-lime-500/10',
  },
  Security: {
    label: 'Security',
    icon: ShieldCheck,
    glow: 'rgba(45,212,191,0.1)',
    badgeClass:
      'border-teal-400/26 bg-[linear-gradient(180deg,rgba(45,212,191,0.14),rgba(45,212,191,0.05))] text-teal-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-teal-400/16 bg-[radial-gradient(circle_at_top_left,rgba(94,234,212,0.18),rgba(45,212,191,0.07)_58%,transparent_100%)]',
    iconClass: 'text-teal-300/86',
    featuresIconColor: 'text-teal-400',
    featuresIconBg: 'from-teal-500/20 to-teal-600/20',
    featuresGlow: 'bg-teal-500/10',
  },
  Analytics: {
    label: 'Analytics',
    icon: BarChart3,
    glow: 'rgba(249,115,22,0.1)',
    badgeClass:
      'border-orange-400/26 bg-[linear-gradient(180deg,rgba(251,146,60,0.14),rgba(251,146,60,0.05))] text-orange-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-orange-400/16 bg-[radial-gradient(circle_at_top_left,rgba(253,186,116,0.18),rgba(251,146,60,0.07)_58%,transparent_100%)]',
    iconClass: 'text-orange-300/86',
    featuresIconColor: 'text-orange-400',
    featuresIconBg: 'from-orange-500/20 to-orange-600/20',
    featuresGlow: 'bg-orange-500/10',
  },
  Product: {
    label: 'Product',
    icon: AppWindow,
    glow: 'rgba(129,140,248,0.1)',
    badgeClass:
      'border-indigo-400/26 bg-[linear-gradient(180deg,rgba(129,140,248,0.14),rgba(129,140,248,0.05))] text-indigo-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    iconTileClass:
      'border-indigo-400/16 bg-[radial-gradient(circle_at_top_left,rgba(165,180,252,0.18),rgba(129,140,248,0.07)_58%,transparent_100%)]',
    iconClass: 'text-indigo-300/86',
    featuresIconColor: 'text-indigo-400',
    featuresIconBg: 'from-indigo-500/20 to-indigo-600/20',
    featuresGlow: 'bg-indigo-500/10',
  },
};

export function getEntryCategory(entry: { title: string; description: string }): CategoryStyle {
  const text = `${entry.title} ${entry.description}`.toLowerCase();

  // Bug fixes — checked first so a "fix google callback" entry is tagged as
  // Bug rather than Integrations.
  if (
    /\bfix(es|ed|ing)?\b/.test(text) ||
    /\bbug\b/.test(text) ||
    /\bhotfix\b/.test(text) ||
    text.includes('prevent duplicate') ||
    text.includes('resolve') ||
    text.includes('regression') ||
    text.includes('broken') ||
    text.includes('crash') ||
    text.includes('hydration')
  ) {
    return CATEGORIES.Bug;
  }

  // Security
  if (
    text.includes('two-factor') ||
    text.includes('2fa') ||
    text.includes('security') ||
    text.includes('auth') ||
    text.includes('password')
  ) {
    return CATEGORIES.Security;
  }

  // Analytics
  if (
    text.includes('analytics') ||
    text.includes('metric') ||
    text.includes('heatmap') ||
    text.includes('report') ||
    text.includes('insight')
  ) {
    return CATEGORIES.Analytics;
  }

  // API
  if (
    /\bapi\b/.test(text) ||
    text.includes('openapi') ||
    text.includes('schema') ||
    text.includes('endpoint') ||
    text.includes('webhook') ||
    text.includes('documentation')
  ) {
    return CATEGORIES.API;
  }

  // Integrations
  if (
    text.includes('google') ||
    text.includes('outlook') ||
    text.includes('apple') ||
    text.includes('microsoft') ||
    text.includes('oauth') ||
    text.includes('integration') ||
    text.includes('stripe') ||
    text.includes('zoom') ||
    text.includes('slack') ||
    text.includes('discord')
  ) {
    return CATEGORIES.Integrations;
  }

  // Booking
  if (
    text.includes('booking') ||
    text.includes('host profile') ||
    text.includes('profile photo') ||
    text.includes('username') ||
    text.includes('confirmation email') ||
    text.includes('guests') ||
    text.includes('no-show')
  ) {
    return CATEGORIES.Booking;
  }

  // Calendar
  if (
    text.includes('calendar view') ||
    text.includes('timezone') ||
    text.includes('schedule') ||
    text.includes('day navigation') ||
    text.includes('tick marks') ||
    text.includes('availability')
  ) {
    return CATEGORIES.Calendar;
  }

  // Messaging
  if (
    text.includes('sms') ||
    text.includes('contact page') ||
    text.includes('get in touch') ||
    text.includes('notification') ||
    text.includes('communication')
  ) {
    return CATEGORIES.Messaging;
  }

  // Design
  if (
    text.includes('design') ||
    /\bui\b/.test(text) ||
    text.includes('badge') ||
    text.includes('logo') ||
    text.includes('color') ||
    text.includes('styling') ||
    text.includes('style') ||
    text.includes('card')
  ) {
    return CATEGORIES.Design;
  }

  return CATEGORIES.Product;
}

/**
 * Map a feature title/description to a category label so the features page
 * can color each card to match the changelog palette.
 */
export function getFeatureCategory(feature: {
  title: string;
  description: string;
}): CategoryStyle {
  return getEntryCategory(feature);
}
