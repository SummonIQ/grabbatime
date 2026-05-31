import { describe, it, expect } from 'vitest';
import {
  CATEGORIES,
  getEntryCategory,
  isBugEntry,
  isMinorEntry,
} from '@/lib/changelog-categories';

describe('getEntryCategory', () => {
  it('tags "prevent duplicate" entries as Bug', () => {
    expect(getEntryCategory({ title: 'Prevent duplicate subscriptions', description: '' }).label).toBe('Bug');
  });

  it('tags "fix" entries as Bug', () => {
    expect(
      getEntryCategory({ title: 'Fix nested button hydration error', description: '' }).label
    ).toBe('Bug');
  });

  it('tags "resolve" entries as Bug', () => {
    expect(
      getEntryCategory({ title: 'Resolve broken checkout redirect', description: '' }).label
    ).toBe('Bug');
  });

  it('does NOT match "fix" inside a longer word like "prefix"', () => {
    expect(
      getEntryCategory({ title: 'New prefix feature', description: 'adds a prefix' }).label
    ).not.toBe('Bug');
  });

  it('tags analytics entries as Analytics', () => {
    expect(
      getEntryCategory({
        title: 'Redesigned analytics dashboard',
        description: 'Heatmap and trends',
      }).label
    ).toBe('Analytics');
  });

  it('tags Google/Outlook as Integrations', () => {
    expect(getEntryCategory({ title: 'Google Meet links', description: '' }).label).toBe(
      'Integrations'
    );
    expect(getEntryCategory({ title: 'Outlook connector', description: '' }).label).toBe(
      'Integrations'
    );
    expect(getEntryCategory({ title: 'Slack notifications', description: '' }).label).toBe(
      'Integrations'
    );
  });

  it('tags booking-specific entries as Booking', () => {
    expect(getEntryCategory({ title: 'No-show booking status', description: '' }).label).toBe(
      'Booking'
    );
  });

  it('falls back to Product for generic entries', () => {
    expect(
      getEntryCategory({ title: 'Something generic that matches nothing', description: '' }).label
    ).toBe('Product');
  });

  it('Bug takes precedence over Integrations', () => {
    // "Fix google callback" has both "fix" and "google"
    expect(
      getEntryCategory({ title: 'Fix google callback regression', description: '' }).label
    ).toBe('Bug');
  });
});

describe('isBugEntry', () => {
  it('returns true for bug-category entries', () => {
    expect(isBugEntry({ title: 'Fix something', description: '' })).toBe(true);
  });

  it('returns false for non-bug entries', () => {
    expect(isBugEntry({ title: 'New feature', description: '' })).toBe(false);
  });
});

describe('isMinorEntry', () => {
  it('respects explicit size: minor', () => {
    expect(isMinorEntry({ title: 'Anything', description: '', size: 'minor' })).toBe(true);
  });

  it('respects explicit size: major even for bug titles', () => {
    expect(isMinorEntry({ title: 'Fix something big', description: '', size: 'major' })).toBe(
      false
    );
  });

  it('infers minor from Bug category when size is missing', () => {
    expect(isMinorEntry({ title: 'Fix something', description: '' })).toBe(true);
  });

  it('infers minor from "Updated X" title prefix', () => {
    expect(isMinorEntry({ title: 'Updated calendar style', description: '' })).toBe(true);
  });

  it('returns false for a concrete major feature without explicit size', () => {
    expect(
      isMinorEntry({ title: 'Upload your own booking page logo', description: '' })
    ).toBe(false);
  });
});

describe('CATEGORIES palette', () => {
  it('has unique label values', () => {
    const labels = Object.values(CATEGORIES).map((c) => c.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('has an icon for every category', () => {
    for (const cat of Object.values(CATEGORIES)) {
      expect(cat.icon).toBeTruthy();
    }
  });

  it('has feature-card color fields for every category', () => {
    for (const cat of Object.values(CATEGORIES)) {
      expect(cat.featuresIconColor).toMatch(/^text-/);
      expect(cat.featuresIconBg).toMatch(/^from-/);
      expect(cat.featuresGlow).toMatch(/^bg-/);
    }
  });
});
