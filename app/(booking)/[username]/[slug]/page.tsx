import { notFound } from 'next/navigation';

import { db } from '@/lib/db';
import { BookingClient } from '../../book/[slug]/booking-client';

export default async function UserBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string; slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { username, slug } = await params;
  const query = searchParams ? await searchParams : {};

  const user = await db.user.findFirst({
    where: { username },
    select: { id: true },
  });

  if (!user) {
    notFound();
  }

  const meetingType = await db.meetingType.findFirst({
    where: { slug, userId: user.id, isActive: true, archivedAt: null },
    select: {
      id: true,
      name: true,
      description: true,
      duration: true,
      slug: true,
      color: true,
      bufferBefore: true,
      bufferAfter: true,
      smsRemindersEnabled: true,
      userId: true,
      user: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  });

  if (!meetingType) {
    notFound();
  }

  const pageCustomization = await db.pageCustomization.findUnique({
    where: { userId: meetingType.userId },
    select: {
      brandColor: true,
      accentColor: true,
      backgroundStyle: true,
      showPoweredBy: true,
      logoUrl: true,
      headline: true,
      subheadline: true,
    },
  });

  const getQueryValue = (key: string) => {
    const value = query[key];
    if (Array.isArray(value)) return value[0];
    return value;
  };

  const previewEnabled = getQueryValue('preview') === '1';
  const previewBackgroundStyle = getQueryValue('backgroundStyle');
  const allowedBackgroundStyles = new Set(['aurora', 'solid', 'gradient', 'minimal']);

  const mergedCustomization = previewEnabled || pageCustomization
    ? {
        brandColor: getQueryValue('brandColor') ?? pageCustomization?.brandColor ?? '#06b6d4',
        accentColor: getQueryValue('accentColor') ?? pageCustomization?.accentColor ?? '#f59e0b',
        backgroundStyle:
          previewBackgroundStyle && allowedBackgroundStyles.has(previewBackgroundStyle)
            ? previewBackgroundStyle
            : pageCustomization?.backgroundStyle ?? 'aurora',
        showPoweredBy:
          getQueryValue('showPoweredBy') === '1'
            ? true
            : getQueryValue('showPoweredBy') === '0'
              ? false
              : pageCustomization?.showPoweredBy ?? true,
        logoUrl: getQueryValue('logoUrl') ?? pageCustomization?.logoUrl ?? null,
        headline: getQueryValue('headline') ?? pageCustomization?.headline ?? null,
        subheadline: getQueryValue('subheadline') ?? pageCustomization?.subheadline ?? null,
      }
    : null;

  const { userId: _userId, ...meetingTypeData } = meetingType;

  return <BookingClient meetingType={{ ...meetingTypeData, pageCustomization: mergedCustomization }} />;
}
