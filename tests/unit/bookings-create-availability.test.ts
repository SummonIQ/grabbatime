import { describe, expect, it, vi, beforeEach } from 'vitest';

let dbMock: {
  meetingType: {
    findUnique: ReturnType<typeof vi.fn>;
  };
  availability: {
    findFirst: ReturnType<typeof vi.fn>;
  };
  booking: {
    count: ReturnType<typeof vi.fn>;
  };
  user: {
    findUnique: ReturnType<typeof vi.fn>;
  };
};

type MeetingTypeRecord = {
  id: string;
  userId: string;
  isActive: boolean;
  duration: number;
  bufferBefore: number | null;
  bufferAfter: number | null;
  minNoticeMinutes: number | null;
  maxBookingWindowDays: number | null;
  maxBookingsPerDay: number | null;
  maxBookingsPerWeek: number | null;
};

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();

  dbMock = {
    meetingType: {
      findUnique: vi.fn(),
    },
    availability: {
      findFirst: vi.fn(),
    },
    booking: {
      count: vi.fn(async () => 0),
    },
    user: {
      findUnique: vi.fn(async () => ({
        id: 'u_1',
        email: 'host@example.com',
        name: 'Host',
      })),
    },
  };

  vi.doMock('@/lib/db', () => ({
    db: dbMock,
  }));
});

describe('POST /api/bookings availability validation', () => {
  it('returns 400 when requested time is outside availability (no availability found)', async () => {
    const { POST } = await import('@/app/api/bookings/route');

    const now = new Date();
    const start = new Date(now.getTime() + 60 * 60 * 1000);
    const end = new Date(start.getTime() + 30 * 60 * 1000);

    const meetingType: MeetingTypeRecord = {
      id: 'mt_1',
      userId: 'u_1',
      isActive: true,
      duration: 30,
      bufferBefore: 0,
      bufferAfter: 0,
      minNoticeMinutes: 0,
      maxBookingWindowDays: null,
      maxBookingsPerDay: null,
      maxBookingsPerWeek: null,
    };

    dbMock.meetingType.findUnique.mockResolvedValue(meetingType);

    // No default or fallback availability
    dbMock.availability.findFirst.mockResolvedValue(null);

    const req = {
      headers: new Headers(),
      json: async () => ({
        meetingTypeId: meetingType.id,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        guestName: 'Guest',
        guestEmail: 'guest@example.com',
        guestNotes: null,
        timezone: 'UTC',
      }),
    } as unknown as Parameters<typeof POST>[0];

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error).toMatch(/availability|not yet available/i);
  });
});
