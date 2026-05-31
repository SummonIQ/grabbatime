import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email';
import { auth } from '@/lib/auth';

function isAuthorized(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') return false;

  const expected = process.env.DEV_EMAIL_SECRET;
  if (!expected) return false;

  const header = req.headers.get('authorization') ?? '';
  if (header.startsWith('Bearer ')) {
    return header.slice('Bearer '.length) === expected;
  }

  const legacy = req.headers.get('x-dev-email-secret');
  return legacy === expected;
}

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const session = await auth.api.getSession({ headers: req.headers });
  const hasSession = Boolean(session?.user);

  if (!hasSession && !isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const to = body?.to as string | undefined;

  if (!to || typeof to !== 'string') {
    return NextResponse.json({ error: 'Missing `to`' }, { status: 400 });
  }

  await sendEmail({
    to,
    subject: 'GrabbaTime test email',
    html: '<p>This is a test email sent from GrabbaTime dev endpoint.</p>',
  });

  return NextResponse.json({ ok: true });
}
