'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { addDays, addWeeks, format, isBefore, isSameDay, startOfDay, startOfWeek } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { track } from '@/lib/analytics';
import type { ManageBookingData, ManageBookingLookupResult } from '@/lib/booking-manage';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface BookingManageClientProps {
  initialResult: ManageBookingLookupResult;
  initialToken: string | null;
}

export function BookingManageClient({
  initialResult,
  initialToken,
}: BookingManageClientProps) {
  const router = useRouter();
  const [result, setResult] = useState<ManageBookingLookupResult>(initialResult);
  const [activeToken, setActiveToken] = useState(initialToken);
  const [canceling, setCanceling] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [actionCompleted, setActionCompleted] = useState<'cancelled' | 'rescheduled' | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);

  const today = startOfDay(new Date());
  const data = result.status === 'ok' ? result.data : null;
  const duration = data?.booking.meetingType.duration ?? 0;

  useEffect(() => {
    if (!data?.booking.startTime) return;
    const start = new Date(data.booking.startTime);
    setSelectedDate(start);
    setSelectedTime(format(start, 'HH:mm'));
  }, [data?.booking.startTime]);

  const weekStart = addWeeks(startOfWeek(new Date(), { weekStartsOn: 0 }), weekOffset);
  const weekDays = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  const formatTimeLabel = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return format(date, 'h:mm a');
  };

  useEffect(() => {
    if (!data?.booking.meetingType.id) return;

    const fetchSlots = async () => {
      setLoadingSlots(true);
      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const res = await fetch(
          `/api/availability/slots?meetingTypeId=${encodeURIComponent(
            data.booking.meetingType.id
          )}&date=${encodeURIComponent(dateStr)}`
        );
        if (!res.ok) {
          setAvailableSlots([]);
          return;
        }
        const json = (await res.json().catch(() => ({}))) as { slots?: string[] };
        setAvailableSlots(Array.isArray(json.slots) ? json.slots : []);
      } catch (error) {
        console.error(error);
        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [data?.booking.meetingType.id, selectedDate]);

  const refresh = async (token = activeToken) => {
    if (!token) return;

    const res = await fetch(`/api/public/bookings/manage?token=${encodeURIComponent(token)}`);
    if (!res.ok) {
      setResult({ status: res.status === 410 ? 'expired' : 'not_found' });
      return;
    }

    const json = (await res.json()) as ManageBookingData;
    setResult({ status: 'ok', data: json });
  };

  const handleCancel = async () => {
    if (!activeToken) return;
    setCanceling(true);
    try {
      const res = await fetch('/api/public/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: activeToken }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Failed to cancel booking');

      track('booking_cancelled', {
        bookingId: data?.booking.id,
      });

      toast.success('Booking cancelled');
      setActionCompleted('cancelled');
      setResult((current) => {
        if (current.status !== 'ok') return current;
        return {
          status: 'ok',
          data: {
            ...current.data,
            booking: {
              ...current.data.booking,
              status: 'cancelled',
            },
            permissions: {
              canCancel: false,
              canReschedule: false,
            },
          },
        };
      });
    } catch (error) {
      track('booking_cancel_failed', {
        bookingId: data?.booking.id,
      });
      toast.error(error instanceof Error ? error.message : 'Failed to cancel booking');
    } finally {
      setCanceling(false);
    }
  };

  const handleReschedule = async () => {
    if (!activeToken || !data || !selectedTime) return;

    setRescheduling(true);
    try {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const start = new Date(selectedDate);
      start.setHours(hours, minutes, 0, 0);

      const end = new Date(start);
      end.setMinutes(end.getMinutes() + duration);

      const res = await fetch('/api/public/bookings/reschedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: activeToken,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          timezone: data.booking.timezone,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Failed to reschedule booking');

      track('booking_rescheduled', {
        bookingId: data.booking.id,
      });

      const nextToken = typeof json.token === 'string' ? json.token : activeToken;
      setActiveToken(nextToken);

      if (json.token) {
        const params = new URLSearchParams(window.location.search);
        params.set('token', json.token);
        router.replace(`/booking-manage?${params.toString()}`);
      }

      toast.success('Booking rescheduled');
      setActionCompleted('rescheduled');
      await refresh(nextToken);
    } catch (error) {
      track('booking_reschedule_failed', {
        bookingId: data?.booking.id,
      });
      toast.error(error instanceof Error ? error.message : 'Failed to reschedule booking');
    } finally {
      setRescheduling(false);
    }
  };

  if (!activeToken || result.status === 'not_found') {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Booking link is invalid or expired</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            Please check your email for the latest link.
          </CardContent>
        </Card>
      </div>
    );
  }

  if (result.status === 'expired') {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Booking link expired</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            This manage-booking link has expired. Please use the most recent email from your host.
          </CardContent>
        </Card>
      </div>
    );
  }

  const bookingData = result.data;
  const start = new Date(bookingData.booking.startTime);
  const end = new Date(bookingData.booking.endTime);

  if (actionCompleted === 'cancelled') {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Booking cancelled</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-muted-foreground text-sm">
              This booking is cancelled. If you need to book again, use your host’s scheduling link.
            </div>
            <Button className="w-full" onClick={() => router.push('/')}>
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (actionCompleted === 'rescheduled') {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Booking rescheduled</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-muted-foreground text-sm">
              Your booking has been updated. Check your email for the latest calendar invite.
            </div>
            <Button className="w-full" onClick={() => setActionCompleted(null)}>
              Back to manage booking
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Manage booking</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-1">
            <div className="text-sm font-medium">{bookingData.booking.meetingType.name}</div>
            <div className="text-muted-foreground text-sm">
              {bookingData.booking.hostName ? `With ${bookingData.booking.hostName}` : ''}
            </div>
            <div className="text-muted-foreground text-sm">
              {format(start, 'PPP p')} - {format(end, 'p')} ({bookingData.booking.timezone})
            </div>
            <div className="text-muted-foreground text-sm">Status: {bookingData.booking.status}</div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-medium">Reschedule</div>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="text-muted-foreground text-xs">
                  Select a new time. Availability updates automatically.
                </div>
                {loadingSlots ? (
                  <div className="text-muted-foreground flex items-center gap-2 text-xs">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Loading
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => {
                  const isSelected = isSameDay(day, selectedDate);
                  const isPast = isBefore(day, today);
                  const disabled = weekOffset === 0 && isPast;

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => {
                        if (disabled) return;
                        setSelectedDate(day);
                        setSelectedTime(null);
                      }}
                      disabled={disabled || !bookingData.permissions.canReschedule || rescheduling}
                      className={`rounded-xl border p-2 text-center transition-colors ${
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'hover:bg-muted/60 bg-background'
                      } ${disabled ? 'hover:bg-background cursor-not-allowed opacity-50' : ''}`}
                    >
                      <div
                        className={`text-xs ${
                          isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'
                        }`}
                      >
                        {format(day, 'EEE')}
                      </div>
                      <div className="text-base font-semibold">{format(day, 'd')}</div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => setWeekOffset((current) => Math.max(0, current - 1))}
                  disabled={weekOffset === 0 || !bookingData.permissions.canReschedule || rescheduling}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setWeekOffset((current) => current + 1)}
                  disabled={!bookingData.permissions.canReschedule || rescheduling}
                >
                  Next
                </Button>
              </div>

              {availableSlots.length === 0 && !loadingSlots ? (
                <div className="bg-background rounded-lg border p-4">
                  <div className="text-sm font-medium">No available times</div>
                  <div className="text-muted-foreground mt-1 text-sm">
                    Try another day or check back later.
                  </div>
                </div>
              ) : (
                <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1">
                  {availableSlots.map((time) => {
                    const isSelected = time === selectedTime;
                    return (
                      <Button
                        key={time}
                        variant={isSelected ? 'default' : 'outline'}
                        onClick={() => setSelectedTime(time)}
                        disabled={!bookingData.permissions.canReschedule || rescheduling}
                      >
                        {formatTimeLabel(time)}
                      </Button>
                    );
                  })}
                </div>
              )}

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    className="w-full"
                    disabled={!bookingData.permissions.canReschedule || rescheduling || !selectedTime}
                  >
                    {rescheduling ? 'Rescheduling...' : 'Reschedule booking'}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm reschedule</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will update your booking to the newly selected time.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={rescheduling}>Never mind</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleReschedule}
                      disabled={rescheduling || !selectedTime}
                    >
                      Confirm
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-medium">Cancel</div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={!bookingData.permissions.canCancel || canceling}
                >
                  {canceling ? 'Cancelling...' : 'Cancel booking'}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This can&apos;t be undone. You can always book a new time later.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={canceling}>Keep booking</AlertDialogCancel>
                  <AlertDialogAction onClick={handleCancel} disabled={canceling}>
                    Confirm cancellation
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
