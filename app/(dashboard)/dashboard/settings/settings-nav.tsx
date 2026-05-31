'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useRef, useLayoutEffect, useState, useTransition } from 'react';
import { useSession } from '@/lib/auth-client';

const tabs = [
  { name: 'Account', href: '/dashboard/settings' },
  { name: 'Notifications', href: '/dashboard/settings/notifications' },
  { name: 'Billing', href: '/dashboard/settings/billing' },
  { name: 'Integrations', href: '/dashboard/settings/integrations' },
  { name: 'Customize', href: '/dashboard/settings/customize', pro: true },
  { name: 'Domains', href: '/dashboard/settings/domains', pro: true },
  { name: 'Workflows', href: '/dashboard/settings/workflows', pro: true },
  { name: 'Developer', href: '/dashboard/settings/developer', pro: true },
];

export function SettingsNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const navRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const [optimisticPath, setOptimisticPath] = useState(pathname);
  const [, startTransition] = useTransition();
  const { data: subscription } = useQuery({
    queryKey: ['settings-nav-subscription', session?.user?.id],
    queryFn: async () => {
      const res = await fetch('/api/billing/subscription', { cache: 'no-store' });
      if (!res.ok) return { plan: 'free' as const };
      return res.json() as Promise<{ plan: string }>;
    },
    enabled: !!session?.user,
  });
  const showProBadges = (subscription?.plan ?? 'free') === 'free';

  // Sync optimistic path when real pathname catches up
  if (optimisticPath !== pathname && pathname !== optimisticPath) {
    // Only sync if pathname changed to something other than what we're navigating to
    // This handles browser back/forward
  }

  const activePath = optimisticPath;

  const isTabActive = (href: string) =>
    href === '/dashboard/settings'
      ? activePath === '/dashboard/settings'
      : activePath.startsWith(href);

  useLayoutEffect(() => {
    if (!navRef.current) return;

    const updateIndicator = () => {
      const nav = navRef.current;
      if (!nav) return;
      const activeLink = nav.querySelector<HTMLElement>('[data-active="true"]');
      if (!activeLink) { setIndicator(null); return; }
      const navRect = nav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      setIndicator({ left: linkRect.left - navRect.left, width: linkRect.width });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activePath]);

  // Keep optimistic path in sync with real pathname
  useLayoutEffect(() => {
    setOptimisticPath(pathname);
  }, [pathname]);

  const handleTabClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    if (href === activePath) return;
    setOptimisticPath(href);
    startTransition(() => {
      router.push(href);
    });
  };

  return (
    <div ref={navRef} className="relative flex flex-wrap gap-0 px-2">
      {tabs.map((tab) => {
        const isActive = isTabActive(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            onClick={(e) => handleTabClick(e, tab.href)}
            data-active={isActive}
            className={cn(
              'relative inline-flex items-center px-5 py-2.5 text-[13px] font-medium transition-colors',
              isActive ? 'text-violet-400' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.name}
            {tab.pro && showProBadges && (
              <span className="ml-1.5 rounded px-1 py-0.5 text-[9px] font-medium leading-none text-violet-400 border border-violet-500/30">
                Pro
              </span>
            )}
          </Link>
        );
      })}
      {/* Baseline */}
      <div className="absolute inset-x-2 bottom-0 h-px bg-gradient-to-r from-violet-500/5 via-violet-400/25 to-violet-500/5" />
      {/* Active indicator line */}
      {indicator && (
        <motion.div
          className="pointer-events-none absolute bottom-0 h-[2px] rounded-full bg-gradient-to-r from-violet-500/0 via-violet-400 to-violet-500/0"
          animate={{ left: indicator.left - 8, width: indicator.width + 16 }}
          initial={false}
          transition={{ type: 'spring', stiffness: 300, damping: 20, mass: 0.8, bounce: 0.2 }}
        />
      )}
      {/* Active indicator glow */}
      {indicator && (
        <motion.div
          className="pointer-events-none absolute -bottom-1 h-3 rounded-full bg-gradient-to-r from-violet-500/0 via-violet-500/15 to-violet-500/0 blur-sm"
          animate={{ left: indicator.left - 12, width: indicator.width + 24 }}
          initial={false}
          transition={{ type: 'spring', stiffness: 300, damping: 20, mass: 0.8, bounce: 0.2 }}
        />
      )}
    </div>
  );
}
