import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';

// DELETE /api/user/account - Delete user account and all associated data
export async function DELETE(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;

    // Delete all user data in the correct order (respecting foreign keys)
    // The cascade delete in schema should handle most of this, but being explicit
    await db.$transaction(async (tx) => {
      // Delete bookings
      await tx.booking.deleteMany({ where: { userId } });

      // Delete meeting types
      await tx.meetingType.deleteMany({ where: { userId } });

      // Delete availability rules (through availability)
      const availabilities = await tx.availability.findMany({ where: { userId } });
      for (const availability of availabilities) {
        await tx.availabilityRule.deleteMany({ where: { availabilityId: availability.id } });
      }
      await tx.availability.deleteMany({ where: { userId } });

      // Delete calendar connections
      await tx.calendarConnection.deleteMany({ where: { userId } });

      // Delete team memberships
      await tx.teamMember.deleteMany({ where: { userId } });

      // Delete sessions
      await tx.session.deleteMany({ where: { userId } });

      // Delete accounts (OAuth connections)
      await tx.account.deleteMany({ where: { userId } });

      // Finally delete the user
      await tx.user.delete({ where: { id: userId } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting account:', error);
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 });
  }
}
