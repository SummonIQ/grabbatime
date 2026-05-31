import { describe, expect, it, vi, beforeEach } from 'vitest';

process.env.BOOKING_ACTION_TOKEN_SECRET = 'test-secret';

let dbMock: {
  bookingActionToken: {
    findFirst: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  booking: {
    update: ReturnType<typeof vi.fn>;
  };
  webhookEndpoint: {
    findMany: ReturnType<typeof vi.fn>;
  };
};

let sendEmailMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();

  dbMock = {
    bookingActionToken: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    booking: {
      update: vi.fn(),
    },
    webhookEndpoint: {
      findMany: vi.fn(async () => []),
    },
  };

  sendEmailMock = vi.fn(async () => undefined);

  vi.doMock('@/lib/db', () => ({
    db: dbMock,
  }));

  vi.doMock('@/lib/email', () => ({
    sendEmail: sendEmailMock,
    guestCancelledEmail: vi.fn(() => ({ subject: 'Cancelled', html: '<p>cancelled</p>' })),
    hostCancelledEmail: vi.fn(() => ({ subject: 'Host Cancelled', html: '<p>host</p>' })),
  }));
});

describe('POST /api/public/bookings/cancel', () => {
  it('cancels a booking with a valid token (happy path)', async () => {
    const { POST } = await import('@/app/api/public/bookings/cancel/route');

    const now = new Date();
    const future = new Date(now.getTime() + 60 * 60 * 1000);
    const futureEnd = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    dbMock.bookingActionToken.findFirst.mockResolvedValue({
      id: 'tok_1',
      expiresAt: future,
      booking: {
        id: 'b_1',
        startTime: future,
        endTime: futureEnd,
        timezone: 'UTC',
        status: 'confirmed',
        guestName: 'Guest',
        guestEmail: 'guest@example.com',
        meetingType: { name: 'Intro Call' },
        user: { email: 'host@example.com', notifyCancellations: true },
      },
    });

    dbMock.booking.update.mockResolvedValue({
      id: 'b_1',
      userId: 'u_1',
      startTime: future,
      endTime: futureEnd,
      timezone: 'UTC',
      status: 'cancelled',
      guestName: 'Guest',
      guestEmail: 'guest@example.com',
      guestNotes: null,
      createdAt: now,
      updatedAt: now,
      conferenceProvider: null,
      conferenceEventId: null,
      meetingType: {
        id: 'mt_1',
        name: 'Intro Call',
        slug: 'intro-call',
        duration: 30,
      },
      user: { email: 'host@example.com', notifyCancellations: true },
    });

    const req = {
      json: async () => ({ token: 'raw_token_value' }),
    } as unknown as Parameters<typeof POST>[0];

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({ success: true });

    expect(dbMock.bookingActionToken.findFirst).toHaveBeenCalledTimes(1);
    expect(dbMock.booking.update).toHaveBeenCalledTimes(1);
    expect(dbMock.bookingActionToken.update).toHaveBeenCalledTimes(1);

    // guest + host email
    expect(sendEmailMock).toHaveBeenCalledTimes(2);
  });

  it('returns 410 for an expired token and does not cancel', async () => {
    const { POST } = await import('@/app/api/public/bookings/cancel/route');

    const now = new Date();
    const past = new Date(now.getTime() - 60 * 60 * 1000);
    const future = new Date(now.getTime() + 60 * 60 * 1000);

    dbMock.bookingActionToken.findFirst.mockResolvedValue({
      id: 'tok_expired',
      expiresAt: past,
      booking: {
        id: 'b_1',
        startTime: future,
        endTime: new Date(future.getTime() + 60 * 60 * 1000),
        timezone: 'UTC',
        status: 'confirmed',
        guestName: 'Guest',
        guestEmail: 'guest@example.com',
        meetingType: { name: 'Intro Call' },
        user: { email: 'host@example.com', notifyCancellations: true },
      },
    });

    const req = {
      json: async () => ({ token: 'raw_token_value' }),
    } as unknown as Parameters<typeof POST>[0];

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(410);
    expect(json).toEqual({ error: 'Not found' });

    expect(dbMock.booking.update).not.toHaveBeenCalled();
    expect(dbMock.bookingActionToken.update).not.toHaveBeenCalled();
    expect(sendEmailMock).not.toHaveBeenCalled();
  });
});
