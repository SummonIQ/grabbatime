import { describe, it, expect } from 'vitest';
import {
  addMinutesToDate,
  applyBuffersToSlot,
  doSlotsOverlap,
  buildBookingOverlapWhere,
  hasConflict,
  isValidTimeRange,
  hasMinimumDuration,
  parseTimeToMinutes,
  isValidAvailabilitySlot,
  availabilitySlotsOverlap,
  generateTimeSlots,
  getTimezones,
  isValidTimezone,
  type TimeSlot,
  type AvailabilitySlot,
} from '@/lib/booking-utils';

describe('doSlotsOverlap', () => {
  it('returns true for overlapping slots', () => {
    const slot1: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T11:00:00Z'),
    };
    const slot2: TimeSlot = {
      startTime: new Date('2024-06-15T10:30:00Z'),
      endTime: new Date('2024-06-15T11:30:00Z'),
    };
    expect(doSlotsOverlap(slot1, slot2)).toBe(true);
  });

  it('returns true when one slot contains another', () => {
    const slot1: TimeSlot = {
      startTime: new Date('2024-06-15T09:00:00Z'),
      endTime: new Date('2024-06-15T12:00:00Z'),
    };
    const slot2: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T11:00:00Z'),
    };
    expect(doSlotsOverlap(slot1, slot2)).toBe(true);
  });

  it('returns false for non-overlapping slots', () => {
    const slot1: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T11:00:00Z'),
    };
    const slot2: TimeSlot = {
      startTime: new Date('2024-06-15T11:00:00Z'),
      endTime: new Date('2024-06-15T12:00:00Z'),
    };
    expect(doSlotsOverlap(slot1, slot2)).toBe(false);
  });

  it('returns false for adjacent slots (end equals start)', () => {
    const slot1: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T11:00:00Z'),
    };
    const slot2: TimeSlot = {
      startTime: new Date('2024-06-15T11:00:00Z'),
      endTime: new Date('2024-06-15T12:00:00Z'),
    };
    expect(doSlotsOverlap(slot1, slot2)).toBe(false);
  });
});

describe('buildBookingOverlapWhere', () => {
  it('uses strict lt/gt comparisons (adjacent bookings allowed)', () => {
    const start = new Date('2024-06-15T10:00:00Z');
    const end = new Date('2024-06-15T11:00:00Z');
    const where = buildBookingOverlapWhere(start, end);
    expect(where).toEqual({
      startTime: { lt: end },
      endTime: { gt: start },
    });
  });
});

describe('applyBuffersToSlot', () => {
  it('expands a slot by bufferBefore and bufferAfter (blocked interval)', () => {
    const slot: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T11:00:00Z'),
    };

    const blocked = applyBuffersToSlot(slot, 15, 10);
    expect(blocked.startTime.toISOString()).toBe('2024-06-15T09:45:00.000Z');
    expect(blocked.endTime.toISOString()).toBe('2024-06-15T11:10:00.000Z');
  });

  it('keeps adjacency non-overlapping when buffers are 0', () => {
    const a = applyBuffersToSlot(
      {
        startTime: new Date('2024-06-15T10:00:00Z'),
        endTime: new Date('2024-06-15T11:00:00Z'),
      },
      0,
      0
    );
    const b = applyBuffersToSlot(
      {
        startTime: new Date('2024-06-15T11:00:00Z'),
        endTime: new Date('2024-06-15T12:00:00Z'),
      },
      0,
      0
    );
    expect(doSlotsOverlap(a, b)).toBe(false);
  });
});

describe('addMinutesToDate', () => {
  it('adds positive and negative minutes correctly', () => {
    const base = new Date('2024-06-15T10:00:00Z');
    expect(addMinutesToDate(base, 30).toISOString()).toBe('2024-06-15T10:30:00.000Z');
    expect(addMinutesToDate(base, -15).toISOString()).toBe('2024-06-15T09:45:00.000Z');
  });
});

describe('hasConflict', () => {
  it('returns true when new slot conflicts with existing', () => {
    const newSlot: TimeSlot = {
      startTime: new Date('2024-06-15T10:30:00Z'),
      endTime: new Date('2024-06-15T11:30:00Z'),
    };
    const existingSlots: TimeSlot[] = [
      {
        startTime: new Date('2024-06-15T10:00:00Z'),
        endTime: new Date('2024-06-15T11:00:00Z'),
      },
    ];
    expect(hasConflict(newSlot, existingSlots)).toBe(true);
  });

  it('returns false when no conflicts', () => {
    const newSlot: TimeSlot = {
      startTime: new Date('2024-06-15T12:00:00Z'),
      endTime: new Date('2024-06-15T13:00:00Z'),
    };
    const existingSlots: TimeSlot[] = [
      {
        startTime: new Date('2024-06-15T10:00:00Z'),
        endTime: new Date('2024-06-15T11:00:00Z'),
      },
    ];
    expect(hasConflict(newSlot, existingSlots)).toBe(false);
  });

  it('returns false for empty existing slots', () => {
    const newSlot: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T11:00:00Z'),
    };
    expect(hasConflict(newSlot, [])).toBe(false);
  });
});

describe('isValidTimeRange', () => {
  it('returns true when start is before end', () => {
    const start = new Date('2024-06-15T10:00:00Z');
    const end = new Date('2024-06-15T11:00:00Z');
    expect(isValidTimeRange(start, end)).toBe(true);
  });

  it('returns false when start equals end', () => {
    const time = new Date('2024-06-15T10:00:00Z');
    expect(isValidTimeRange(time, time)).toBe(false);
  });

  it('returns false when start is after end', () => {
    const start = new Date('2024-06-15T11:00:00Z');
    const end = new Date('2024-06-15T10:00:00Z');
    expect(isValidTimeRange(start, end)).toBe(false);
  });
});

describe('hasMinimumDuration', () => {
  it('returns true for slot with exact minimum duration', () => {
    const slot: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T10:30:00Z'),
    };
    expect(hasMinimumDuration(slot, 30)).toBe(true);
  });

  it('returns true for slot exceeding minimum', () => {
    const slot: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T11:00:00Z'),
    };
    expect(hasMinimumDuration(slot, 30)).toBe(true);
  });

  it('returns false for slot below minimum', () => {
    const slot: TimeSlot = {
      startTime: new Date('2024-06-15T10:00:00Z'),
      endTime: new Date('2024-06-15T10:15:00Z'),
    };
    expect(hasMinimumDuration(slot, 30)).toBe(false);
  });
});

describe('parseTimeToMinutes', () => {
  it('parses midnight correctly', () => {
    expect(parseTimeToMinutes('00:00')).toBe(0);
  });

  it('parses noon correctly', () => {
    expect(parseTimeToMinutes('12:00')).toBe(720);
  });

  it('parses end of day correctly', () => {
    expect(parseTimeToMinutes('23:59')).toBe(1439);
  });

  it('parses arbitrary time correctly', () => {
    expect(parseTimeToMinutes('09:30')).toBe(570);
  });
});

describe('isValidAvailabilitySlot', () => {
  it('returns true for valid slot', () => {
    const slot: AvailabilitySlot = { startTime: '09:00', endTime: '17:00' };
    expect(isValidAvailabilitySlot(slot)).toBe(true);
  });

  it('returns false when start equals end', () => {
    const slot: AvailabilitySlot = { startTime: '09:00', endTime: '09:00' };
    expect(isValidAvailabilitySlot(slot)).toBe(false);
  });

  it('returns false when start is after end', () => {
    const slot: AvailabilitySlot = { startTime: '17:00', endTime: '09:00' };
    expect(isValidAvailabilitySlot(slot)).toBe(false);
  });

  it('returns false for invalid time format', () => {
    const slot: AvailabilitySlot = { startTime: '9:00', endTime: '17:00' };
    expect(isValidAvailabilitySlot(slot)).toBe(false);
  });

  it('returns false for invalid hour', () => {
    const slot: AvailabilitySlot = { startTime: '25:00', endTime: '17:00' };
    expect(isValidAvailabilitySlot(slot)).toBe(false);
  });
});

describe('availabilitySlotsOverlap', () => {
  it('returns false for non-overlapping slots', () => {
    const slots: AvailabilitySlot[] = [
      { startTime: '09:00', endTime: '12:00' },
      { startTime: '13:00', endTime: '17:00' },
    ];
    expect(availabilitySlotsOverlap(slots)).toBe(false);
  });

  it('returns true for overlapping slots', () => {
    const slots: AvailabilitySlot[] = [
      { startTime: '09:00', endTime: '13:00' },
      { startTime: '12:00', endTime: '17:00' },
    ];
    expect(availabilitySlotsOverlap(slots)).toBe(true);
  });

  it('returns false for adjacent slots', () => {
    const slots: AvailabilitySlot[] = [
      { startTime: '09:00', endTime: '12:00' },
      { startTime: '12:00', endTime: '17:00' },
    ];
    expect(availabilitySlotsOverlap(slots)).toBe(false);
  });

  it('returns false for single slot', () => {
    const slots: AvailabilitySlot[] = [{ startTime: '09:00', endTime: '17:00' }];
    expect(availabilitySlotsOverlap(slots)).toBe(false);
  });

  it('returns false for empty array', () => {
    expect(availabilitySlotsOverlap([])).toBe(false);
  });
});

describe('generateTimeSlots', () => {
  it('generates correct number of slots for simple availability', () => {
    const date = new Date('2024-06-15');
    const availability: AvailabilitySlot[] = [{ startTime: '09:00', endTime: '10:00' }];
    const slots = generateTimeSlots(date, availability, 30);
    // 09:00, 09:15, 09:30 (09:45 would end at 10:15 which exceeds availability)
    expect(slots.length).toBe(3);
  });

  it('excludes slots that conflict with existing bookings', () => {
    const date = new Date('2024-06-15');
    date.setHours(0, 0, 0, 0);
    const availability: AvailabilitySlot[] = [{ startTime: '09:00', endTime: '11:00' }];

    const bookingStart = new Date(date);
    bookingStart.setHours(9, 30, 0, 0);
    const bookingEnd = new Date(date);
    bookingEnd.setHours(10, 0, 0, 0);

    const existingBooking: TimeSlot = {
      startTime: bookingStart,
      endTime: bookingEnd,
    };

    const slotsWithBooking = generateTimeSlots(date, availability, 30, [existingBooking]);
    const slotsWithoutBooking = generateTimeSlots(date, availability, 30, []);

    expect(slotsWithBooking.length).toBeLessThan(slotsWithoutBooking.length);
  });

  it('returns empty array for no availability', () => {
    const date = new Date('2024-06-15');
    const slots = generateTimeSlots(date, [], 30);
    expect(slots.length).toBe(0);
  });
});

describe('getTimezones', () => {
  it('returns an array of timezones', () => {
    const timezones = getTimezones();
    expect(Array.isArray(timezones)).toBe(true);
    expect(timezones.length).toBeGreaterThan(0);
  });

  it('includes common timezones', () => {
    const timezones = getTimezones();
    expect(timezones).toContain('America/New_York');
    expect(timezones).toContain('Europe/London');
    expect(timezones).toContain('Asia/Tokyo');
  });
});

describe('isValidTimezone', () => {
  it('returns true for valid timezone', () => {
    expect(isValidTimezone('America/New_York')).toBe(true);
    expect(isValidTimezone('Europe/London')).toBe(true);
    expect(isValidTimezone('UTC')).toBe(true);
  });

  it('returns false for invalid timezone', () => {
    expect(isValidTimezone('Invalid/Timezone')).toBe(false);
    expect(isValidTimezone('NotATimezone')).toBe(false);
  });
});
