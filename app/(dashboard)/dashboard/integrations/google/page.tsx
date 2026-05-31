import Link from 'next/link';
import { ArrowRight, Calendar, CheckCircle2 } from 'lucide-react';

import { OAuthPopupButton } from '@/components/integrations/oauth-popup-button';
import { CalendarColorSettings } from '@/components/integrations/calendar-color-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCalendarColorPreferenceKey, getDefaultCalendarColor } from '@/lib/calendar-colors';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';

async function getGoogleConnection() {
  const user = await requireCurrentUser();

  const connections = await db.calendarConnection.findMany({
    where: { userId: user.id, provider: 'google' },
    orderBy: [{ isPrimary: 'desc' }, { calendarName: 'asc' }],
    select: { calendarId: true, calendarName: true, providerAccountId: true, isPrimary: true },
  });

  const primaryConnection = connections.find((connection) => connection.isPrimary) || connections[0];

  return {
    isConnected: connections.length > 0,
    accountLabel: primaryConnection?.providerAccountId || '',
    calendars: connections,
  };
}

export default async function GoogleCalendarConnectPage() {
  const { isConnected, accountLabel, calendars } = await getGoogleConnection();

  return (
    <div className="px-4 pt-6 sm:px-7 pb-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-base font-medium">Google Calendar</h1>
            <p className="text-muted-foreground text-sm">
              Connect Gmail and Google Calendar, review connected calendars, and control how
              GrabbaTime reads your schedule.
            </p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/integrations">Back to Integrations</Link>
          </Button>
        </div>

        {isConnected ? (
          /* Stat-tile style with emerald glow for connected state */
          <div className="relative max-w-3xl overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-4 shadow-md dark:bg-white/[0.015]">
            <div
              className="pointer-events-none absolute inset-0 opacity-80"
              style={{
                background:
                  'radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, rgba(16, 185, 129, 0.22) 0%, transparent 76%)',
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] from-emerald-500/14 via-emerald-400/6 to-transparent" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <div className="min-w-0">
                <p className="text-base font-semibold">Connected</p>
                <p className="text-muted-foreground truncate text-sm">
                  Google Calendar is connected{accountLabel ? ` (${accountLabel})` : ''}.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row">
          {isConnected ? (
            <form
              action={`/api/integrations/google/disconnect?returnTo=${encodeURIComponent(
                '/dashboard/integrations/google'
              )}`}
              method="POST"
            >
              <Button variant="outline">Disconnect</Button>
            </form>
          ) : (
            <OAuthPopupButton
              variant="outline"
              href={`/api/integrations/google/start?returnTo=${encodeURIComponent(
                '/oauth-complete'
              )}`}
              popupName="google-oauth"
            >
              Connect Google Calendar
            </OAuthPopupButton>
          )}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="space-y-5">
            <Card>
              <CardHeader className="space-y-2">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                    <Calendar className="h-5 w-5 text-violet-500" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-base">Connected Calendars</CardTitle>
                    <CardDescription>
                      Review which Google calendars GrabbaTime can use for conflict checks and
                      event sync.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {calendars.length > 0 ? (
                  calendars.map((calendar) => (
                    <div
                      key={calendar.calendarId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 bg-muted/20 p-3"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">
                          {calendar.calendarName || 'Google Calendar'}
                        </div>
                        <div className="text-muted-foreground truncate text-xs">
                          {calendar.providerAccountId}
                        </div>
                      </div>
                      {calendar.isPrimary ? (
                        <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
                          Primary
                        </div>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-border/60 bg-muted/30 p-4 text-sm">
                    Connect Google Calendar to see which calendars are available to GrabbaTime.
                  </div>
                )}
              </CardContent>
            </Card>

            {isConnected ? (
              <CalendarColorSettings
                accounts={calendars.map((calendar) => ({
                  id: calendar.calendarId,
                  label: calendar.calendarName || 'Google Calendar',
                  storageKey: getCalendarColorPreferenceKey('google', calendar.calendarId),
                  defaultColor: getDefaultCalendarColor('google'),
                }))}
              />
            ) : null}
          </div>

          <div className="space-y-5">
            <Card id="google-meet">
              <CardHeader className="space-y-2">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                    <ArrowRight className="h-5 w-5 text-violet-500" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-base">Google Meet</CardTitle>
                    <CardDescription>
                      Open the dedicated Meet settings page to choose which booking pages should
                      create meeting links.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/dashboard/integrations/google-meet">Open Google Meet Settings</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">How this works</CardTitle>
                <CardDescription>
                  GrabbaTime reads the connected Google calendars above for scheduling conflicts.
                  Google Meet generation is configured separately so your calendar connection
                  settings stay focused.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
