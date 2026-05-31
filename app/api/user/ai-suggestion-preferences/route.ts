import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import {
  aiSuggestionPreferencesSchema,
  defaultAiSuggestionPreferences,
  normalizeAiSuggestionPreferences,
} from '@/lib/ai-suggestion-preferences';
import { getUserPlan } from '@/lib/stripe';

type UserDelegate = {
  findUnique: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
};

const userTable = (db as unknown as { user: UserDelegate }).user;

export async function GET(req: NextRequest) {
  try {
    const userSession = await getApiUser(req);

    if (!userSession) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await userTable.findUnique({
      where: { id: userSession.id },
      select: { aiSuggestionPreferences: true },
    });

    return NextResponse.json({
      preferences: normalizeAiSuggestionPreferences(
        (user as { aiSuggestionPreferences?: unknown } | null)?.aiSuggestionPreferences
      ),
    });
  } catch (error) {
    console.error('Error fetching AI suggestion preferences:', error);
    return NextResponse.json({ error: 'Failed to fetch AI suggestion preferences' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const userSession = await getApiUser(req);

    if (!userSession) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { limits } = await getUserPlan(userSession.id);
    if (!limits.canUseAiSuggestions) {
      return NextResponse.json(
        {
          error: 'AI scheduling preferences are available on Pro and Team plans',
          preferences: defaultAiSuggestionPreferences,
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parseResult = aiSuggestionPreferencesSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: parseResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updatedUser = await userTable.update({
      where: { id: userSession.id },
      data: {
        aiSuggestionPreferences: parseResult.data,
      },
      select: {
        aiSuggestionPreferences: true,
      },
    });

    return NextResponse.json({
      preferences: normalizeAiSuggestionPreferences(
        (updatedUser as { aiSuggestionPreferences?: unknown } | null)?.aiSuggestionPreferences
      ),
    });
  } catch (error) {
    console.error('Error updating AI suggestion preferences:', error);
    return NextResponse.json({ error: 'Failed to update AI suggestion preferences' }, { status: 500 });
  }
}
