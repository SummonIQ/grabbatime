'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProGateProps {
  children: React.ReactNode;
  feature: string;
  description: string;
}

export function ProGate({ children, feature, description }: ProGateProps) {
  return (
    <div className="relative">
      <div className="pointer-events-none select-none" aria-hidden="true">
        <div
          className="max-h-[600px] overflow-hidden opacity-40 blur-[2px]"
          style={{ maskImage: 'linear-gradient(to bottom, black 30%, transparent 100%)' }}
        >
          {children}
        </div>
      </div>
      <div className="absolute inset-0 flex items-start justify-center pt-32">
        <div className="flex flex-col items-center rounded-xl border border-border/60 bg-card/95 px-8 py-8 text-center shadow-lg backdrop-blur-sm">
          <Lock className="mb-3 h-10 w-10 text-violet-400" />
          <h3 className="mb-1 text-lg font-semibold">{feature}</h3>
          <p className="mb-5 max-w-sm text-sm text-muted-foreground">{description}</p>
          <Button asChild>
            <Link href="/dashboard/billing">Upgrade to Pro</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
