import type { Metadata } from 'next';
import Link from 'next/link';

import { Logo } from '@/components/logo';
import { SiteNav } from '@/components/nav/site-nav';

export const metadata: Metadata = {
  title: 'GrabbaTime',
};

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteNav />

      <main>{children}</main>

      <footer className="relative overflow-hidden border-t bg-accent/20">
        {/* Large faint angled hand background */}
        <div className="pointer-events-none absolute -right-16 -bottom-12 opacity-[0.04]">
          <div className="rotate-[-15deg]">
            <Logo className="h-[340px] w-[340px]" />
          </div>
        </div>

        <div className="relative container mx-auto max-w-6xl px-6 py-16">
          <div className="mb-12 grid gap-8 md:grid-cols-4">
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <Logo className="h-8 w-8" />
                <span className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 bg-clip-text text-lg font-bold text-transparent">
                  GrabbaTime
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                Modern scheduling for modern professionals.
              </p>
            </div>
            <div>
              <h3 className="mb-4 font-semibold">Product</h3>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>
                  <Link href="/#features" className="hover:text-foreground transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-foreground transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/changelog" className="hover:text-foreground transition-colors">
                    Changelog
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 font-semibold">Company</h3>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>
                  <Link href="/about" className="hover:text-foreground transition-colors">
                    About
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 font-semibold">Support</h3>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>
                  <Link href="/help" className="hover:text-foreground transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/status" className="hover:text-foreground transition-colors">
                    Status
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="text-muted-foreground border-t border-border/50 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} GrabbaTime. All rights reserved.</p>
            <div className="mt-4 flex justify-center gap-6">
              <Link href="/privacy" className="hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
