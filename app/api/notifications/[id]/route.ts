import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { auth } from '@/lib/auth';
import { markNotificationRead } from '@/lib/notifications';

const bodySchema = z.object({
  read: z.boolean(),
});

// PATCH /api/notifications/:id
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json = (await req.json().catch(() => null)) as unknown;
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const updated = await markNotificationRead({
      userId: session.user.id,
      id: params.id,
      read: parsed.data.read,
    });

    return NextResponse.json({ success: true, item: updated });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
