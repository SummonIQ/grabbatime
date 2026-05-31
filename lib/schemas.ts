import { z } from 'zod';

export const CONFERENCE_PROVIDER_VALUES = ['none', 'google_meet'] as const;
export const conferenceProviderSchema = z.enum(CONFERENCE_PROVIDER_VALUES);

// ============================================
// Meeting Type Schemas
// ============================================

const meetingTypeBaseSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  description: z
    .string()
    .max(500, 'Description must be 500 characters or less')
    .optional()
    .nullable(),
  duration: z
    .number()
    .int('Duration must be a whole number')
    .min(5, 'Duration must be at least 5 minutes')
    .max(480, 'Duration cannot exceed 8 hours'),
  slug: z
    .string()
    .min(1, 'URL slug is required')
    .max(50, 'Slug must be 50 characters or less')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a valid hex color')
    .optional()
    .default('#3b82f6'),
  bufferBefore: z
    .number()
    .int()
    .min(0, 'Buffer cannot be negative')
    .max(120, 'Buffer cannot exceed 2 hours')
    .optional()
    .default(0),
  bufferAfter: z
    .number()
    .int()
    .min(0, 'Buffer cannot be negative')
    .max(120, 'Buffer cannot exceed 2 hours')
    .optional()
    .default(0),
  minNoticeMinutes: z
    .number()
    .int()
    .min(0, 'Minimum notice cannot be negative')
    .max(60 * 24 * 30, 'Minimum notice cannot exceed 30 days')
    .optional()
    .default(0),
  maxBookingWindowDays: z
    .number()
    .int()
    .min(1, 'Max booking window must be at least 1 day')
    .max(365 * 2, 'Max booking window cannot exceed 2 years')
    .optional()
    .nullable(),
  maxBookingsPerDay: z
    .number()
    .int()
    .min(1, 'Max bookings per day must be at least 1')
    .max(1000, 'Max bookings per day is too high')
    .optional()
    .nullable(),
  maxBookingsPerWeek: z
    .number()
    .int()
    .min(1, 'Max bookings per week must be at least 1')
    .max(10_000, 'Max bookings per week is too high')
    .optional()
    .nullable(),
  conferenceProvider: conferenceProviderSchema.optional().default('none'),
  requirePayment: z.boolean().optional().default(false),
  paymentAmount: z
    .number()
    .int('Payment amount must be a whole number')
    .min(50, 'Payment amount must be at least $0.50')
    .max(500_000, 'Payment amount is too high')
    .optional()
    .nullable(),
  paymentCurrency: z
    .string()
    .trim()
    .length(3, 'Currency must be a 3-letter code')
    .transform((value) => value.toLowerCase())
    .optional()
    .default('usd'),
});

function validatePaymentRequirement(
  data: { requirePayment?: boolean; paymentAmount?: number | null },
  ctx: z.RefinementCtx,
) {
  if (!data.requirePayment) {
    return;
  }

  if (!data.paymentAmount || data.paymentAmount <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['paymentAmount'],
      message: 'Set a payment amount before requiring payment',
    });
  }
}

export const meetingTypeCreateSchema = meetingTypeBaseSchema.superRefine(validatePaymentRequirement);

export const meetingTypeUpdateSchema = meetingTypeBaseSchema
  .partial()
  .extend({
    isActive: z.boolean().optional(),
  })
  .superRefine(validatePaymentRequirement);

export type MeetingTypeCreate = z.infer<typeof meetingTypeCreateSchema>;
export type MeetingTypeUpdate = z.infer<typeof meetingTypeUpdateSchema>;

// ============================================
// Booking Schemas
// ============================================

export const bookingCreateSchema = z
  .object({
    meetingTypeId: z.string().min(1, 'Meeting type is required'),
    startTime: z.string().datetime('Invalid start time format'),
    endTime: z.string().datetime('Invalid end time format'),
    guestName: z
      .string()
      .min(1, 'Your name is required')
      .max(100, 'Name must be 100 characters or less'),
    guestEmail: z.string().email('Please enter a valid email address'),
    guestNotes: z.string().max(1000, 'Notes must be 1000 characters or less').optional().nullable(),
    timezone: z
      .string()
      .min(1, 'Timezone is required')
      .refine((tz) => {
        try {
          Intl.DateTimeFormat(undefined, { timeZone: tz });
          return true;
        } catch {
          return false;
        }
      }, 'Invalid timezone'),
  })
  .refine(
    (data) => {
      const start = new Date(data.startTime);
      const end = new Date(data.endTime);
      return start < end;
    },
    {
      message: 'End time must be after start time',
      path: ['endTime'],
    }
  );

export const bookingUpdateSchema = z.object({
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  status: z.enum(['confirmed', 'cancelled', 'rescheduled']).optional(),
  guestNotes: z.string().max(1000).optional().nullable(),
});

export type BookingCreate = z.infer<typeof bookingCreateSchema>;
export type BookingUpdate = z.infer<typeof bookingUpdateSchema>;

// ============================================
// Availability Schemas
// ============================================

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const availabilitySlotSchema = z
  .object({
    startTime: z.string().regex(timeRegex, 'Time must be in HH:mm format'),
    endTime: z.string().regex(timeRegex, 'Time must be in HH:mm format'),
  })
  .refine(
    (slot) => {
      const [startH, startM] = slot.startTime.split(':').map(Number);
      const [endH, endM] = slot.endTime.split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;
      return startMinutes < endMinutes;
    },
    {
      message: 'End time must be after start time',
      path: ['endTime'],
    }
  )
  .refine(
    (slot) => {
      const [startH, startM] = slot.startTime.split(':').map(Number);
      const [endH, endM] = slot.endTime.split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;
      return endMinutes - startMinutes >= 15;
    },
    {
      message: 'Slot must be at least 15 minutes',
      path: ['endTime'],
    }
  );

export const dayAvailabilitySchema = z
  .object({
    enabled: z.boolean(),
    slots: z.array(availabilitySlotSchema),
  })
  .refine(
    (day) => {
      if (day.enabled && day.slots.length === 0) {
        return false;
      }
      return true;
    },
    {
      message: 'At least one time slot is required when day is enabled',
      path: ['slots'],
    }
  )
  .refine(
    (day) => {
      if (!day.enabled || day.slots.length <= 1) return true;

      // Check for overlapping slots
      const sortedSlots = [...day.slots].sort((a, b) => {
        const [aH, aM] = a.startTime.split(':').map(Number);
        const [bH, bM] = b.startTime.split(':').map(Number);
        return aH * 60 + aM - (bH * 60 + bM);
      });

      for (let i = 0; i < sortedSlots.length - 1; i++) {
        const [endH, endM] = sortedSlots[i].endTime.split(':').map(Number);
        const [nextStartH, nextStartM] = sortedSlots[i + 1].startTime.split(':').map(Number);
        const endMinutes = endH * 60 + endM;
        const nextStartMinutes = nextStartH * 60 + nextStartM;

        if (endMinutes > nextStartMinutes) {
          return false;
        }
      }
      return true;
    },
    {
      message: 'Time slots cannot overlap',
      path: ['slots'],
    }
  );

export const availabilitySchema = z.object({
  timezone: z
    .string()
    .min(1, 'Timezone is required')
    .refine((tz) => {
      try {
        Intl.DateTimeFormat(undefined, { timeZone: tz });
        return true;
      } catch {
        return false;
      }
    }, 'Invalid timezone'),
  rules: z.record(z.string().regex(/^[0-6]$/, 'Day must be 0-6'), dayAvailabilitySchema),
});

export type AvailabilitySlot = z.infer<typeof availabilitySlotSchema>;
export type DayAvailability = z.infer<typeof dayAvailabilitySchema>;
export type Availability = z.infer<typeof availabilitySchema>;

// ============================================
// Team Schemas
// ============================================

export const teamCreateSchema = z.object({
  name: z.string().min(1, 'Team name is required').max(100, 'Name must be 100 characters or less'),
  slug: z
    .string()
    .min(1, 'URL slug is required')
    .max(50, 'Slug must be 50 characters or less')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
});

export const teamUpdateSchema = teamCreateSchema.partial();

export const teamInviteSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  role: z.enum(['admin', 'member']).default('member'),
});

export const teamMemberUpdateSchema = z.object({
  role: z.enum(['admin', 'member']),
});

export type TeamCreate = z.infer<typeof teamCreateSchema>;
export type TeamUpdate = z.infer<typeof teamUpdateSchema>;
export type TeamInvite = z.infer<typeof teamInviteSchema>;
export type TeamMemberUpdate = z.infer<typeof teamMemberUpdateSchema>;

// ============================================
// Webhook Schemas
// ============================================

export const WEBHOOK_EVENT_TYPES = [
  'booking.created',
  'booking.cancelled',
  'booking.rescheduled',
] as const;

const webhookUrlSchema = z
  .string()
  .url('A valid HTTPS URL is required')
  .refine((url) => url.startsWith('https://'), 'Webhook URL must use HTTPS');

export const webhookEndpointCreateSchema = z.object({
  url: webhookUrlSchema,
  description: z
    .string()
    .max(120, 'Description must be 120 characters or less')
    .optional()
    .nullable(),
  events: z
    .array(z.enum(WEBHOOK_EVENT_TYPES))
    .min(1, 'Select at least one event')
    .default([...WEBHOOK_EVENT_TYPES]),
});

export const webhookEndpointUpdateSchema = z.object({
  url: webhookUrlSchema.optional(),
  description: z
    .string()
    .max(120, 'Description must be 120 characters or less')
    .optional()
    .nullable(),
  events: z.array(z.enum(WEBHOOK_EVENT_TYPES)).min(1, 'Select at least one event').optional(),
  isActive: z.boolean().optional(),
  rotateSecret: z.boolean().optional(),
});

export type WebhookEndpointCreate = z.infer<typeof webhookEndpointCreateSchema>;
export type WebhookEndpointUpdate = z.infer<typeof webhookEndpointUpdateSchema>;

// ============================================
// API Response Helpers
// ============================================

export interface ValidationErrorResponse {
  error: string;
  fieldErrors?: Record<string, string[]>;
}

export function formatZodError(error: z.ZodError): ValidationErrorResponse {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join('.');
    if (!fieldErrors[path]) {
      fieldErrors[path] = [];
    }
    fieldErrors[path].push(issue.message);
  }

  return {
    error: 'Validation failed',
    fieldErrors,
  };
}
