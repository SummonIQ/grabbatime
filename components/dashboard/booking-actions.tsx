'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Video, Mail, X, RefreshCw, UserX } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

interface BookingActionsProps {
  bookingId: string;
  guestName: string;
  duration: number;
  startTime: string;
}

export function BookingActions({ bookingId, guestName, duration, startTime }: BookingActionsProps) {
  const router = useRouter();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [markingNoShow, setMarkingNoShow] = useState(false);
  const [newDateTime, setNewDateTime] = useState({
    date: format(new Date(startTime), 'yyyy-MM-dd'),
    time: format(new Date(startTime), 'HH:mm'),
  });

  const handleCancel = async () => {
    setCanceling(true);
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to cancel booking');
      }
      toast.success('Booking canceled successfully');
      setCancelOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to cancel booking');
    } finally {
      setCanceling(false);
    }
  };

  const handleMarkNoShow = async () => {
    setMarkingNoShow(true);
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'no_show' }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to mark as no-show');
      }
      toast.success('Marked as no-show');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to mark as no-show');
    } finally {
      setMarkingNoShow(false);
    }
  };

  const handleReschedule = async () => {
    if (!newDateTime.date || !newDateTime.time) return;
    setRescheduling(true);
    try {
      const [hours, minutes] = newDateTime.time.split(':').map(Number);
      const newStartTime = new Date(newDateTime.date);
      newStartTime.setHours(hours, minutes, 0, 0);

      const newEndTime = new Date(newStartTime);
      newEndTime.setMinutes(newEndTime.getMinutes() + duration);

      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startTime: newStartTime.toISOString(),
          endTime: newEndTime.toISOString(),
          status: 'rescheduled',
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to reschedule booking');
      }

      toast.success('Booking rescheduled successfully');
      setRescheduleOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to reschedule booking');
    } finally {
      setRescheduling(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2 border-t pt-4">
        <Button variant="outline" size="sm" onClick={() => setRescheduleOpen(true)}>
          <RefreshCw className="h-4 w-4" />
          Reschedule
        </Button>
        <Button variant="outline" size="sm" disabled title="Coming soon">
          <Video className="h-4 w-4" />
          Add Video Link
        </Button>
        <Button variant="outline" size="sm" disabled title="Coming soon">
          <Mail className="h-4 w-4" />
          Send Email
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleMarkNoShow}
          disabled={markingNoShow}
        >
          <UserX className="h-4 w-4" />
          {markingNoShow ? 'Marking…' : 'Mark No-Show'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="text-destructive hover:text-destructive"
          onClick={() => setCancelOpen(true)}
        >
          <X className="h-4 w-4" />
          Cancel
        </Button>
      </div>

      {/* Cancel Dialog */}
      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone and the
              guest will be notified.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={canceling}>Keep Booking</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancel}
              disabled={canceling}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {canceling ? 'Canceling...' : 'Cancel Booking'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reschedule Dialog */}
      <AlertDialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reschedule Booking</AlertDialogTitle>
            <AlertDialogDescription>
              Select a new date and time for this meeting with {guestName}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reschedule-date">New Date</Label>
              <Input
                id="reschedule-date"
                type="date"
                value={newDateTime.date}
                onChange={(e) => setNewDateTime({ ...newDateTime, date: e.target.value })}
                min={format(new Date(), 'yyyy-MM-dd')}
                disabled={rescheduling}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reschedule-time">New Time</Label>
              <Input
                id="reschedule-time"
                type="time"
                value={newDateTime.time}
                onChange={(e) => setNewDateTime({ ...newDateTime, time: e.target.value })}
                disabled={rescheduling}
              />
            </div>
            <p className="text-muted-foreground text-sm">Duration: {duration} minutes</p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={rescheduling}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReschedule}
              disabled={rescheduling || !newDateTime.date || !newDateTime.time}
            >
              {rescheduling ? 'Rescheduling...' : 'Reschedule'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
