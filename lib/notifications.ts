import { db } from '@/lib/db';

export type NotificationSeverity = 'info' | 'warning' | 'error';

export type NotificationRow = {
  id: string;
  type: string;
  severity: string;
  title: string;
  message: string;
  actionUrl: string | null;
  fingerprint: string | null;
  readAt: Date | null;
  createdAt: Date;
};

type NotificationDelegate = {
  findMany: (args: unknown) => Promise<unknown>;
  findFirst: (args: unknown) => Promise<unknown>;
  create: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
  updateMany: (args: unknown) => Promise<unknown>;
  count: (args: unknown) => Promise<unknown>;
};

function getNotificationDelegate(): NotificationDelegate | null {
  const candidate = (db as unknown as { notification?: NotificationDelegate }).notification;
  if (!candidate) return null;
  return candidate;
}

export async function upsertUserNotification(params: {
  userId: string;
  type: string;
  severity: NotificationSeverity;
  title: string;
  message: string;
  actionUrl?: string;
  fingerprint?: string;
}): Promise<string | null> {
  const notification = getNotificationDelegate();
  if (!notification) return null;

  const fingerprint = params.fingerprint ?? null;

  const existing = (await notification.findFirst({
    where: {
      userId: params.userId,
      ...(fingerprint ? { fingerprint } : undefined),
      readAt: null,
    },
    select: { id: true },
  })) as { id?: string } | null;

  if (existing?.id) {
    const updated = (await notification.update({
      where: { id: existing.id },
      data: {
        severity: params.severity,
        title: params.title,
        message: params.message,
        actionUrl: params.actionUrl ?? null,
        fingerprint,
        readAt: null,
      },
      select: {
        id: true,
      },
    })) as { id: string };

    return updated.id;
  }

  const created = (await notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      severity: params.severity,
      title: params.title,
      message: params.message,
      actionUrl: params.actionUrl ?? null,
      fingerprint,
    },
    select: { id: true },
  })) as { id: string };

  return created.id;
}

export async function listUserNotifications(params: { userId: string; limit: number }) {
  const notification = getNotificationDelegate();
  if (!notification) return [];

  const rows = (await notification.findMany({
    where: { userId: params.userId },
    orderBy: { createdAt: 'desc' },
    take: params.limit,
    select: {
      id: true,
      type: true,
      severity: true,
      title: true,
      message: true,
      actionUrl: true,
      readAt: true,
      createdAt: true,
    },
  })) as NotificationRow[];

  return rows;
}

export async function countUnreadNotifications(params: { userId: string }) {
  const notification = getNotificationDelegate();
  if (!notification) return 0;

  const c = (await notification.count({
    where: { userId: params.userId, readAt: null },
  })) as number;
  return c;
}

export async function markNotificationRead(params: { userId: string; id: string; read: boolean }) {
  const notification = getNotificationDelegate();
  const readAt = params.read ? new Date() : null;
  if (!notification) {
    return { id: params.id, readAt };
  }

  const updated = (await notification.update({
    where: { id: params.id, userId: params.userId },
    data: { readAt },
    select: { id: true, readAt: true },
  })) as { id: string; readAt: Date | null };

  return updated;
}

export async function createBookingNotification(
  userId: string,
  booking: { guestName: string; meetingTypeName: string; startTime: Date }
): Promise<string | null> {
  return upsertUserNotification({
    userId,
    type: 'booking',
    severity: 'info',
    title: 'New Booking',
    message: `${booking.guestName} booked a ${booking.meetingTypeName} on ${booking.startTime.toISOString()}`,
    actionUrl: '/dashboard',
  });
}

export async function createCancellationNotification(
  userId: string,
  booking: { guestName: string; meetingTypeName: string; startTime: Date }
): Promise<string | null> {
  return upsertUserNotification({
    userId,
    type: 'cancellation',
    severity: 'warning',
    title: 'Booking Cancelled',
    message: `${booking.guestName} cancelled their ${booking.meetingTypeName} on ${booking.startTime.toISOString()}`,
    actionUrl: '/dashboard',
  });
}

export async function createIntegrationNotification(
  userId: string,
  provider: string,
  connected: boolean
): Promise<string | null> {
  return upsertUserNotification({
    userId,
    type: 'integration',
    severity: connected ? 'info' : 'warning',
    title: connected ? 'Calendar Connected' : 'Calendar Disconnected',
    message: `Your ${provider} calendar has been ${connected ? 'connected' : 'disconnected'}`,
    actionUrl: '/dashboard/integrations',
  });
}

export async function markAllNotificationsRead(params: { userId: string }) {
  const notification = getNotificationDelegate();
  if (!notification) return 0;

  const res = (await notification.updateMany({
    where: { userId: params.userId, readAt: null },
    data: { readAt: new Date() },
  })) as { count?: number };

  return res.count ?? 0;
}
