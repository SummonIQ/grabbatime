import Image from 'next/image';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

import { AppleCalendarForm } from '@/components/dashboard/apple-calendar-form';
import { CalendarColorSettings } from '@/components/integrations/calendar-color-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCalendarColorPreferenceKey, getDefaultCalendarColor } from '@/lib/calendar-colors';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';

type NotificationDelegate = {
  findFirst: (args: unknown) => Promise<unknown>;
};

function getNotificationDelegate(): NotificationDelegate | null {
  const candidate = (db as unknown as { notification?: NotificationDelegate }).notification;
  return candidate ?? null;
}

async function getAppleConnection() {
  const user = await requireCurrentUser();

  const connection = await db.calendarConnection.findFirst({
    where: { userId: user.id, provider: 'apple' },
    select: { providerAccountId: true },
  });

  let errorHint: string | null = null;
  if (connection) {
    const notification = getNotificationDelegate();
    if (notification) {
      const errorNotif = (await notification.findFirst({
        where: {
          userId: user.id,
          type: 'integration.apple.events_fetch_failed',
          readAt: null,
        },
        select: { message: true },
        orderBy: { createdAt: 'desc' },
      })) as { message?: string } | null;
      errorHint = errorNotif?.message ?? null;
    }
  }

  return {
    email: connection?.providerAccountId || '',
    isConnected: !!connection,
    errorHint,
  };
}

export default async function AppleCalendarConnectPage() {
  const { email, isConnected, errorHint } = await getAppleConnection();

  return (
    <div className="px-4 pt-6 sm:px-7 pb-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-base font-medium">Apple Calendar</h1>
            <p className="text-muted-foreground text-sm">
              Connect iCloud Calendar with an app-specific password and manage the calendars
              GrabbaTime uses for conflicts.
            </p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/integrations">Back to Integrations</Link>
          </Button>
        </div>

        {isConnected && errorHint ? (
          /* Amber stat-tile for connection issue */
          <div className="relative max-w-3xl overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-4 shadow-md dark:bg-white/[0.015]">
            <div
              className="pointer-events-none absolute inset-0 opacity-80"
              style={{
                background:
                  'radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, rgba(245, 158, 11, 0.22) 0%, transparent 76%)',
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] from-amber-500/14 via-amber-400/6 to-transparent" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-600/10">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
              </div>
              <div className="min-w-0">
                <p className="text-base font-semibold">Connection issue</p>
                <p className="text-muted-foreground text-sm">
                  {errorHint} Try re-entering your credentials below.
                </p>
              </div>
            </div>
          </div>
        ) : isConnected ? (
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
                  Apple Calendar is connected{email ? ` as ${email}` : ''}.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="space-y-5">
            <AppleCalendarForm initialIcloudEmail={email} isConnected={isConnected} />

            {isConnected ? (
              <CalendarColorSettings
                accounts={[
                  {
                    id: 'apple-primary',
                    label: email || 'Apple Calendar',
                    storageKey: getCalendarColorPreferenceKey('apple', 'primary'),
                    defaultColor: getDefaultCalendarColor('apple'),
                    description: email || undefined,
                  },
                ]}
              />
            ) : null}
          </div>

          <Card className="xl:sticky xl:top-6">
            <CardHeader>
              <CardTitle className="text-sm font-medium">App-Specific Password Help</CardTitle>
              <CardDescription>
                Apple Calendar access requires an app-specific password, not your Apple ID
                password.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-2">
                <div>
                  1. Go to{' '}
                  <a
                    href="https://account.apple.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-violet-600 underline underline-offset-4 dark:text-violet-400"
                  >
                    account.apple.com
                  </a>{' '}
                  and sign in.
                </div>
                <div>2. Open Sign-In and Security, then App-Specific Passwords.</div>
                <div>3. Generate a password and paste it into the form.</div>
              </div>

              <div className="grid gap-4">
                <div className="bg-muted/20 overflow-hidden rounded-lg border">
                  <Image
                    src="https://support.apple.com/content/dam/edam/applecare/images/en_US/psp/psp_video_thumb/ios-26-apple-account-password.png"
                    alt="Apple Support screenshot: Apple Account password on account.apple.com"
                    width={1280}
                    height={720}
                    sizes="(max-width: 1280px) 100vw, 320px"
                    className="h-auto w-full"
                  />
                </div>
                <div className="bg-muted/20 overflow-hidden rounded-lg border">
                  <Image
                    src="https://support.apple.com/content/dam/edam/applecare/images/en_US/psp/psp_video_thumb/ios-26-icloud-sign-in.png"
                    alt="Apple Support screenshot: Sign in to iCloud / Apple Account"
                    width={1280}
                    height={720}
                    sizes="(max-width: 1280px) 100vw, 320px"
                    className="h-auto w-full"
                  />
                </div>
              </div>

              <div className="text-muted-foreground">
                Official Apple instructions:{' '}
                <a
                  href="https://support.apple.com/en-us/102654"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-600 underline underline-offset-4 dark:text-violet-400"
                >
                  support.apple.com/en-us/102654
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
