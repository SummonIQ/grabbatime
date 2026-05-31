'use client';

import { useEffect, useMemo, useState } from 'react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';

type NotificationItem = {
  id: string;
  type: string;
  severity: string;
  title: string;
  message: string;
  actionUrl: string | null;
  readAt: string | null;
  createdAt: string;
};

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);

  const hasUnread = unreadCount > 0;

  const visibleItems = useMemo(() => items.slice(0, 8), [items]);

  const refreshUnreadCount = async () => {
    try {
      const res = await fetch('/api/notifications/unread-count', { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json().catch(() => null)) as { unreadCount?: number } | null;
      if (typeof json?.unreadCount === 'number') setUnreadCount(json.unreadCount);
    } catch {
      // Ignore background polling failures in the notification indicator.
    }
  };

  const refreshItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/notifications?limit=10', { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json().catch(() => null)) as {
        items?: NotificationItem[];
        unreadCount?: number;
      } | null;

      if (json?.items) setItems(json.items);
      if (typeof json?.unreadCount === 'number') setUnreadCount(json.unreadCount);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshUnreadCount();
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshUnreadCount();
      }
    }, 60_000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (open) void refreshItems();
  }, [open]);

  const markAllRead = async () => {
    await fetch('/api/notifications/mark-all-read', { method: 'POST' });
    setUnreadCount(0);
    void refreshItems();
  };

  const markRead = async (id: string) => {
    await fetch(`/api/notifications/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: true }),
    });
    setItems((current) => current.map((item) => (item.id === id ? { ...item, readAt: item.readAt ?? new Date().toISOString() } : item)));
    setUnreadCount((current) => Math.max(0, current - 1));
    if (open) void refreshItems();
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          <Bell className="h-4 w-4" />
          {hasUnread ? (
            <span className="bg-destructive absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full" />
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground text-xs"
            onClick={() => void markAllRead()}
            disabled={!hasUnread}
          >
            Mark all read
          </button>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {loading ? (
          <DropdownMenuItem disabled>Loading…</DropdownMenuItem>
        ) : visibleItems.length === 0 ? (
          <DropdownMenuItem disabled>No notifications</DropdownMenuItem>
        ) : (
          visibleItems.map((n) => (
            <DropdownMenuItem
              key={n.id}
              className="flex flex-col items-start gap-1"
              onSelect={(e) => {
                e.preventDefault();
                void markRead(n.id);
                if (n.actionUrl) window.location.href = n.actionUrl;
              }}
            >
              <div className="flex w-full items-center justify-between gap-3">
                <div className="truncate text-sm font-medium">{n.title}</div>
                {n.readAt ? null : <span className="bg-destructive h-1.5 w-1.5 rounded-full" />}
              </div>
              <div className="text-muted-foreground line-clamp-2 text-xs">{n.message}</div>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
