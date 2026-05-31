'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function HubSpotDisconnectButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleDisconnect() {
    setLoading(true);
    try {
      const res = await fetch('/api/integrations/hubspot/disconnect', {
        method: 'POST',
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="destructive" onClick={handleDisconnect} disabled={loading}>
      {loading ? 'Disconnecting...' : 'Disconnect'}
    </Button>
  );
}
