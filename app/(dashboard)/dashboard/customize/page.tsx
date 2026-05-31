import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { getUserPlan } from '@/lib/stripe';
import { CustomizeClient } from './customize-client';
import { DEFAULT_CUSTOMIZATION } from './customization';

export async function CustomizeContent() {
  const user = await requireCurrentUser();

  const [customization, { limits }, meetingTypes] = await Promise.all([
    db.pageCustomization.findUnique({
      where: { userId: user.id },
      select: {
        brandColor: true,
        accentColor: true,
        backgroundStyle: true,
        showPoweredBy: true,
        logoUrl: true,
        headline: true,
        subheadline: true,
      },
    }),
    getUserPlan(user.id),
    db.meetingType.findMany({
      where: { userId: user.id },
      select: { slug: true, isActive: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const activeMeetingType = meetingTypes.find((meetingType) => meetingType.isActive) ?? meetingTypes[0];

  return (
    <CustomizeClient
      canCustomize={limits.canCustomizePage}
      initialCustomization={{
        brandColor: customization?.brandColor ?? DEFAULT_CUSTOMIZATION.brandColor,
        accentColor: customization?.accentColor ?? DEFAULT_CUSTOMIZATION.accentColor,
        backgroundStyle: customization?.backgroundStyle ?? DEFAULT_CUSTOMIZATION.backgroundStyle,
        showPoweredBy: customization?.showPoweredBy ?? DEFAULT_CUSTOMIZATION.showPoweredBy,
        logoUrl: customization?.logoUrl ?? DEFAULT_CUSTOMIZATION.logoUrl,
        headline: customization?.headline ?? DEFAULT_CUSTOMIZATION.headline,
        subheadline: customization?.subheadline ?? DEFAULT_CUSTOMIZATION.subheadline,
      }}
      previewSlug={activeMeetingType?.slug ?? null}
    />
  );
}

export default async function CustomizePage() {
  return <CustomizeContent />;
}
