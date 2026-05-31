'use client';

import {
  BookOpen,
  Code2,
  Palette,
  Box,
  FileText,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LogoWithText } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';

interface SubNavItem {
  href: string;
  label: string;
  id?: string;
}

interface NavItem {
  href: string;
  icon: React.ReactNode;
  label: string;
  subItems?: SubNavItem[];
}

const navigation: NavItem[] = [
  {
    href: '/docs',
    icon: <BookOpen className="h-5 w-5" />,
    label: 'Overview',
  },
  {
    href: '/docs/brand',
    icon: <Palette className="h-5 w-5" />,
    label: 'Brand Guidelines',
    subItems: [
      { href: '/docs/brand/colors', label: 'Colors', id: 'colors' },
      { href: '/docs/brand/typography', label: 'Typography', id: 'typography' },
      { href: '/docs/brand/logo', label: 'Logo Usage', id: 'logo' },
      { href: '/docs/brand/voice', label: 'Brand Voice', id: 'voice' },
    ],
  },
  {
    href: '/docs/design-system',
    icon: <Box className="h-5 w-5" />,
    label: 'Design System',
    subItems: [
      { href: '/docs/design-system/components', label: 'Components', id: 'components' },
      { href: '/docs/design-system/patterns', label: 'Patterns', id: 'patterns' },
      { href: '/docs/design-system/spacing', label: 'Spacing', id: 'spacing' },
      { href: '/docs/design-system/shadows', label: 'Shadows', id: 'shadows' },
    ],
  },
  {
    href: '/docs/development',
    icon: <Code2 className="h-5 w-5" />,
    label: 'Development',
    subItems: [
      { href: '/docs/development/setup', label: 'Getting Started', id: 'setup' },
      { href: '/docs/development/architecture', label: 'Architecture', id: 'architecture' },
      { href: '/docs/development/api', label: 'API Reference', id: 'api' },
    ],
  },
  {
    href: '/docs/content',
    icon: <FileText className="h-5 w-5" />,
    label: 'Content Guidelines',
    subItems: [
      { href: '/docs/content/writing', label: 'Writing Style', id: 'writing' },
      { href: '/docs/content/messaging', label: 'Messaging', id: 'messaging' },
    ],
  },
];

interface DocsNavItemProps {
  item: NavItem;
  pathname: string;
  expandedSections: string[];
  toggleSection: (href: string) => void;
  setSidebarOpen: (value: boolean) => void;
}

function DocsNavItem({
  item,
  pathname,
  expandedSections,
  toggleSection,
  setSidebarOpen,
}: DocsNavItemProps) {
  const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
  const isExpanded = expandedSections.includes(item.href);
  const isActive = pathname.startsWith(item.href);

  return (
    <div className="relative">
      <div
        className={cn(
          'group flex items-center rounded-lg text-sm font-semibold transition-all',
          isActive
            ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white shadow-md'
            : 'text-foreground hover:text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-950/20',
        )}
      >
        <Link
          className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2"
          href={item.href}
          onClick={() => setSidebarOpen(false)}
        >
          <span className="flex items-center justify-center">{item.icon}</span>
          <span className="flex-1 truncate">{item.label}</span>
        </Link>
        {hasSubItems && (
          <button
            aria-label={isExpanded ? `Collapse ${item.label}` : `Expand ${item.label}`}
            className={cn(
              'mr-2 rounded-full p-1 transition-all',
              isActive
                ? 'hover:bg-pink-600 text-white'
                : 'text-muted-foreground hover:text-pink-600 hover:bg-pink-100 dark:hover:bg-pink-950/30',
              'opacity-0 group-hover:opacity-100',
            )}
            onClick={() => toggleSection(item.href)}
            type="button"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {hasSubItems && isExpanded && (
        <div className="mt-1 space-y-1 pl-6 border-l-2 border-pink-200 dark:border-pink-900 ml-4">
          {item.subItems!.map((subItem) => {
            const isSubActive = pathname === subItem.href;

            return (
              <Link
                key={subItem.href}
                className={cn(
                  'block rounded-lg py-2 px-3 text-sm transition-all',
                  isSubActive
                    ? 'text-pink-600 dark:text-pink-400 font-semibold bg-pink-50 dark:bg-pink-950/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent',
                )}
                href={subItem.href}
                onClick={() => setSidebarOpen(false)}
              >
                {subItem.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(() => {
    // Auto-expand the active section
    const activeNav = navigation.find((item) => pathname.startsWith(item.href));
    return activeNav && activeNav.subItems ? [activeNav.href] : [];
  });

  const toggleSection = useCallback((href: string) => {
    setExpandedSections((prev) =>
      prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href]
    );
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center px-4">
          <button
            className="mr-4 lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <LogoWithText />
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">Back to App</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-30 w-64 border-r bg-background transition-transform duration-300 lg:translate-x-0 top-14',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="h-full overflow-y-auto px-4 py-6">
            <nav className="space-y-2">
              {navigation.map((item) => (
                <DocsNavItem
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  expandedSections={expandedSections}
                  toggleSection={toggleSection}
                  setSidebarOpen={setSidebarOpen}
                />
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:pl-64">
          <div className="container max-w-5xl px-4 py-8 md:px-8 md:py-12">
            {children}
          </div>
        </main>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
