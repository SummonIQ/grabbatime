import { describe, it, expect } from 'vitest';
import { cn, formatDate, formatTime, formatDateTime } from '@/lib/utils';

describe('cn', () => {
  it('merges class names correctly', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('handles conditional classes', () => {
    expect(cn('base', true && 'active', false && 'inactive')).toBe('base active');
  });

  it('merges tailwind classes correctly', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('handles arrays', () => {
    expect(cn(['foo', 'bar'])).toBe('foo bar');
  });

  it('handles undefined and null', () => {
    expect(cn('foo', undefined, null, 'bar')).toBe('foo bar');
  });
});

describe('formatDate', () => {
  it('formats a Date object correctly', () => {
    const date = new Date('2024-06-15T10:00:00Z');
    const result = formatDate(date);
    expect(result).toMatch(/June 15, 2024/);
  });

  it('formats a date string correctly', () => {
    const result = formatDate('2024-12-25T12:00:00Z');
    expect(result).toMatch(/December 25, 2024/);
  });
});

describe('formatTime', () => {
  it('formats time with AM/PM', () => {
    const date = new Date('2024-06-15T14:30:00Z');
    const result = formatTime(date);
    // Time will vary based on timezone, just check format
    expect(result).toMatch(/\d{1,2}:\d{2}\s?(AM|PM)/i);
  });
});

describe('formatDateTime', () => {
  it('combines date and time formatting', () => {
    const date = new Date('2024-06-15T14:30:00Z');
    const result = formatDateTime(date);
    expect(result).toContain('at');
    expect(result).toMatch(/June 15, 2024/);
  });
});
