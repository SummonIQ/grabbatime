import Link from 'next/link';

import { IcsCalendarForm } from '@/components/dashboard/ics-calendar-form';
import { CalendarColorSettings } from '@/components/integrations/calendar-color-settings';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCalendarColorPreferenceKey, getDefaultCalendarColor } from '@/lib/calendar-colors';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';

async function getIcsConnections() {
  const user = await requireCurrentUser();

  const connections = await db.calendarConnection.findMany({
    where: { userId: user.id, provider: 'ics' },
    select: { calendarId: true, calendarName: true, providerAccountId: true },
    orderBy: { createdAt: 'desc' },
  });

  return { connections };
}

export default async function IcsIntegrationPage() {
  const { connections } = await getIcsConnections();

  return (
    <div className="px-4 pt-6 sm:px-7 pb-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-base font-medium">ICS Import</h1>
            <p className="text-muted-foreground text-sm">
              Import events from a shared ICS URL or upload a file, then review them directly in
              your dashboard calendar.
            </p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/integrations">Back to Integrations</Link>
          </Button>
        </div>

        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">What this does</CardTitle>
            <CardDescription>
              Imported ICS events show up on your dashboard calendar. Use this for shared feeds
              from any provider that exposes an `.ics` URL.
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="space-y-5">
            <IcsCalendarForm connections={connections} />

            {connections.length > 0 ? (
              <CalendarColorSettings
                accounts={connections.map((connection) => ({
                  id: connection.calendarId,
                  label: connection.calendarName,
                  storageKey: getCalendarColorPreferenceKey('ics', connection.calendarId),
                  defaultColor: getDefaultCalendarColor('ics'),
                  description: connection.providerAccountId,
                }))}
              />
            ) : null}
          </div>

          <Card className="xl:sticky xl:top-6">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Best for</CardTitle>
              <CardDescription>
                Shared team calendars, holiday calendars, or any feed you can’t connect through
                Google, Outlook, or iCloud directly.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}
