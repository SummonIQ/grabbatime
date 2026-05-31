'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
  initialIcloudEmail: string;
  isConnected: boolean;
};

export function AppleCalendarForm({ initialIcloudEmail, isConnected }: Props) {
  const router = useRouter();
  const [icloudEmail, setIcloudEmail] = useState(initialIcloudEmail);
  const [appPassword, setAppPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const toastId = toast.loading(
      isConnected
        ? 'Fetching updated calendar data from Apple…'
        : 'Fetching calendar data from Apple…'
    );

    try {
      const res = await fetch('/api/integrations/apple/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ icloudEmail, appPassword }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || 'Failed to connect Apple Calendar');
      }

      toast.loading('Updating Apple Calendar connection…', { id: toastId });
      setAppPassword('');
      router.refresh();
      toast.success(
        isConnected
          ? 'Apple Calendar connection restored and data updated.'
          : 'Apple Calendar connected and data fetched successfully.',
        { id: toastId }
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to connect Apple Calendar', {
        id: toastId,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      const res = await fetch(
        `/api/integrations/apple/disconnect?returnTo=${encodeURIComponent('/dashboard/integrations/apple')}`,
        { method: 'POST' }
      );

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || 'Failed to disconnect Apple Calendar');
      }

      toast.success('Apple Calendar disconnected');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to disconnect Apple Calendar');
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Apple Calendar (iCloud)</CardTitle>
          {isConnected ? (
            <Badge className="rounded-sm border-transparent bg-green-500/10 text-green-500 hover:bg-green-500/10">
              Connected
            </Badge>
          ) : null}
        </div>
        <CardDescription>
          Use an iCloud app-specific password. This stores credentials so GrabbaTime can sync via
          CalDAV.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleConnect} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="icloudEmail">iCloud Email</Label>
            <Input
              id="icloudEmail"
              value={icloudEmail}
              onChange={(e) => setIcloudEmail(e.target.value)}
              placeholder="you@icloud.com"
              disabled={saving || disconnecting}
              autoComplete="email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="appPassword">App-Specific Password</Label>
            <Input
              id="appPassword"
              value={appPassword}
              onChange={(e) => setAppPassword(e.target.value)}
              placeholder={isConnected ? 'Stored securely. Enter a new password to replace it.' : 'xxxx-xxxx-xxxx-xxxx'}
              disabled={saving || disconnecting}
              autoComplete="off"
              type="password"
            />
            <p className="text-muted-foreground text-xs">
              Saved app-specific passwords are never shown again after refresh. Re-enter one here only if you want to update it.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            {isConnected && (
              <Button
                type="button"
                variant="outline"
                onClick={handleDisconnect}
                disabled={saving || disconnecting}
              >
                {disconnecting ? 'Disconnecting…' : 'Disconnect'}
              </Button>
            )}
            <Button type="submit" disabled={saving || disconnecting}>
              {saving ? 'Saving…' : isConnected ? 'Update Connection' : 'Connect'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
