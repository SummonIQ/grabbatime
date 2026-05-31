'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { signOut, useSession } from '@/lib/auth-client';
import {
  BarChart3,
  Clock,
  Home,
  Settings,
  Users,
  LogOut,
  CalendarDays,
  Calendar,
  CalendarRange,
  ExternalLink,
  Copy,
  Loader2,
  User,
  Shield,
  ChevronsUpDown,
} from 'lucide-react';
import { LogoWithText } from '@/components/logo';
import { isTeamsBetaEnabled } from '@/lib/beta';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/theme-toggle';
import { NotificationsMenu } from '@/components/dashboard/notifications-menu';
import { buildBookingPath, buildBookingUrl } from '@/lib/booking-links';
import { isAdminEmail } from '@/lib/admin-shared';

const navigationSections = [
  {
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: Home },
      { name: 'Bookings', href: '/dashboard/bookings', icon: CalendarDays },
      { name: 'Calendar', href: '/dashboard/calendar', icon: CalendarRange },
      { name: 'Meeting Types', href: '/dashboard/meeting-types', icon: Calendar },
      { name: 'Availability', href: '/dashboard/availability', icon: Clock },
      { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3, pro: true },
      { name: 'Team', href: '/dashboard/team', icon: Users, beta: true as const },
    ],
  },
];

interface MeetingType {
  id: string;
  name: string;
  slug: string;
  duration: number;
  color: string | null;
}

export function Sidebar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [hasMounted, setHasMounted] = useState(false);
  const betaTeams = isTeamsBetaEnabled();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const { data: meetingTypes = [], isLoading: loadingTypes } = useQuery({
    queryKey: ['sidebar-meeting-types', session?.user?.id],
    queryFn: async () => {
      const res = await fetch('/api/meeting-types', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Failed to fetch meeting types');
      }

      const data = (await res.json()) as MeetingType[];
      return data.slice(0, 2);
    },
    enabled: !!session?.user,
  });

  const { data: userProfile } = useQuery({
    queryKey: ['sidebar-profile', session?.user?.id],
    queryFn: async () => {
      const res = await fetch('/api/user/profile', { cache: 'no-store' });
      if (!res.ok) return null;
      return res.json() as Promise<{ username: string | null }>;
    },
    enabled: !!session?.user,
  });
  const { data: subscription } = useQuery({
    queryKey: ['sidebar-subscription', session?.user?.id],
    queryFn: async () => {
      const res = await fetch('/api/billing/subscription', { cache: 'no-store' });
      if (!res.ok) return { plan: 'free' as const };
      return res.json() as Promise<{ plan: string }>;
    },
    enabled: !!session?.user,
  });
  const hasUsername = !!userProfile?.username;
  const authReady = !isPending;
  const showMeetingTypesLoading = !authReady || (Boolean(session?.user) && loadingTypes);
  const showProBadges = (subscription?.plan ?? 'free') === 'free';

  const filteredSections = navigationSections.map((section) => ({
    ...section,
    items: section.items.filter(item =>
      'beta' in item ? betaTeams : true
    ),
  }));

  const copyBookingLink = (slug: string) => {
    const link = buildBookingUrl(window.location.origin, slug, userProfile?.username);
    navigator.clipboard.writeText(link);
    toast.success('Link copied!');
  };

  const handleSignOut = async () => {
    await signOut();
    window.location.href = '/';
  };

  const displayName = hasMounted ? session?.user?.name || 'User' : 'User';
  const displayEmail = hasMounted ? session?.user?.email || '' : '';
  const displayImage = hasMounted ? session?.user?.image || '' : '';
  const userInitials =
    displayName
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase() || 'U';

  return (
    <div className="flex h-full w-64 flex-col bg-gray-50 dark:bg-background">
      {/* Logo */}
      <div className="flex h-14 items-center px-4">
        <Link href="/dashboard">
          <LogoWithText className="h-6 w-auto" />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {filteredSections.map((section, sectionIdx) => (
          <div key={sectionIdx}>
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive =
                  item.href === '/dashboard'
                    ? pathname === '/dashboard'
                    : pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-1.5 rounded-lg border border-transparent px-[11px] py-2 text-[13px] font-medium transition-colors',
                      isActive
                        ? 'bg-violet-500/10 text-foreground shadow-none dark:bg-violet-500/15'
                        : 'text-muted-foreground hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400'
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="translate-y-px">{item.name}</span>
                    {'pro' in item && (item as { pro?: boolean }).pro && showProBadges && (
                      <Badge variant="outline" className="ml-auto px-1.5 py-0 text-[10px] font-medium text-violet-400 border-violet-500/30">
                        Pro
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-1.5 pt-2.5 pb-1">
        <div className="rounded-xl bg-gray-100 px-2.5 pt-3.5 pb-1 dark:bg-[#050a14]">
          {/* Booking Links */}
          <div>
            <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">
              My Booking Pages
            </p>
            {showMeetingTypesLoading ? (
              <div className="flex justify-center py-2">
                <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
              </div>
            ) : meetingTypes.length === 0 ? (
              <p className="text-muted-foreground text-xs">No meeting types yet</p>
            ) : (
              <div className="space-y-1">
                {meetingTypes.map((type) => (
                  <div key={type.id} className="flex items-center justify-between rounded-md py-1.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <div
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: type.color || '#8b5cf6' }}
                      />
                      <span className="truncate text-xs">{type.name}</span>
                    </div>
                    {hasUsername && (
                      <div className="flex shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => copyBookingLink(type.slug)}
                          title="Copy link"
                        >
                          <Copy className="h-3! w-3!" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" asChild title="Preview">
                          <Link
                            href={buildBookingPath(type.slug, userProfile?.username)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-3! w-3!" />
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="-mx-4 mt-3 mb-1 border-t border-gray-200 dark:border-white/6" />

          {/* Sign out button */}
          <div className="space-y-1.5 rounded-2xl -mx-2 px-0 pt-0.5 pb-0">
            <div className="flex items-center justify-between">
              <NotificationsMenu />
              <ThemeToggle />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-auto w-full justify-between rounded-xl px-2 py-2 hover:bg-white/60 dark:hover:bg-white/5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarImage src={displayImage} alt={displayName} />
                      <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 text-left">
                      <p className="truncate text-sm font-medium text-foreground">
                        {displayName}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {displayEmail}
                      </p>
                    </div>
                  </div>
                  <ChevronsUpDown className="text-muted-foreground h-4 w-4 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm leading-none font-medium">{displayName}</p>
                    <p className="text-muted-foreground text-xs leading-none">
                      {displayEmail}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile" className="cursor-pointer">
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings" className="cursor-pointer">
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                {isAdminEmail(session?.user?.email) && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="cursor-pointer">
                      <Shield className="h-4 w-4" />
                      <span>Admin</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    void handleSignOut();
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}
