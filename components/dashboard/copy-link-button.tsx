'use client';

import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { buildBookingUrl } from '@/lib/booking-links';

interface CopyLinkButtonProps {
  slug: string;
  username?: string | null;
}

export function CopyLinkButton({ slug, username }: CopyLinkButtonProps) {
  const copyBookingLink = () => {
    const link = buildBookingUrl(window.location.origin, slug, username);
    navigator.clipboard.writeText(link);
    toast.success('Booking link copied!');
  };

  return (
    <Button variant="ghost" size="sm" onClick={copyBookingLink} title="Copy link">
      <Copy className="h-3.5 w-3.5" />
    </Button>
  );
}
