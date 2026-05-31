'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X, Download, MoreHorizontal, XCircle, UserX } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

interface BookingsFiltersProps {
  meetingTypes: { id: string; name: string }[];
  initialQuery: string;
  initialStatus: string;
  initialRange: string;
  initialMeetingTypeId: string;
  totalCount: number;
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'rescheduled', label: 'Rescheduled' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'no_show', label: 'No-Show' },
];

const RANGE_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'thisWeek', label: 'This week' },
  { value: 'thisMonth', label: 'This month' },
  { value: 'last30', label: 'Last 30 days' },
];

export function BookingsFilters({
  meetingTypes,
  initialQuery,
  initialStatus,
  initialRange,
  initialMeetingTypeId,
  totalCount,
}: BookingsFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(initialQuery);
  const [pendingBulkAction, setPendingBulkAction] = useState<null | 'cancel' | 'mark_no_show'>(null);
  const [bulkLoading, setBulkLoading] = useState(false);

  // Sync query state when URL changes externally
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === '' || value === 'all') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      // Reset to page 1 whenever filters change
      if (!('page' in updates)) {
        next.delete('page');
      }
      startTransition(() => {
        router.replace(`?${next.toString()}`, { scroll: false });
      });
    },
    [router, searchParams]
  );

  // Debounce search input → URL
  useEffect(() => {
    if (query === initialQuery) return;
    const t = setTimeout(() => {
      updateParams({ q: query || null });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasActiveFilters =
    (initialQuery && initialQuery.length > 0) ||
    initialStatus !== 'all' ||
    initialRange !== 'all' ||
    initialMeetingTypeId !== 'all';

  const clearAll = () => {
    setQuery('');
    startTransition(() => {
      router.replace('?', { scroll: false });
    });
  };

  const runBulkAction = async (action: 'cancel' | 'mark_no_show') => {
    setBulkLoading(true);
    try {
      const res = await fetch('/api/dashboard/bookings/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          filter: {
            q: initialQuery,
            status: initialStatus,
            range: initialRange,
            type: initialMeetingTypeId,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Bulk action failed');
      toast.success(
        `${data.updated} booking${data.updated === 1 ? '' : 's'} ${action === 'cancel' ? 'cancelled' : 'marked no-show'}`
      );
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bulk action failed');
    } finally {
      setBulkLoading(false);
      setPendingBulkAction(null);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-4 shadow-md dark:bg-white/[0.015]">
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            'radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, rgba(139, 92, 246, 0.18) 0%, transparent 76%)',
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] from-violet-500/14 via-violet-400/6 to-transparent" />
      <div className="relative grid gap-3 md:grid-cols-[1fr_auto_auto_auto_auto]">
        {/* Search */}
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guest name or email..."
            className="pl-9"
          />
        </div>

        {/* Status */}
        <Select
          value={initialStatus}
          onValueChange={(value) => updateParams({ status: value })}
        >
          <SelectTrigger className="w-full md:w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Date range */}
        <Select
          value={initialRange}
          onValueChange={(value) => updateParams({ range: value })}
        >
          <SelectTrigger className="w-full md:w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {RANGE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Meeting type */}
        <Select
          value={initialMeetingTypeId}
          onValueChange={(value) => updateParams({ type: value })}
        >
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All meeting types</SelectItem>
            {meetingTypes.map((mt) => (
              <SelectItem key={mt.id} value={mt.id}>
                {mt.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Clear */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="h-9 text-muted-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>

      <div className="relative mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span className="tabular-nums">
          {isPending ? 'Filtering…' : `${totalCount.toLocaleString()} booking${totalCount === 1 ? '' : 's'}`}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => {
              const url = `/api/dashboard/bookings/export?${searchParams.toString()}`;
              window.location.href = url;
            }}
            disabled={totalCount === 0}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                disabled={totalCount === 0 || bulkLoading}
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
                Bulk actions
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel className="text-xs">
                Apply to {totalCount.toLocaleString()} matching
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setPendingBulkAction('cancel')}>
                <XCircle className="h-4 w-4 text-destructive" />
                Cancel all
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setPendingBulkAction('mark_no_show')}>
                <UserX className="h-4 w-4" />
                Mark all no-show
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AlertDialog
        open={pendingBulkAction !== null}
        onOpenChange={(open) => !open && setPendingBulkAction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingBulkAction === 'cancel'
                ? 'Cancel matching bookings?'
                : 'Mark matching bookings as no-show?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will apply to every booking matching your current filters. Already-cancelled
              and already-no-show bookings are skipped. This action cannot be undone in bulk.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkLoading}>Keep them</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => pendingBulkAction && runBulkAction(pendingBulkAction)}
              disabled={bulkLoading}
              className={
                pendingBulkAction === 'cancel'
                  ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                  : ''
              }
            >
              {bulkLoading
                ? 'Working…'
                : pendingBulkAction === 'cancel'
                  ? 'Cancel them'
                  : 'Mark no-show'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
