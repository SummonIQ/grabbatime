'use client';

import Link from 'next/link';
import { useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';

type MeetingTypeSetting = {
  id: string;
  name: string;
  slug: string;
  duration: number;
  isActive: boolean;
  conferenceProvider: 'none' | 'google_meet';
};

type Props = {
  isConnected: boolean;
  meetingTypes: MeetingTypeSetting[];
};

export function GoogleMeetSettings({ isConnected, meetingTypes }: Props) {
  const [items, setItems] = useState(meetingTypes);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const enabledCount = useMemo(
    () => items.filter((item) => item.conferenceProvider === 'google_meet').length,
    [items]
  );

  const updateConferenceProvider = (meetingTypeId: string, enabled: boolean) => {
    if (!isConnected) {
      toast.error('Connect Google Calendar before enabling Google Meet.');
      return;
    }

    const nextProvider = enabled ? 'google_meet' : 'none';
    const previousItems = items;

    setItems((current) =>
      current.map((item) =>
        item.id === meetingTypeId ? { ...item, conferenceProvider: nextProvider } : item
      )
    );
    setPendingId(meetingTypeId);

    startTransition(async () => {
      try {
        const response = await fetch(`/api/meeting-types/${meetingTypeId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conferenceProvider: nextProvider }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data?.error || 'Failed to update Google Meet setting');
        }

        toast.success(
          enabled ? 'Google Meet enabled for meeting type' : 'Google Meet disabled for meeting type'
        );
      } catch (error) {
        setItems(previousItems);
        toast.error(error instanceof Error ? error.message : 'Failed to update Google Meet setting');
      } finally {
        setPendingId((current) => (current === meetingTypeId ? null : current));
      }
    });
  };

  return (
    <Card className="border-violet-500/20 bg-violet-500/5">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-base">Meeting Type Routing</CardTitle>
            <CardDescription>
              Choose which booking pages should generate Google Meet links automatically.
            </CardDescription>
          </div>
          <Badge variant="outline" className="border-violet-500/30 text-violet-200">
            {enabledCount} enabled
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isConnected ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
            Connect Google Calendar first. Once connected, you can turn Meet links on for any
            meeting type from this page.
          </div>
        ) : null}

        {items.length === 0 ? (
          <div className="rounded-xl border border-border/60 bg-muted/30 p-4 text-sm">
            <div className="font-medium">No meeting types yet</div>
            <p className="text-muted-foreground mt-1">
              Create a booking page first, then decide whether it should include a Google Meet
              link.
            </p>
            <div className="mt-4">
              <Button asChild>
                <Link href="/dashboard/meeting-types/new">Create meeting type</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const checked = item.conferenceProvider === 'google_meet';
              const rowPending = pendingId === item.id && isPending;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-xl border border-border/60 bg-muted/20 p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="truncate text-sm font-medium">{item.name}</div>
                      {!item.isActive ? (
                        <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                          Inactive
                        </Badge>
                      ) : null}
                      <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                        {item.duration} min
                      </Badge>
                    </div>
                    <div className="text-muted-foreground text-xs">/{item.slug}</div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={checked}
                        disabled={!isConnected || rowPending}
                        aria-label={`Toggle Google Meet for ${item.name}`}
                        onCheckedChange={(value) => updateConferenceProvider(item.id, value)}
                      />
                      <div className="text-sm">
                        <div className="font-medium">
                          {checked ? 'Google Meet enabled' : 'No video link'}
                        </div>
                        <div className="text-muted-foreground text-xs">
                          {rowPending ? 'Saving…' : 'Applies to new bookings and reschedules'}
                        </div>
                      </div>
                    </div>

                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/meeting-types/${item.id}/edit`}>Edit details</Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
