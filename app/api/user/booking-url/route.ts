import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';

const VALID_PREFIXES = ['book', 'booking', 'schedule', 'meet', 'reserve', 'call'];
const RESERVED_PATHS = new Set([
  'api', 'dashboard', 'sign-in', 'sign-up', 'book', 'booking', 'booking-confirmed',
  'booking-manage', 'forgot-password', 'reset-password', 'admin', 'settings',
  'help', 'pricing', 'about', 'contact', 'terms', 'privacy', 'blog',
  'oauth-complete', 'changelog', 'careers', 'status', 'cookies',
]);

export async function PATCH(request: Request) {
  const user = await requireCurrentUser();
  const { username, bookingPrefix } = await request.json();

  if (!username || typeof username !== 'string') {
    return NextResponse.json({ error: 'Username is required' }, { status: 400 });
  }

  const cleaned = username.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (cleaned.length < 2) {
    return NextResponse.json({ error: 'Username must be at least 2 characters' }, { status: 400 });
  }
  if (cleaned.length > 30) {
    return NextResponse.json({ error: 'Username must be 30 characters or less' }, { status: 400 });
  }
  if (RESERVED_PATHS.has(cleaned)) {
    return NextResponse.json({ error: 'That username is reserved' }, { status: 400 });
  }
  if (bookingPrefix && !VALID_PREFIXES.includes(bookingPrefix)) {
    return NextResponse.json({ error: 'Invalid booking prefix' }, { status: 400 });
  }

  const existing = await db.user.findFirst({
    where: { username: cleaned, id: { not: user.id } },
  });
  if (existing) {
    return NextResponse.json({ error: 'That username is already taken' }, { status: 409 });
  }

  await db.user.update({
    where: { id: user.id },
    data: { username: cleaned, ...(bookingPrefix && { bookingPrefix }) },
  });

  return NextResponse.json({ success: true });
}
