import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserPlan } from '@/lib/stripe';
import { getSmartSuggestions } from '@/lib/ai-suggestions';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const meetingTypeId = searchParams.get('meetingTypeId');
    const date = searchParams.get('date');

    if (!meetingTypeId || !date) {
      return NextResponse.json(
        { error: 'meetingTypeId and date are required' },
        { status: 400 }
      );
    }

    const meetingType = await db.meetingType.findFirst({
      where: { id: meetingTypeId, isActive: true },
      select: { userId: true, duration: true },
    });

    if (!meetingType) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    const { limits } = await getUserPlan(meetingType.userId);
    if (!limits.canUseAiSuggestions) {
      return NextResponse.json({ suggestions: [] });
    }

    const suggestions = await getSmartSuggestions(
      meetingType.userId,
      meetingTypeId,
      date,
      meetingType.duration
    );

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error('AI suggestions error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
