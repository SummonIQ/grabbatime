import Link from 'next/link';
import { Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function BookingNotFound() {
  return (
    <div className="booking-aurora-bg bg-grain flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center [color-scheme:dark]">
      <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs font-semibold tracking-[0.22em] text-white/65 uppercase backdrop-blur-xl">
        <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
        Booking unavailable
      </div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">Meeting Type Not Found</h1>
      <p className="max-w-md text-sm leading-6 text-white/65">
        This booking link may be invalid, unpublished, or no longer available.
      </p>
      <Button asChild className="rounded-full bg-white text-black hover:bg-white/90">
        <Link href="/">Go home</Link>
      </Button>
    </div>
  );
}
