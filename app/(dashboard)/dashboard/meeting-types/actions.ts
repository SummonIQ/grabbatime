'use server';

import { db } from '@/lib/db';

export async function getMeetingTypes(userId: string) {
  try {
    if (!userId) {
      return { error: 'Unauthorized', data: null };
    }

    const meetingTypes = await db.meetingType.findMany({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { error: null, data: meetingTypes };
  } catch (error) {
    console.error('Error fetching meeting types:', error);
    return { error: 'Failed to fetch meeting types', data: null };
  }
}

export async function deleteMeetingType(id: string, userId: string) {
  try {
    if (!userId) {
      return { error: 'Unauthorized' };
    }

    // Verify ownership
    const meetingType = await db.meetingType.findFirst({
      where: {
        id,
        userId: userId,
      },
    });

    if (!meetingType) {
      return { error: 'Meeting type not found' };
    }

    await db.meetingType.delete({
      where: { id },
    });

    return { error: null };
  } catch (error) {
    console.error('Error deleting meeting type:', error);
    return { error: 'Failed to delete meeting type' };
  }
}
