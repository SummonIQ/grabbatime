import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { getUserPlan } from '@/lib/stripe';

const DEFAULTS = {
  brandColor: '#06b6d4',
  accentColor: '#f59e0b',
  backgroundStyle: 'aurora',
  showPoweredBy: true,
  logoUrl: null,
  headline: null,
  subheadline: null,
};

// GET /api/page-customization - Get the user's page customization
export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customization = await db.pageCustomization.findUnique({
      where: { userId: user.id },
    });

    return NextResponse.json(customization ?? { ...DEFAULTS, userId: user.id });
  } catch (error) {
    console.error('Error fetching page customization:', error);
    return NextResponse.json({ error: 'Failed to fetch page customization' }, { status: 500 });
  }
}

// PUT /api/page-customization - Update the user's page customization
export async function PUT(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { limits } = await getUserPlan(user.id);

    if (!limits.canCustomizePage) {
      return NextResponse.json(
        { error: 'Page customization requires a paid plan' },
        { status: 403 }
      );
    }

    const body = await req.json();

    const data: {
      brandColor?: string;
      accentColor?: string;
      backgroundStyle?: string;
      showPoweredBy?: boolean;
      logoUrl?: string | null;
      headline?: string | null;
      subheadline?: string | null;
    } = {};

    if (typeof body.brandColor === 'string') data.brandColor = body.brandColor;
    if (typeof body.accentColor === 'string') data.accentColor = body.accentColor;
    if (typeof body.backgroundStyle === 'string') data.backgroundStyle = body.backgroundStyle;
    if (typeof body.showPoweredBy === 'boolean') data.showPoweredBy = body.showPoweredBy;
    if (body.logoUrl === null || typeof body.logoUrl === 'string') data.logoUrl = body.logoUrl;
    if (body.headline === null || typeof body.headline === 'string') data.headline = body.headline;
    if (body.subheadline === null || typeof body.subheadline === 'string')
      data.subheadline = body.subheadline;

    const customization = await db.pageCustomization.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        ...data,
      },
      update: data,
    });

    return NextResponse.json(customization);
  } catch (error) {
    console.error('Error updating page customization:', error);
    return NextResponse.json({ error: 'Failed to update page customization' }, { status: 500 });
  }
}
