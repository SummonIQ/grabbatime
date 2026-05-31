import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarPlus, Calendar, Clock } from 'lucide-react';
import Link from 'next/link';
import { headers } from 'next/headers';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { getUserPlan } from '@/lib/stripe';
import {
  MeetingTypeMoreMenu,
  MeetingTypeQuickActions,
} from '@/components/dashboard/meeting-type-actions';
import { buildBookingUrl } from '@/lib/booking-links';

function hexToRgb(hex: string) {
  const normalized = hex.replace('#', '').trim();
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return { r, g, b };
}

function rgbaFromHex(hex: string, alpha: number) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

async function getMeetingTypesAndPlan() {
  const user = await requireCurrentUser();

  const [dbUser, meetingTypes, { limits }] = await Promise.all([
    db.user.findUnique({ where: { id: user.id }, select: { username: true } }),
    db.meetingType.findMany({
      where: { userId: user.id, archivedAt: null },
      orderBy: { createdAt: 'desc' },
    }),
    getUserPlan(user.id),
  ]);

  return {
    meetingTypes,
    atLimit: meetingTypes.length >= limits.meetingTypes,
    username: dbUser?.username ?? null,
  };
}

async function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '');
  }

  const requestHeaders = await headers();
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
  const protocol = requestHeaders.get('x-forwarded-proto') ?? 'http';

  if (host) {
    return `${protocol}://${host}`;
  }

  return 'http://localhost:10070';
}

export default async function MeetingTypesPage() {
  const { meetingTypes, atLimit, username } = await getMeetingTypesAndPlan();
  const baseUrl = await getBaseUrl();
  const hasUsername = !!username;

  return (
    <div className="space-y-5 px-4 pt-5 sm:px-7 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-medium">Meeting Types</h1>
          <p className="text-muted-foreground text-sm">
            Create and manage different types of meetings you offer
          </p>
        </div>
        {atLimit ? (
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/billing">
              Upgrade to add more
            </Link>
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link href="/dashboard/meeting-types/new">
              <CalendarPlus className="h-4 w-4" />
              New Meeting Type
            </Link>
          </Button>
        )}
      </div>

      {!hasUsername && meetingTypes.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm">
          <p className="font-medium text-amber-600 dark:text-amber-400">Your booking pages are not live yet</p>
          <p className="text-muted-foreground mt-0.5">
            <Link href="/dashboard/settings" className="text-violet-400 hover:underline">Reserve a username</Link> in Settings to make your meeting types accessible to guests.
          </p>
        </div>
      )}

      {/* Meeting Types Grid */}
      {meetingTypes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Calendar className="text-muted-foreground mb-3 h-10 w-10" />
            <h3 className="mb-1 text-base font-semibold">No meeting types yet</h3>
            <p className="text-muted-foreground mb-3 max-w-sm text-center text-sm">
              Create your first meeting type to start accepting bookings
            </p>
            <Button asChild size="sm">
              <Link href="/dashboard/meeting-types/new">
                <CalendarPlus className="h-4 w-4" />
                Create Meeting Type
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-2">
          {meetingTypes.map((type) => (
            <Card key={type.id} className="relative overflow-hidden border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 shadow-md">
              <div
                className="pointer-events-none absolute -top-10 -left-10 h-40 w-40 bg-linear-to-br from-(--mt-from) via-(--mt-via) to-transparent blur-2xl"
                style={{
                  ['--mt-from' as string]:
                    rgbaFromHex(type.color || '#3b82f6', 0.16) ?? 'rgba(59, 130, 246, 0.16)',
                  ['--mt-via' as string]:
                    rgbaFromHex(type.color || '#3b82f6', 0.3) ?? 'rgba(59, 130, 246, 0.3)',
                }}
              />
              <CardHeader className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <CardTitle className="min-w-0 truncate text-base leading-tight">
                        {type.name}
                      </CardTitle>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                          type.isActive
                            ? 'bg-green-50 text-green-500 dark:bg-green-500/10 dark:text-green-400'
                            : 'bg-gray-50 text-gray-500 dark:bg-gray-500/10 dark:text-gray-400'
                        }`}
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                        {type.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <MeetingTypeMoreMenu id={type.id} />
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <div className="text-muted-foreground flex items-center text-xs">
                    <Clock className="mr-1 h-3.5 w-3.5" />
                    {type.duration} min
                  </div>
                </div>

                {type.description ? (
                  <CardDescription className="mt-2">{type.description}</CardDescription>
                ) : null}
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="flex items-center justify-between">
                  <MeetingTypeQuickActions
                    slug={type.slug}
                    bookingUrl={buildBookingUrl(baseUrl, type.slug, username)}
                    username={username}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
