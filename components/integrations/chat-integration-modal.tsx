'use client';

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface ChatIntegrationModalProps {
  kind: 'slack' | 'discord';
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const COPY = {
  slack: {
    title: 'Connect Slack',
    placeholder: 'https://hooks.slack.com/services/T.../B.../...',
    help: (
      <>
        Create an{' '}
        <a
          href="https://api.slack.com/messaging/webhooks"
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-400 underline"
        >
          Incoming Webhook
        </a>{' '}
        in your Slack workspace, choose the channel to post to, and paste the webhook URL
        here. Bookings will post as formatted messages to that channel.
      </>
    ),
  },
  discord: {
    title: 'Connect Discord',
    placeholder: 'https://discord.com/api/webhooks/...',
    help: (
      <>
        In Discord, open your server and go to{' '}
        <span className="font-medium">Server Settings → Integrations → Webhooks</span>. Click
        <span className="font-medium"> New Webhook</span>, pick a channel, copy the webhook
        URL, and paste it here.
      </>
    ),
  },
};

export function ChatIntegrationModal({ kind, open, onOpenChange }: ChatIntegrationModalProps) {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const copy = COPY[kind];

  const handleConnect = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/integrations/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to connect');
      toast.success(`${kind === 'slack' ? 'Slack' : 'Discord'} connected`);
      setUrl('');
      onOpenChange(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to connect');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>{copy.help}</p>
              <p>You&apos;ll get a message for every booking created, cancelled, or rescheduled.</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="chat-webhook-url" className="text-xs">
            Webhook URL
          </Label>
          <Input
            id="chat-webhook-url"
            type="url"
            placeholder={copy.placeholder}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={saving}
            className="font-mono text-xs"
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConnect} disabled={saving || !url.trim()}>
            {saving ? 'Connecting...' : 'Connect'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
