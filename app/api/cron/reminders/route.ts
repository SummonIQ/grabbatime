import { NextRequest, NextResponse } from 'next/server';
import { claimDueReminders, markReminderCancelled, markReminderSent } from '@/lib/reminders';
import { guestBookingReminderEmail, hostBookingReminderEmail, sendEmail } from '@/lib/email';
import { sendSms, isSmsConfigured } from '@/lib/sms';

function isAuthorized(req: NextRequest) {
  const expected = process.env.CRON_SECRET;
  if (!expected) return false;

  const header = req.headers.get('authorization') ?? '';
  if (header.startsWith('Bearer ')) {
    return header.slice('Bearer '.length) === expected;
  }

  const legacy = req.headers.get('x-cron-secret');
  return legacy === expected;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const reminders = await claimDueReminders({ now, limit: 50, staleClaimMinutes: 15 });

  let sent = 0;
  let cancelled = 0;
  const skipped = 0;

  for (const r of reminders) {
    const booking = r.booking;

    if (booking.status !== 'confirmed') {
      await markReminderCancelled(r.id, now);
      cancelled += 1;
      continue;
    }

    if (booking.startTime <= now) {
      await markReminderCancelled(r.id, now);
      cancelled += 1;
      continue;
    }

    const label = r.type === 'h24' ? '24 hours' : '1 hour';

    if (r.channel === 'sms') {
      if (!isSmsConfigured()) {
        console.warn(`SMS reminder ${r.id} cancelled — Sinch not configured`);
        await markReminderCancelled(r.id, now);
        cancelled += 1;
        continue;
      }
      if (booking.guestPhone) {
        await sendSms({
          to: booking.guestPhone,
          body: `Reminder: ${booking.meetingType.name} starts in ${label}.`,
        });
      }
    } else {
      const guestEmailPayload = guestBookingReminderEmail({
        meetingName: booking.meetingType.name,
        guestName: booking.guestName,
        startTime: booking.startTime,
        endTime: booking.endTime,
        timeZone: booking.timezone,
        label,
      });

      await sendEmail({
        to: booking.guestEmail,
        subject: guestEmailPayload.subject,
        html: guestEmailPayload.html,
      });

      if (booking.user?.email && booking.user.notifyReminders) {
        const hostEmailPayload = hostBookingReminderEmail({
          meetingName: booking.meetingType.name,
          guestName: booking.guestName,
          guestEmail: booking.guestEmail,
          startTime: booking.startTime,
          endTime: booking.endTime,
          timeZone: booking.timezone,
          label,
        });

        await sendEmail({
          to: booking.user.email,
          subject: hostEmailPayload.subject,
          html: hostEmailPayload.html,
        });
      }
    }

    await markReminderSent(r.id, now);
    sent += 1;
  }

  return NextResponse.json({ ok: true, sent, cancelled, skipped, count: reminders.length });
}
