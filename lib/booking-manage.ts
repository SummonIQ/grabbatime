import 'server-only';

import { hashBookingActionToken } from '@/lib/booking-action-tokens';
import { db } from '@/lib/db';

type BookingActionTokenDelegate = {
  findFirst: (args: unknown) => Promise<unknown>;
};

const bookingActionToken = (db as unknown as { bookingActionToken: BookingActionTokenDelegate })
  .bookingActionToken;

export type ManageBookingData = {
  booking: {
    id: string;
    startTime: string;
    endTime: string;
    timezone: string;
    status: string;
    guestName: string;
    hostName: string | null;
    meetingType: {
      id: string;
      name: string;
      duration: number;
    };
  };
  permissions: {
    canCancel: boolean;
    canReschedule: boolean;
  };
};

export type ManageBookingLookupResult =
  | { status: 'not_found' }
  | { status: 'expired' }
  | { status: 'ok'; data: ManageBookingData };

export async function getManageBookingByToken(token: string): Promise<ManageBookingLookupResult> {
  const tokenHash = hashBookingActionToken(token);

  const record = (await bookingActionToken.findFirst({
    where: {
      tokenHash,
      type: 'manage',
      usedAt: null,
    },
    include: {
      booking: {
        select: {
          id: true,
          startTime: true,
          endTime: true,
          timezone: true,
          status: true,
          guestName: true,
          meetingType: {
            select: {
              id: true,
              name: true,
              duration: true,
            },
          },
          user: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  })) as unknown as {
    expiresAt: Date;
    booking: {
      id: string;
      startTime: Date;
      endTime: Date;
      timezone: string;
      status: string;
      guestName: string;
      meetingType: {
        id: string;
        name: string;
        duration: number;
      };
      user: {
        name: string | null;
      } | null;
    };
  } | null;

  if (!record) {
    return { status: 'not_found' };
  }

  const now = new Date();
  if (record.expiresAt && new Date(record.expiresAt) <= now) {
    return { status: 'expired' };
  }

  const booking = record.booking;
  const canModify = booking.status === 'confirmed' && new Date(booking.startTime) > now;

  return {
    status: 'ok',
    data: {
      booking: {
        id: booking.id,
        startTime: booking.startTime.toISOString(),
        endTime: booking.endTime.toISOString(),
        timezone: booking.timezone,
        status: booking.status,
        guestName: booking.guestName,
        hostName: booking.user?.name ?? null,
        meetingType: booking.meetingType,
      },
      permissions: {
        canCancel: canModify,
        canReschedule: canModify,
      },
    },
  };
}
