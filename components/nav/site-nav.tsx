'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useSession } from '@/lib/auth-client';
import { track } from '@/lib/analytics';
import { Button } from '@/components/ui/button';
import { LogoWithText } from '@/components/logo';
import { MaskedCtaFill } from '@/components/masked-cta-fill';

const links: Array<{ href: string; label: string }> = [
  { href: '/features', label: 'Features' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/changelog', label: 'Changelog' },
];

export function SiteNav() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [hasMounted, setHasMounted] = useState(false);
  const [hideHeaderCta, setHideHeaderCta] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const ctaVisibilityRef = useRef({ hero: false, footer: false });

  const edgeOpacity = 0.7;
  const edgeBlur = 16;
  const edgeBrightness = 200;
  const bottomEdgeThicknessPx = 1;

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    const heroEl = document.getElementById('hero-book-call-cta');
    const footerEl = document.getElementById('footer-book-call-cta');

    ctaVisibilityRef.current = { hero: false, footer: false };

    if (!heroEl && !footerEl) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const id = (entry.target as HTMLElement).id;
        if (id === 'hero-book-call-cta') {
          ctaVisibilityRef.current.hero = entry.isIntersecting;
        }
        if (id === 'footer-book-call-cta') {
          ctaVisibilityRef.current.footer = entry.isIntersecting;
        }

        setHideHeaderCta(ctaVisibilityRef.current.hero || ctaVisibilityRef.current.footer);
      },
      {
        threshold: 0.25,
      }
    );

    if (heroEl) observer.observe(heroEl);
    if (footerEl) observer.observe(footerEl);
    return () => observer.disconnect();
  }, [pathname]);

  const bottomEdgeStyle = useMemo(
    () =>
      ({
        height: '100%',
        transform: 'translateY(100%)',
        background: 'hsl(var(--foreground) / 0.04)',
        backdropFilter: 'blur(16px) brightness(180%) saturate(130%) contrast(110%)',
        WebkitBackdropFilter: 'blur(16px) brightness(180%) saturate(130%) contrast(110%)',
        pointerEvents: 'none',
        '--thickness': `${bottomEdgeThicknessPx}px`,
        maskImage:
          'linear-gradient(to bottom, black 0, black var(--thickness), transparent var(--thickness))',
        WebkitMaskImage:
          'linear-gradient(to bottom, black 0, black var(--thickness), transparent var(--thickness))',
      }) as CSSProperties,
    [bottomEdgeThicknessPx]
  );

  const authReady = hasMounted && !isPending;
  const showSignedOutCtas = authReady && !session;
  const showDashboardCta = authReady && Boolean(session);

  return (
    <header className="sticky top-0 z-50">
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            height: '200%',
            background:
              'linear-gradient(to bottom, hsl(var(--background) / 0.85) 0%, hsl(var(--background) / 0) 50%)',
            backdropFilter: 'blur(22px) saturate(160%) brightness(1.15)',
            WebkitBackdropFilter: 'blur(22px) saturate(160%) brightness(1.15)',
            maskImage:
              'linear-gradient(to bottom, black 0%, black 50%, transparent 50%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, black 0%, black 50%, transparent 50%, transparent 100%)',
          }}
        />

        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:justify-center">
          <div className="flex items-center gap-2 md:absolute md:left-4">
            <button
              type="button"
              className="text-foreground/70 hover:text-foreground -ml-2 p-2 md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
            <Link href="/" className="group flex items-center" aria-label="GrabbaTime home">
              <LogoWithText className="opacity-90 transition-opacity group-hover:opacity-100" />
            </Link>
          </div>

          <nav className="hidden items-center gap-3 md:flex">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    'relative overflow-hidden rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-[color,transform] duration-250 ease-out',
                    active
                      ? 'text-foreground'
                      : 'text-foreground/70 hover:text-foreground'
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-0 rounded-lg border border-transparent bg-foreground/0 opacity-0 shadow-[0_10px_24px_rgba(2,6,23,0)] transition-[opacity,background-color,border-color,box-shadow,transform] duration-250 ease-out',
                      active
                        ? 'border-t-foreground/10 border-b-background/40 bg-foreground/[0.055] opacity-100 shadow-[0_10px_24px_rgba(2,6,23,0.12)]'
                        : 'scale-[0.96]'
                    )}
                  />
                  <span className="relative z-10">{l.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 md:absolute md:right-4">
            {showSignedOutCtas ? (
              <div
                className={cn(
                  'hidden origin-center transform-gpu items-center gap-4 transition-[opacity,transform] duration-200 sm:flex',
                  hideHeaderCta ? 'pointer-events-none scale-95 opacity-0' : 'scale-100 opacity-100'
                )}
              >
                <Link
                  href="/sign-in"
                  className="text-sm font-medium text-foreground/70 transition-colors hover:text-foreground"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  aria-label="Get Started"
                  className="group/cta block rounded-full shadow-md shadow-violet-500/20 transition-all duration-200 [--cta-arrow-hover-offset:2.5px] hover:shadow-lg hover:shadow-violet-500/30"
                  onClick={() => {
                    track('marketing_get_started_clicked', {
                      location: 'header',
                      label: 'Get Started',
                    });
                  }}
                >
                  <MaskedCtaFill
                    label="Get Started"
                    width={126}
                    height={32}
                    radius={16}
                    fontSize={14}
                    textWidth={76}
                    arrowSize={13}
                    gap={7}
                    arrowStrokeWidth={1.7}
                    arrowOffsetX={1}
                  />
                  <span className="sr-only">Get Started</span>
                </Link>
              </div>
            ) : null}

            {showDashboardCta ? (
              <div className="flex items-center gap-2">
                <Link href="/dashboard" className="hidden sm:block">
                  <Button variant="secondary" className="rounded-full border-x-0 border-t border-t-white/10 border-b border-b-black/10 bg-gradient-to-b from-white/10 to-white/5 px-5 text-sm font-medium text-foreground/90 shadow-sm backdrop-blur-sm hover:from-white/15 hover:to-white/8">Dashboard</Button>
                </Link>
              </div>
            ) : null}
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="border-border bg-background/80 absolute top-full right-0 left-0 z-50 max-h-[calc(100vh-3.5rem)] overflow-y-auto border-t px-4 pb-4 backdrop-blur-xl backdrop-saturate-150 md:hidden">
            <div className="flex flex-col gap-1 pt-2">
              {links.map((l) => {
                const active = pathname === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'rounded-lg px-3 py-2.5 text-sm transition-[background-color,color] duration-200 ease-out',
                      active
                        ? 'bg-foreground/10 text-foreground shadow-[0_10px_24px_rgba(2,6,23,0.1)]'
                        : 'text-foreground/70 hover:bg-foreground/5 hover:text-foreground'
                    )}
                  >
                    {l.label}
                  </Link>
                );
              })}
              {showSignedOutCtas ? (
                <Link href="/sign-up" onClick={() => setMobileMenuOpen(false)} className="mt-2">
                  <Button className="w-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 font-medium shadow-md shadow-violet-500/20">
                    Get Started
                  </Button>
                </Link>
              ) : null}
            </div>
          </nav>
        )}

        <div
          className="pointer-events-none absolute -top-px right-0 left-0 z-20 h-0.5"
          style={{
            opacity: edgeOpacity,
            backdropFilter: `blur(${edgeBlur}px) saturate(250%) brightness(${edgeBrightness}%) contrast(120%)`,
            WebkitBackdropFilter: `blur(${edgeBlur}px) saturate(250%) brightness(${edgeBrightness}%) contrast(120%)`,
            maskImage:
              'linear-gradient(to top, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to top, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%)',
            filter: 'blur(0.25px)',
          }}
        />

        <div className="pointer-events-none absolute inset-0 z-20" style={bottomEdgeStyle} />
      </div>
    </header>
  );
}
