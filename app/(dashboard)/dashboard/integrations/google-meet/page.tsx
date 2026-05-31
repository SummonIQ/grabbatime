import Link from 'next/link';
import { CheckCircle2, Video } from 'lucide-react';

import { GoogleMeetSettings } from '@/components/integrations/google-meet-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';

async function getGoogleMeetSettings() {
  const user = await requireCurrentUser();

  const [connections, meetingTypes] = await Promise.all([
    db.calendarConnection.findMany({
      where: { userId: user.id, provider: 'google' },
      orderBy: [{ isPrimary: 'desc' }, { calendarName: 'asc' }],
      select: { calendarId: true, calendarName: true, providerAccountId: true, isPrimary: true },
    }),
    db.meetingType.findMany({
      where: { userId: user.id },
      orderBy: [{ isActive: 'desc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        duration: true,
        isActive: true,
        conferenceProvider: true,
      },
    }),
  ]);

  const primaryConnection = connections.find((connection) => connection.isPrimary) || connections[0];

  return {
    isConnected: connections.length > 0,
    accountLabel: primaryConnection?.providerAccountId || '',
    calendarCount: connections.length,
    meetingTypes: meetingTypes.map((meetingType) => ({
      ...meetingType,
      conferenceProvider: (
        meetingType.conferenceProvider === 'google_meet' ? 'google_meet' : 'none'
      ) as 'none' | 'google_meet',
    })),
  };
}

export default async function GoogleMeetIntegrationPage() {
  const { isConnected, accountLabel, calendarCount, meetingTypes } = await getGoogleMeetSettings();

  return (
    <div className="px-4 pt-6 sm:px-7 pb-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-base font-medium">Google Meet</h1>
            <p className="text-muted-foreground text-sm">
              Configure which booking pages should create Meet links automatically.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/integrations/google">Google Calendar Settings</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/integrations">Back to Integrations</Link>
            </Button>
          </div>
        </div>

        {/* Stat-tile status card with emerald glow when ready, amber when gated */}
        <div className="relative max-w-3xl overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-4 shadow-md dark:bg-white/[0.015]">
          <div
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${isConnected ? 'rgba(16, 185, 129, 0.22)' : 'rgba(245, 158, 11, 0.18)'} 0%, transparent 76%)`,
            }}
          />
          <div
            className={`pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] ${
              isConnected
                ? 'from-emerald-500/14 via-emerald-400/6 to-transparent'
                : 'from-amber-500/12 via-amber-400/5 to-transparent'
            }`}
          />
          <div className="relative">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                  isConnected ? 'bg-emerald-600/10' : 'bg-amber-600/10'
                }`}
              >
                {isConnected ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                ) : (
                  <Video className="h-5 w-5 text-amber-500" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-base font-semibold">
                  {isConnected ? 'Ready to generate Meet links' : 'Google Calendar required'}
                </p>
                <p className="text-muted-foreground text-sm">
                  {isConnected
                    ? `Using ${accountLabel || 'your Google account'} across ${calendarCount} connected calendar${calendarCount === 1 ? '' : 's'}.`
                    : 'Connect Google Calendar before you turn Google Meet on for booking pages.'}
                </p>
              </div>
            </div>
            {!isConnected ? (
              <div className="mt-3">
                <Button asChild>
                  <Link href="/dashboard/integrations/google">Connect Google Calendar</Link>
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <GoogleMeetSettings isConnected={isConnected} meetingTypes={meetingTypes} />
      </div>
    </div>
  );
}
