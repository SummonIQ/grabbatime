import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// DELETE /api/availability/exceptions/[id] - Delete an exception
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if exception exists and belongs to user
    const existing = await db.availabilityException.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Exception not found' }, { status: 404 });
    }

    await db.availabilityException.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting exception:', error);
    return NextResponse.json({ error: 'Failed to delete exception' }, { status: 500 });
  }
}
