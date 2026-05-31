'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type IcsConnection = {
  calendarId: string;
  calendarName: string;
  providerAccountId: string;
};

type Props = {
  connections: IcsConnection[];
};

export function IcsCalendarForm({ connections }: Props) {
  const router = useRouter();

  const [urlName, setUrlName] = useState('');
  const [url, setUrl] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const [fileName, setFileName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const hasAny = connections.length > 0;

  const sortedConnections = useMemo(() => {
    return [...connections].sort((a, b) => a.calendarName.localeCompare(b.calendarName));
  }, [connections]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribing(true);

    try {
      const res = await fetch('/api/integrations/ics/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, name: urlName || undefined }),
      });

      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'Failed to subscribe');

      toast.success('ICS feed added');
      setUrl('');
      setUrlName('');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to subscribe');
    } finally {
      setSubscribing(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Choose an .ics file first');
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.set('file', file);
      if (fileName.trim()) form.set('name', fileName.trim());

      const res = await fetch('/api/integrations/ics/upload', {
        method: 'POST',
        body: form,
      });

      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'Failed to upload');

      toast.success('ICS file imported');
      setFile(null);
      setFileName('');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (calendarId: string) => {
    setDeletingId(calendarId);
    try {
      const res = await fetch(`/api/integrations/ics/${encodeURIComponent(calendarId)}`, {
        method: 'DELETE',
      });

      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'Failed to delete');

      toast.success('Removed');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Add by URL</CardTitle>
          <CardDescription>
            Paste a public .ics URL (for example, a shared calendar feed). GrabbaTime will fetch it
            when building your calendar view.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={handleSubscribe}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="ics-url-name">Name (optional)</Label>
                <Input
                  id="ics-url-name"
                  value={urlName}
                  onChange={(e) => setUrlName(e.target.value)}
                  placeholder="My shared calendar"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ics-url">ICS URL</Label>
                <Input
                  id="ics-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/calendar.ics"
                  required
                />
              </div>
            </div>
            <Button type="submit" variant="outline" disabled={subscribing}>
              {subscribing ? 'Adding…' : 'Add ICS URL'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Import a file</CardTitle>
          <CardDescription>
            Upload an .ics file to import events. This is stored privately in your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={handleUpload}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="ics-file-name">Name (optional)</Label>
                <Input
                  id="ics-file-name"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="My imported calendar"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ics-file">ICS file</Label>
                <Input
                  id="ics-file"
                  type="file"
                  accept=".ics,text/calendar"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
            </div>
            <Button type="submit" variant="outline" disabled={uploading}>
              {uploading ? 'Uploading…' : 'Upload ICS file'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Imported feeds</CardTitle>
          <CardDescription>
            {hasAny
              ? 'These ICS sources will show up on your dashboard calendar.'
              : 'No ICS feeds imported yet.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {sortedConnections.map((c) => (
            <div
              key={c.calendarId}
              className="flex items-center justify-between gap-3 rounded-lg border p-3"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{c.calendarName}</div>
                <div className="text-muted-foreground truncate text-xs">{c.providerAccountId}</div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleDelete(c.calendarId)}
                disabled={deletingId === c.calendarId}
              >
                {deletingId === c.calendarId ? 'Removing…' : 'Remove'}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
