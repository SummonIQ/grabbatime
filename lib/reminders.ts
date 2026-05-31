import { db } from '@/lib/db';
import { isSmsConfigured } from '@/lib/sms';

type BookingReminderType = 'h24' | 'h1';

type BookingReminderDelegate = {
  upsert: (args: unknown) => Promise<unknown>;
  updateMany: (args: unknown) => Promise<unknown>;
  findMany: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
};

const bookingReminder = (db as unknown as { bookingReminder?: BookingReminderDelegate })
  .bookingReminder;

function subtractHours(date: Date, hours: number) {
  return new Date(date.getTime() - hours * 60 * 60 * 1000);
}

export async function scheduleBookingReminders(params: {
  bookingId: string;
  startTime: Date;
  smsRemindersEnabled?: boolean;
  guestPhone?: string | null;
}) {
  if (!bookingReminder) return;

  const now = new Date();

  const channels: Array<'email' | 'sms'> = ['email'];
  if (params.smsRemindersEnabled && params.guestPhone && isSmsConfigured()) {
    channels.push('sms');
  }

  const reminderTypes: Array<{ type: BookingReminderType; scheduledFor: Date }> = [
    { type: 'h24', scheduledFor: subtractHours(params.startTime, 24) },
    { type: 'h1', scheduledFor: subtractHours(params.startTime, 1) },
  ];

  for (const channel of channels) {
    for (const r of reminderTypes) {
      if (r.scheduledFor <= now) {
        await bookingReminder.updateMany({
          where: {
            bookingId: params.bookingId,
            type: r.type,
            channel,
            sentAt: null,
            cancelledAt: null,
          },
          data: {
            cancelledAt: now,
            claimedAt: null,
          },
        });
        continue;
      }

      await bookingReminder.upsert({
        where: {
          bookingId_type_channel: {
            bookingId: params.bookingId,
            type: r.type,
            channel,
          },
        },
        create: {
          bookingId: params.bookingId,
          type: r.type,
          channel,
          scheduledFor: r.scheduledFor,
        },
        update: {
          scheduledFor: r.scheduledFor,
          cancelledAt: null,
          sentAt: null,
          claimedAt: null,
        },
      });
    }
  }
}

export async function cancelBookingReminders(bookingId: string) {
  if (!bookingReminder) return;

  await bookingReminder.updateMany({
    where: {
      bookingId,
      sentAt: null,
      cancelledAt: null,
    },
    data: {
      cancelledAt: new Date(),
    },
  });
}

export async function claimDueReminders(params: {
  now: Date;
  limit: number;
  staleClaimMinutes: number;
}) {
  if (!bookingReminder) return [];

  const staleClaimCutoff = new Date(params.now.getTime() - params.staleClaimMinutes * 60 * 1000);

  const due = (await bookingReminder.findMany({
    where: {
      scheduledFor: { lte: params.now },
      cancelledAt: null,
      sentAt: null,
      OR: [{ claimedAt: null }, { claimedAt: { lt: staleClaimCutoff } }],
    },
    orderBy: { scheduledFor: 'asc' },
    take: params.limit,
    include: {
      booking: {
        include: {
          meetingType: true,
          user: { select: { email: true, notifyReminders: true } },
        },
      },
    },
  })) as unknown as Array<{
    id: string;
    type: BookingReminderType;
    channel: string;
    bookingId: string;
    booking: {
      id: string;
      status: string;
      startTime: Date;
      endTime: Date;
      timezone: string;
      guestName: string;
      guestEmail: string;
      guestPhone: string | null;
      meetingType: { name: string };
      user: { email: string | null; notifyReminders: boolean } | null;
    };
  }>;

  const claimed: typeof due = [];

  for (const r of due) {
    const res = await bookingReminder.updateMany({
      where: {
        id: r.id,
        sentAt: null,
        cancelledAt: null,
        OR: [{ claimedAt: null }, { claimedAt: { lt: staleClaimCutoff } }],
      },
      data: {
        claimedAt: params.now,
      },
    });

    const updatedCount = (res as { count?: number } | null)?.count ?? 0;
    if (updatedCount === 1) claimed.push(r);
  }

  return claimed;
}

export async function markReminderSent(reminderId: string, sentAt = new Date()) {
  if (!bookingReminder) return;

  await bookingReminder.update({
    where: { id: reminderId },
    data: {
      sentAt,
    },
  });
}

export async function markReminderCancelled(reminderId: string, cancelledAt = new Date()) {
  if (!bookingReminder) return;

  await bookingReminder.update({
    where: { id: reminderId },
    data: {
      cancelledAt,
    },
  });
}
