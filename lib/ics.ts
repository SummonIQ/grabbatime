export type IcsInviteParams = {
  uid: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  organizerName?: string | null;
  organizerEmail?: string | null;
  attendeeName?: string | null;
  attendeeEmail?: string | null;
  location?: string;
  url?: string;
};

function formatIcsDate(date: Date) {
  // UTC format: YYYYMMDDTHHMMSSZ
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeIcsText(input: string) {
  // RFC 5545 escaping (minimal)
  return input
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n')
    .replaceAll('\r', '');
}

function foldIcsLine(line: string) {
  // Simple line folding at 75 octets-ish. We approximate by characters.
  const max = 75;
  if (line.length <= max) return line;
  const parts: string[] = [];
  let i = 0;
  while (i < line.length) {
    const chunk = line.slice(i, i + max);
    parts.push(i === 0 ? chunk : ` ${chunk}`);
    i += max;
  }
  return parts.join('\r\n');
}

export function buildIcsInvite(params: IcsInviteParams) {
  const lines: string[] = [];

  lines.push('BEGIN:VCALENDAR');
  lines.push('VERSION:2.0');
  lines.push('PRODID:-//GrabbaTime//EN');
  lines.push('CALSCALE:GREGORIAN');
  lines.push('METHOD:REQUEST');
  lines.push('BEGIN:VEVENT');

  lines.push(`UID:${escapeIcsText(params.uid)}`);
  lines.push(`DTSTAMP:${formatIcsDate(new Date())}`);
  lines.push(`DTSTART:${formatIcsDate(params.startTime)}`);
  lines.push(`DTEND:${formatIcsDate(params.endTime)}`);
  lines.push(`SUMMARY:${escapeIcsText(params.title)}`);

  if (params.description) {
    lines.push(`DESCRIPTION:${escapeIcsText(params.description)}`);
  }

  if (params.location) {
    lines.push(`LOCATION:${escapeIcsText(params.location)}`);
  }

  if (params.url) {
    lines.push(`URL:${escapeIcsText(params.url)}`);
  }

  if (params.organizerEmail) {
    const cn = params.organizerName ? `;CN=${escapeIcsText(params.organizerName)}` : '';
    lines.push(`ORGANIZER${cn}:MAILTO:${escapeIcsText(params.organizerEmail)}`);
  }

  if (params.attendeeEmail) {
    const cn = params.attendeeName ? `;CN=${escapeIcsText(params.attendeeName)}` : '';
    lines.push(
      `ATTENDEE${cn};ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:MAILTO:${escapeIcsText(
        params.attendeeEmail
      )}`
    );
  }

  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');

  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

export function toBase64(input: string) {
  return Buffer.from(input, 'utf8').toString('base64');
}
