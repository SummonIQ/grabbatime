'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Archive, Copy, Edit, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { track } from '@/lib/analytics';
import { buildBookingUrl } from '@/lib/booking-links';

interface MeetingTypeQuickActionsProps {
  slug: string;
  bookingUrl: string;
  username?: string | null;
}

interface MeetingTypeMoreMenuProps {
  id: string;
}

export function MeetingTypeQuickActions({
  slug,
  bookingUrl,
  username,
}: MeetingTypeQuickActionsProps) {
  if (!username) {
    return (
      <span className="text-muted-foreground text-xs">
        Reserve a username to get your booking link
      </span>
    );
  }
  const copyBookingLink = () => {
    const absoluteLink = buildBookingUrl(window.location.origin, slug, username);
    track('meeting_type_link_copied', { slug });
    navigator.clipboard.writeText(absoluteLink);
    toast.success('Booking link copied to clipboard');
  };

  return (
    <div className="inline-flex w-fit max-w-full">
      <div className="bg-muted/40 inline-flex max-w-full items-center gap-2 rounded-md border px-2 py-1 text-xs">
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-violet-600 hover:text-violet-700 hover:underline dark:text-violet-400 dark:hover:text-violet-300"
          title={bookingUrl}
        >
          {bookingUrl}
        </a>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0"
          onClick={copyBookingLink}
          title="Copy link"
        >
          <Copy className="h-3 w-3" />
          <span className="sr-only">Copy link</span>
        </Button>
      </div>
    </div>
  );
}

export function MeetingTypeMoreMenu({ id }: MeetingTypeMoreMenuProps) {
  const router = useRouter();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiving, setArchiving] = useState(false);

  const handleArchive = async () => {
    setArchiving(true);
    try {
      track('meeting_type_archive_started', { meetingTypeId: id });
      const response = await fetch(`/api/meeting-types/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        track('meeting_type_archive_failed', { meetingTypeId: id, status: response.status });
        throw new Error('Failed to archive');
      }

      track('meeting_type_archived', { meetingTypeId: id });
      toast.success('Meeting type archived');
      router.refresh();
    } catch {
      track('meeting_type_archive_failed', { meetingTypeId: id, status: 'exception' });
      toast.error('Failed to archive meeting type');
    } finally {
      setArchiving(false);
      setArchiveOpen(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8" title="More">
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">More</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/meeting-types/${id}/edit`}>
              <Edit className="h-4 w-4" />
              Edit
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => setArchiveOpen(true)}
          >
            <Archive className="h-4 w-4" />
            Archive
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={archiveOpen} onOpenChange={setArchiveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive Meeting Type?</AlertDialogTitle>
            <AlertDialogDescription>
              This will hide the meeting type from your booking page and stop new bookings.
              Existing bookings and analytics are preserved — you can restore it later from the
              archived meeting types list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={archiving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleArchive}
              disabled={archiving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {archiving ? 'Archiving...' : 'Archive'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
