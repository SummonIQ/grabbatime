import { describe, it, expect } from 'vitest';
import { COMPETITORS, getCompetitor, getCompetitorSlugs } from '@/lib/vs-competitors';

describe('vs-competitors data', () => {
  it('has at least one competitor', () => {
    expect(COMPETITORS.length).toBeGreaterThan(0);
  });

  it('has unique slugs', () => {
    const slugs = COMPETITORS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('every competitor has the required fields', () => {
    for (const c of COMPETITORS) {
      expect(c.slug).toBeTruthy();
      expect(c.name).toBeTruthy();
      expect(c.headline).toBeTruthy();
      expect(c.subheadline).toBeTruthy();
      expect(c.seoTitle).toBeTruthy();
      expect(c.seoDescription).toBeTruthy();
      expect(c.rows.length).toBeGreaterThan(0);
      expect(c.highlights.length).toBeGreaterThan(0);
      expect(c.pricing.grabbatime.length).toBeGreaterThan(0);
      expect(c.pricing.competitor.length).toBeGreaterThan(0);
      expect(c.intro.length).toBeGreaterThan(50);
      expect(c.whySwitch.length).toBeGreaterThan(50);
      expect(c.whoItsFor.length).toBeGreaterThan(30);
    }
  });

  it('slugs are kebab-case', () => {
    for (const c of COMPETITORS) {
      expect(c.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('getCompetitor returns the correct record', () => {
    expect(getCompetitor('calendly')?.name).toBe('Calendly');
    expect(getCompetitor('cal-com')?.name).toBe('Cal.com');
  });

  it('getCompetitor returns undefined for unknown slug', () => {
    expect(getCompetitor('notreal')).toBeUndefined();
  });

  it('getCompetitorSlugs returns every slug exactly once', () => {
    const slugs = getCompetitorSlugs();
    expect(slugs.length).toBe(COMPETITORS.length);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('feature rows have valid cell values', () => {
    const validTypes = ['string', 'boolean'];
    for (const c of COMPETITORS) {
      for (const row of c.rows) {
        expect(row.feature).toBeTruthy();
        expect(validTypes).toContain(typeof row.grabbatime);
        expect(validTypes).toContain(typeof row.competitor);
      }
    }
  });
});
