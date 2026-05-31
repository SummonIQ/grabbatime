import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';

import { OAuthPopupButton } from '@/components/integrations/oauth-popup-button';
import { CalendarColorSettings } from '@/components/integrations/calendar-color-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCalendarColorPreferenceKey, getDefaultCalendarColor } from '@/lib/calendar-colors';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';

async function getMicrosoftConnection() {
  const user = await requireCurrentUser();

  const connection = await db.calendarConnection.findFirst({
    where: { userId: user.id, provider: 'microsoft' },
    select: { calendarId: true, calendarName: true },
  });

  return {
    isConnected: !!connection,
    calendarId: connection?.calendarId || 'primary',
    calendarName: connection?.calendarName || '',
  };
}

export default async function MicrosoftCalendarConnectPage() {
  const { isConnected, calendarId, calendarName } = await getMicrosoftConnection();

  const baseUrl = process.env.NEXT_PUBLIC_HOST || 'http://localhost:10070';
  const redirectUri = `${baseUrl}/api/integrations/microsoft/callback`;

  return (
    <div className="px-4 pt-6 sm:px-7 pb-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-base font-medium">Outlook Calendar</h1>
            <p className="text-muted-foreground text-sm">
              Connect Microsoft Outlook or Microsoft 365 via OAuth and review the calendar that
              GrabbaTime uses for conflict checks.
            </p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/integrations">Back to Integrations</Link>
          </Button>
        </div>

        {isConnected ? (
          /* Emerald stat-tile for connected */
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
                  Outlook Calendar is connected{calendarName ? ` (${calendarName})` : ''}.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row">
          {isConnected ? (
            <form
              action={`/api/integrations/microsoft/disconnect?returnTo=${encodeURIComponent(
                '/dashboard/integrations/microsoft'
              )}`}
              method="POST"
            >
              <Button variant="outline">Disconnect</Button>
            </form>
          ) : (
            <OAuthPopupButton
              variant="outline"
              href={`/api/integrations/microsoft/start?returnTo=${encodeURIComponent(
                '/oauth-complete'
              )}`}
              popupName="microsoft-oauth"
              popupWidth={500}
              popupHeight={650}
            >
              Connect Outlook Calendar
            </OAuthPopupButton>
          )}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="space-y-5">
            {isConnected ? (
              <CalendarColorSettings
                accounts={[
                  {
                    id: calendarId,
                    label: calendarName || 'Outlook Calendar',
                    storageKey: getCalendarColorPreferenceKey('microsoft', calendarId),
                    defaultColor: getDefaultCalendarColor('microsoft'),
                  },
                ]}
              />
            ) : null}
          </div>

          <Card className="xl:sticky xl:top-6">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Setup Reference</CardTitle>
              <CardDescription>
                This integration uses Microsoft Entra OAuth. You’ll need an app registration with
                the redirect URL below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <Image
                  src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg"
                  alt="Microsoft"
                  width={92}
                  height={20}
                  unoptimized
                  className="h-6 w-auto"
                />
                <div className="text-muted-foreground text-sm">
                  Configure this inside Microsoft Entra / Azure.
                </div>
              </div>

              <ol className="list-decimal space-y-2 pl-4">
                <li>Create an app registration in Microsoft Entra.</li>
                <li>
                  Add this Web redirect URI:
                  <div className="text-muted-foreground mt-1 font-mono text-xs">{redirectUri}</div>
                </li>
                <li>Set `MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET`.</li>
                <li>
                  Grant delegated permissions:
                  <div className="text-muted-foreground mt-1 font-mono text-xs">
                    User.Read
                    <br />
                    Calendars.Read
                  </div>
                </li>
                <li>Click “Connect Outlook Calendar” above and approve access.</li>
              </ol>

              <div className="text-muted-foreground">
                Docs:{' '}
                <a
                  href="https://entra.microsoft.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-600 underline underline-offset-4 dark:text-violet-400"
                >
                  Microsoft Entra
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
