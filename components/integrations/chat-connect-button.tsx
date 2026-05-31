'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ChatIntegrationModal } from './chat-integration-modal';

interface ChatConnectButtonProps {
  kind: 'slack' | 'discord';
  isConnected: boolean;
  endpointId?: string;
  canUse: boolean;
}

export function ChatConnectButton({ kind, isConnected, endpointId, canUse }: ChatConnectButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  const handleDisconnect = async () => {
    if (!endpointId) return;
    setDisconnecting(true);
    try {
      const res = await fetch(
        `/api/integrations/chat?id=${encodeURIComponent(endpointId)}`,
        { method: 'DELETE' }
      );
      if (!res.ok) throw new Error('Failed to disconnect');
      toast.success(`${kind === 'slack' ? 'Slack' : 'Discord'} disconnected`);
      router.refresh();
    } catch {
      toast.error('Failed to disconnect');
    } finally {
      setDisconnecting(false);
    }
  };

  if (isConnected) {
    return (
      <Button
        variant="outline"
        className="w-full"
        size="sm"
        onClick={handleDisconnect}
        disabled={disconnecting}
      >
        {disconnecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        Disconnect
      </Button>
    );
  }

  if (!canUse) {
    return (
      <Button asChild variant="outline" className="w-full" size="sm">
        <Link href="/dashboard/billing">Upgrade to Pro</Link>
      </Button>
    );
  }

  return (
    <>
      <Button variant="outline" className="w-full" size="sm" onClick={() => setOpen(true)}>
        Connect
      </Button>
      <ChatIntegrationModal kind={kind} open={open} onOpenChange={setOpen} />
    </>
  );
}
