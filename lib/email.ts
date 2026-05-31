type EmailPayload = {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  attachments?: Array<{
    filename: string;
    content: string;
  }>;
};

function getEnv(name: string) {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : undefined;
}

function truncate(input: string, maxLength: number) {
  if (input.length <= maxLength) return input;
  return `${input.slice(0, Math.max(0, maxLength - 3))}...`;
}

function toSingleLine(input: string) {
  return input.replaceAll(/\s+/g, ' ').trim();
}

export async function sendEmail(payload: EmailPayload) {
  const apiKey = getEnv('RESEND_API_KEY');
  const fromEmail = getEnv('RESEND_FROM_EMAIL');

  const resolvedFrom = payload.from ?? fromEmail;

  if (!apiKey || !resolvedFrom) {
    const env = process.env.NODE_ENV ?? 'development';

    console.warn(
      `Email delivery not configured (missing RESEND_API_KEY or RESEND_FROM_EMAIL). env=${env}`
    );
    console.info('[dev-email]', {
      from: resolvedFrom ?? '(missing RESEND_FROM_EMAIL)',
      to: payload.to,
      subject: payload.subject,
      htmlPreview: truncate(toSingleLine(payload.html), 500),
      attachments: (payload.attachments ?? []).map((a) => ({
        filename: a.filename,
        contentBytes: Math.round((a.content.length * 3) / 4),
      })),
    });

    return;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: resolvedFrom,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        ...(payload.attachments?.length
          ? {
              attachments: payload.attachments.map((a) => ({
                filename: a.filename,
                content: a.content,
              })),
            }
          : {}),
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.error('Failed to send email via Resend', {
        status: res.status,
        response: truncate(text, 2000),
      });
      return;
    }

    const json = (await res.json().catch(() => null)) as unknown as { id?: string } | null;
    if (json?.id) {
      console.info('[email-sent]', { id: json.id, to: payload.to, subject: payload.subject });
    }
  } catch (error) {
    console.error('Failed to send email via Resend', error);
  }
}

export function formatDateTime(date: Date, timeZone: string) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function renderConferenceDetails(params: {
  conferenceLocation?: string | null;
  conferenceJoinUrl?: string | null;
}) {
  if (!params.conferenceLocation && !params.conferenceJoinUrl) return '';

  return `
    <div><strong>Location:</strong> ${escapeHtml(
      params.conferenceLocation || 'Video meeting'
    )}</div>
    ${
      params.conferenceJoinUrl
        ? `<div><strong>Join link:</strong> <a href="${escapeHtml(
            params.conferenceJoinUrl
          )}" style="color: #7c3aed; text-decoration: none;">${escapeHtml(
            params.conferenceJoinUrl
          )}</a></div>`
        : ''
    }
  `.trim();
}

export function guestBookingConfirmationEmail(params: {
  meetingName: string;
  guestName: string;
  startTime: Date;
  endTime: Date;
  timeZone: string;
  manageUrl?: string;
  bookingId?: string;
  conferenceLocation?: string | null;
  conferenceJoinUrl?: string | null;
}) {
  const start = formatDateTime(params.startTime, params.timeZone);
  const end = formatDateTime(params.endTime, params.timeZone);
  const baseUrl = process.env.NEXT_PUBLIC_HOST || 'https://grabbatime.com';

  // Google Calendar add link
  const gcalStart = params.startTime.toISOString().replace(/[-:]/g, '').replace('.000', '');
  const gcalEnd = params.endTime.toISOString().replace(/[-:]/g, '').replace('.000', '');
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(params.meetingName)}&dates=${gcalStart}/${gcalEnd}&ctz=${encodeURIComponent(params.timeZone)}`;

  const icsUrl = params.bookingId ? `${baseUrl}/api/bookings/${params.bookingId}/ics/public` : '';

  return {
    subject: `Confirmed: ${params.meetingName}`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.5;">
        <h2 style="margin: 0 0 12px;">Your booking is confirmed</h2>
        <p style="margin: 0 0 12px;">Hi ${escapeHtml(params.guestName)},</p>
        <p style="margin: 0 0 12px;">You're booked for <strong>${escapeHtml(params.meetingName)}</strong>.</p>
        <div style="padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px;">
          <div><strong>Starts:</strong> ${escapeHtml(start)}</div>
          <div><strong>Ends:</strong> ${escapeHtml(end)}</div>
          <div><strong>Time zone:</strong> ${escapeHtml(params.timeZone)}</div>
          ${renderConferenceDetails(params)}
        </div>
        <p style="margin: 16px 0 8px; font-size: 14px;">
          <a href="${escapeHtml(gcalUrl)}" style="color: #7c3aed; text-decoration: none;">Add to Google Calendar</a>${icsUrl ? ` &middot; <a href="${escapeHtml(icsUrl)}" style="color: #7c3aed; text-decoration: none;">Download .ics</a>` : ''}
        </p>
        ${
          params.manageUrl
            ? `<p style="margin: 8px 0 0; font-size: 14px;">Need to cancel or reschedule? <a href="${escapeHtml(
                params.manageUrl
              )}" style="color: inherit;">Manage your booking</a>.</p>`
            : ''
        }
      </div>
    `.trim(),
  };
}

export function hostNewBookingEmail(params: {
  meetingName: string;
  guestName: string;
  guestEmail: string;
  startTime: Date;
  endTime: Date;
  timeZone: string;
  conferenceLocation?: string | null;
  conferenceJoinUrl?: string | null;
}) {
  const start = formatDateTime(params.startTime, params.timeZone);
  const end = formatDateTime(params.endTime, params.timeZone);

  return {
    subject: `New booking: ${params.meetingName}`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.5;">
        <h2 style="margin: 0 0 12px;">New booking</h2>
        <p style="margin: 0 0 12px;">You have a new booking for <strong>${escapeHtml(
          params.meetingName
        )}</strong>.</p>
        <div style="padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px;">
          <div><strong>Guest:</strong> ${escapeHtml(params.guestName)} (${escapeHtml(
            params.guestEmail
          )})</div>
          <div><strong>Starts:</strong> ${escapeHtml(start)}</div>
          <div><strong>Ends:</strong> ${escapeHtml(end)}</div>
          <div><strong>Time zone:</strong> ${escapeHtml(params.timeZone)}</div>
          ${renderConferenceDetails(params)}
        </div>
      </div>
    `.trim(),
  };
}

export function guestRescheduledEmail(params: {
  meetingName: string;
  guestName: string;
  oldStartTime: Date;
  oldEndTime: Date;
  newStartTime: Date;
  newEndTime: Date;
  timeZone: string;
  manageUrl?: string;
  conferenceLocation?: string | null;
  conferenceJoinUrl?: string | null;
}) {
  const oldStart = formatDateTime(params.oldStartTime, params.timeZone);
  const oldEnd = formatDateTime(params.oldEndTime, params.timeZone);
  const newStart = formatDateTime(params.newStartTime, params.timeZone);
  const newEnd = formatDateTime(params.newEndTime, params.timeZone);

  return {
    subject: `Updated: ${params.meetingName}`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.5;">
        <h2 style="margin: 0 0 12px;">Your booking was rescheduled</h2>
        <p style="margin: 0 0 12px;">Hi ${escapeHtml(params.guestName)},</p>
        <p style="margin: 0 0 12px;">Your <strong>${escapeHtml(
          params.meetingName
        )}</strong> booking has been updated.</p>
        <div style="padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px; margin: 0 0 12px;">
          <div><strong>Previous:</strong> ${escapeHtml(oldStart)} — ${escapeHtml(oldEnd)}</div>
          <div><strong>New:</strong> ${escapeHtml(newStart)} — ${escapeHtml(newEnd)}</div>
          <div><strong>Time zone:</strong> ${escapeHtml(params.timeZone)}</div>
          ${renderConferenceDetails(params)}
        </div>
        ${
          params.manageUrl
            ? `<p style="margin: 16px 0 0;">Need to cancel or reschedule again? <a href="${escapeHtml(
                params.manageUrl
              )}" style="color: inherit;">Manage your booking</a>.</p>`
            : ''
        }
      </div>
    `.trim(),
  };
}

export function hostRescheduledEmail(params: {
  meetingName: string;
  guestName: string;
  guestEmail: string;
  oldStartTime: Date;
  oldEndTime: Date;
  newStartTime: Date;
  newEndTime: Date;
  timeZone: string;
  conferenceLocation?: string | null;
  conferenceJoinUrl?: string | null;
}) {
  const oldStart = formatDateTime(params.oldStartTime, params.timeZone);
  const oldEnd = formatDateTime(params.oldEndTime, params.timeZone);
  const newStart = formatDateTime(params.newStartTime, params.timeZone);
  const newEnd = formatDateTime(params.newEndTime, params.timeZone);

  return {
    subject: `Rescheduled: ${params.meetingName}`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.5;">
        <h2 style="margin: 0 0 12px;">Booking rescheduled</h2>
        <p style="margin: 0 0 12px;">A booking for <strong>${escapeHtml(
          params.meetingName
        )}</strong> has been rescheduled.</p>
        <div style="padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px; margin: 0 0 12px;">
          <div><strong>Guest:</strong> ${escapeHtml(params.guestName)} (${escapeHtml(
            params.guestEmail
          )})</div>
          <div><strong>Previous:</strong> ${escapeHtml(oldStart)} — ${escapeHtml(oldEnd)}</div>
          <div><strong>New:</strong> ${escapeHtml(newStart)} — ${escapeHtml(newEnd)}</div>
          <div><strong>Time zone:</strong> ${escapeHtml(params.timeZone)}</div>
          ${renderConferenceDetails(params)}
        </div>
      </div>
    `.trim(),
  };
}

export function guestCancelledEmail(params: {
  meetingName: string;
  guestName: string;
  startTime: Date;
  endTime: Date;
  timeZone: string;
  conferenceLocation?: string | null;
  conferenceJoinUrl?: string | null;
}) {
  const start = formatDateTime(params.startTime, params.timeZone);
  const end = formatDateTime(params.endTime, params.timeZone);

  return {
    subject: `Cancelled: ${params.meetingName}`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.5;">
        <h2 style="margin: 0 0 12px;">Booking cancelled</h2>
        <p style="margin: 0 0 12px;">Hi ${escapeHtml(params.guestName)},</p>
        <p style="margin: 0 0 12px;">Your booking for <strong>${escapeHtml(
          params.meetingName
        )}</strong> has been cancelled.</p>
        <div style="padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px;">
          <div><strong>Was scheduled:</strong> ${escapeHtml(start)} — ${escapeHtml(end)}</div>
          <div><strong>Time zone:</strong> ${escapeHtml(params.timeZone)}</div>
          ${renderConferenceDetails(params)}
        </div>
      </div>
    `.trim(),
  };
}

export function hostCancelledEmail(params: {
  meetingName: string;
  guestName: string;
  guestEmail: string;
  startTime: Date;
  endTime: Date;
  timeZone: string;
  conferenceLocation?: string | null;
  conferenceJoinUrl?: string | null;
}) {
  const start = formatDateTime(params.startTime, params.timeZone);
  const end = formatDateTime(params.endTime, params.timeZone);

  return {
    subject: `Cancelled: ${params.meetingName}`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.5;">
        <h2 style="margin: 0 0 12px;">Booking cancelled</h2>
        <p style="margin: 0 0 12px;">A booking for <strong>${escapeHtml(
          params.meetingName
        )}</strong> was cancelled.</p>
        <div style="padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px;">
          <div><strong>Guest:</strong> ${escapeHtml(params.guestName)} (${escapeHtml(
            params.guestEmail
          )})</div>
          <div><strong>Was scheduled:</strong> ${escapeHtml(start)} — ${escapeHtml(end)}</div>
          <div><strong>Time zone:</strong> ${escapeHtml(params.timeZone)}</div>
          ${renderConferenceDetails(params)}
        </div>
      </div>
    `.trim(),
  };
}

export function guestBookingReminderEmail(params: {
  meetingName: string;
  guestName: string;
  startTime: Date;
  endTime: Date;
  timeZone: string;
  label: string;
}) {
  const start = formatDateTime(params.startTime, params.timeZone);
  const end = formatDateTime(params.endTime, params.timeZone);

  return {
    subject: `Reminder: ${params.meetingName} in ${params.label}`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.5;">
        <h2 style="margin: 0 0 12px;">Reminder</h2>
        <p style="margin: 0 0 12px;">Hi ${escapeHtml(params.guestName)},</p>
        <p style="margin: 0 0 12px;">Your meeting <strong>${escapeHtml(
          params.meetingName
        )}</strong> starts in ${escapeHtml(params.label)}.</p>
        <div style="padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px;">
          <div><strong>Starts:</strong> ${escapeHtml(start)}</div>
          <div><strong>Ends:</strong> ${escapeHtml(end)}</div>
          <div><strong>Time zone:</strong> ${escapeHtml(params.timeZone)}</div>
        </div>
      </div>
    `.trim(),
  };
}

export function hostBookingReminderEmail(params: {
  meetingName: string;
  guestName: string;
  guestEmail: string;
  startTime: Date;
  endTime: Date;
  timeZone: string;
  label: string;
}) {
  const start = formatDateTime(params.startTime, params.timeZone);
  const end = formatDateTime(params.endTime, params.timeZone);

  return {
    subject: `Reminder: ${params.meetingName} with ${params.guestName} in ${params.label}`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.5;">
        <h2 style="margin: 0 0 12px;">Reminder</h2>
        <p style="margin: 0 0 12px;">Your meeting <strong>${escapeHtml(
          params.meetingName
        )}</strong> with ${escapeHtml(params.guestName)} starts in ${escapeHtml(params.label)}.</p>
        <div style="padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px;">
          <div><strong>Guest:</strong> ${escapeHtml(params.guestName)} (${escapeHtml(
            params.guestEmail
          )})</div>
          <div><strong>Starts:</strong> ${escapeHtml(start)}</div>
          <div><strong>Ends:</strong> ${escapeHtml(end)}</div>
          <div><strong>Time zone:</strong> ${escapeHtml(params.timeZone)}</div>
        </div>
      </div>
    `.trim(),
  };
}

function escapeHtml(input: string) {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
