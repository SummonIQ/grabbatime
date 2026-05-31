import { db } from '@/lib/db';
import { createOrUpdateContact, logMeetingActivity, refreshAccessToken } from '@/lib/integrations/hubspot';

interface BookingForSync {
  userId: string;
  guestName: string;
  guestEmail: string;
  startTime: string;
  endTime: string;
  meetingTypeName: string;
}

export async function syncBookingToCrm(booking: BookingForSync): Promise<void> {
  const integrations = await db.crmIntegration.findMany({
    where: {
      userId: booking.userId,
      isActive: true,
    },
  });

  for (const integration of integrations) {
    try {
      if (integration.provider === 'hubspot') {
        await syncToHubSpot(integration, booking);
      }
    } catch (error) {
      console.error(
        `CRM sync failed for integration ${integration.id} (${integration.provider}):`,
        error
      );
    }
  }
}

async function syncToHubSpot(
  integration: {
    id: string;
    accessToken: string;
    refreshToken: string | null;
    expiresAt: Date | null;
  },
  booking: BookingForSync
): Promise<void> {
  let { accessToken } = integration;

  // Refresh token if expired or expiring soon
  if (
    integration.refreshToken &&
    integration.expiresAt &&
    integration.expiresAt < new Date(Date.now() + 5 * 60 * 1000)
  ) {
    const refreshed = await refreshAccessToken(integration.refreshToken);
    accessToken = refreshed.accessToken;

    await db.crmIntegration.update({
      where: { id: integration.id },
      data: {
        accessToken: refreshed.accessToken,
        refreshToken: refreshed.refreshToken,
        expiresAt: refreshed.expiresAt,
      },
    });
  }

  const contact = await createOrUpdateContact(accessToken, {
    email: booking.guestEmail,
    name: booking.guestName,
  });

  await logMeetingActivity(accessToken, contact.id, {
    title: booking.meetingTypeName,
    startTime: booking.startTime,
    endTime: booking.endTime,
  });
}
