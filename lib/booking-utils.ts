/**
 * Booking utility functions for overlap detection and slot validation
 */

export interface TimeSlot {
  startTime: Date;
  endTime: Date;
}

export interface AvailabilitySlot {
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
}

export function addMinutesToDate(date: Date, minutes: number): Date {
  const next = new Date(date);
  next.setMinutes(next.getMinutes() + minutes);
  return next;
}

export function applyBuffersToSlot(
  slot: TimeSlot,
  bufferBeforeMinutes: number = 0,
  bufferAfterMinutes: number = 0
): TimeSlot {
  return {
    startTime: addMinutesToDate(slot.startTime, -bufferBeforeMinutes),
    endTime: addMinutesToDate(slot.endTime, bufferAfterMinutes),
  };
}

/**
 * Check if two time slots overlap
 */
export function doSlotsOverlap(slot1: TimeSlot, slot2: TimeSlot): boolean {
  return slot1.startTime < slot2.endTime && slot1.endTime > slot2.startTime;
}

export function buildBookingOverlapWhere(startTime: Date, endTime: Date) {
  return {
    startTime: { lt: endTime },
    endTime: { gt: startTime },
  };
}

/**
 * Check if a time slot conflicts with any existing bookings
 */
export function hasConflict(newSlot: TimeSlot, existingSlots: TimeSlot[]): boolean {
  return existingSlots.some((existing) => doSlotsOverlap(newSlot, existing));
}

/**
 * Validate that start time is before end time
 */
export function isValidTimeRange(startTime: Date, endTime: Date): boolean {
  return startTime < endTime;
}

/**
 * Validate that a slot has minimum duration (in minutes)
 */
export function hasMinimumDuration(slot: TimeSlot, minMinutes: number): boolean {
  const durationMs = slot.endTime.getTime() - slot.startTime.getTime();
  const durationMinutes = durationMs / (1000 * 60);
  return durationMinutes >= minMinutes;
}

/**
 * Parse time string (HH:mm) to minutes since midnight
 */
export function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Validate availability slot format and logic
 */
export function isValidAvailabilitySlot(slot: AvailabilitySlot): boolean {
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

  if (!timeRegex.test(slot.startTime) || !timeRegex.test(slot.endTime)) {
    return false;
  }

  const startMinutes = parseTimeToMinutes(slot.startTime);
  const endMinutes = parseTimeToMinutes(slot.endTime);

  return startMinutes < endMinutes;
}

/**
 * Check if availability slots for a day overlap with each other
 */
export function availabilitySlotsOverlap(slots: AvailabilitySlot[]): boolean {
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const start1 = parseTimeToMinutes(slots[i].startTime);
      const end1 = parseTimeToMinutes(slots[i].endTime);
      const start2 = parseTimeToMinutes(slots[j].startTime);
      const end2 = parseTimeToMinutes(slots[j].endTime);

      if (start1 < end2 && end1 > start2) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Generate time slots for a day based on availability and duration
 */
export function generateTimeSlots(
  date: Date,
  availabilitySlots: AvailabilitySlot[],
  durationMinutes: number,
  existingBookings: TimeSlot[] = []
): Date[] {
  const slots: Date[] = [];

  for (const availSlot of availabilitySlots) {
    const startMinutes = parseTimeToMinutes(availSlot.startTime);
    const endMinutes = parseTimeToMinutes(availSlot.endTime);

    let currentMinutes = startMinutes;

    while (currentMinutes + durationMinutes <= endMinutes) {
      const slotStart = new Date(date);
      slotStart.setHours(Math.floor(currentMinutes / 60), currentMinutes % 60, 0, 0);

      const slotEnd = new Date(slotStart);
      slotEnd.setMinutes(slotEnd.getMinutes() + durationMinutes);

      const proposedSlot: TimeSlot = { startTime: slotStart, endTime: slotEnd };

      if (!hasConflict(proposedSlot, existingBookings)) {
        slots.push(slotStart);
      }

      currentMinutes += 15; // 15-minute increments
    }
  }

  return slots;
}

/**
 * Get all timezones using Intl API
 */
export function getTimezones(): string[] {
  return Intl.supportedValuesOf('timeZone');
}

/**
 * Check if a timezone is valid
 */
export function isValidTimezone(timezone: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}
