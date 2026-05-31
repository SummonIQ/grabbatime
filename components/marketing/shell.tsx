import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type MarketingSectionProps = {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  id?: string;
};

export function MarketingSection({
  children,
  className,
  containerClassName,
  id,
}: MarketingSectionProps) {
  return (
    <section id={id} className={className}>
      <div className={cn('container mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8', containerClassName)}>
        {children}
      </div>
    </section>
  );
}

type MarketingIntroProps = {
  children: ReactNode;
  className?: string;
};

export function MarketingIntro({ children, className }: MarketingIntroProps) {
  return <div className={cn('mx-auto w-full max-w-3xl', className)}>{children}</div>;
}

type MarketingProseProps = {
  children: ReactNode;
  className?: string;
};

export function MarketingProse({ children, className }: MarketingProseProps) {
  return (
    <div
      className={cn('prose prose-neutral dark:prose-invert mx-auto w-full max-w-3xl', className)}
    >
      {children}
    </div>
  );
}
