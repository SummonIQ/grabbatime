import { Calendar, Clock, User, Mail, Calendar as CalendarIcon } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays } from 'date-fns';
import { Prisma } from '@/generated/prisma/client';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { BookingActions } from '@/components/dashboard/booking-actions';
import { BookingsFilters } from './bookings-filters';
import { BookingsPagination } from './bookings-pagination';

const PAGE_SIZE = 20;

type BookingStatus = 'all' | 'confirmed' | 'cancelled' | 'rescheduled' | 'no_show';
type DateRange = 'all' | 'upcoming' | 'past' | 'thisWeek' | 'thisMonth' | 'last30';

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    confirmed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400',
    rescheduled: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    no_show: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
  };
  const labels: Record<string, string> = {
    confirmed: 'Confirmed',
    cancelled: 'Cancelled',
    rescheduled: 'Rescheduled',
    no_show: 'No-Show',
  };

  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium leading-none ${styles[status] || ''}`}
    >
      {labels[status] || status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function parseQueryValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function buildDateFilter(range: DateRange): Prisma.DateTimeFilter | undefined {
  const now = new Date();
  switch (range) {
    case 'upcoming':
      return { gte: now };
    case 'past':
      return { lt: now };
    case 'thisWeek':
      return {
        gte: startOfWeek(now, { weekStartsOn: 1 }),
        lte: endOfWeek(now, { weekStartsOn: 1 }),
      };
    case 'thisMonth':
      return { gte: startOfMonth(now), lte: endOfMonth(now) };
    case 'last30':
      return { gte: subDays(now, 30) };
    case 'all':
    default:
      return undefined;
  }
}

export default async function BookingsPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireCurrentUser();
  const params = searchParams ? await searchParams : {};

  const q = (parseQueryValue(params.q) || '').trim();
  const statusParam = (parseQueryValue(params.status) || 'all') as BookingStatus;
  const rangeParam = (parseQueryValue(params.range) || 'all') as DateRange;
  const meetingTypeId = parseQueryValue(params.type) || 'all';
  const pageRaw = Number.parseInt(parseQueryValue(params.page) || '1', 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  // Base where clause — bookings owned by current user
  const where: Prisma.BookingWhereInput = {
    meetingType: { userId: user.id },
  };

  if (statusParam !== 'all') {
    where.status = statusParam;
  }

  if (meetingTypeId !== 'all') {
    where.meetingTypeId = meetingTypeId;
  }

  const dateFilter = buildDateFilter(rangeParam);
  if (dateFilter) {
    where.startTime = dateFilter;
  }

  if (q) {
    where.OR = [
      { guestName: { contains: q, mode: 'insensitive' } },
      { guestEmail: { contains: q, mode: 'insensitive' } },
    ];
  }

  // Run queries in parallel: count (for pagination), current page of bookings, meeting types list
  const [totalCount, bookings, meetingTypes] = await Promise.all([
    db.booking.count({ where }),
    db.booking.findMany({
      where,
      include: {
        meetingType: {
          select: { name: true, duration: true, color: true },
        },
      },
      orderBy: { startTime: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.meetingType.findMany({
      where: { userId: user.id },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="space-y-5 px-4 pt-5 sm:px-7 pb-8">
      {/* Header */}
      <div>
        <h1 className="text-base font-medium">Bookings</h1>
        <p className="text-muted-foreground text-sm">View and manage all your scheduled meetings</p>
      </div>

      <BookingsFilters
        meetingTypes={meetingTypes}
        initialQuery={q}
        initialStatus={statusParam}
        initialRange={rangeParam}
        initialMeetingTypeId={meetingTypeId}
        totalCount={totalCount}
      />

      {/* Bookings List */}
      {totalCount === 0 ? (
        /* Empty state — bordered panel with gradient blurs */
        <div className="relative overflow-hidden rounded-xl border border-border/55 bg-white/45 p-8 shadow-lg dark:bg-white/[0.02]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/8 to-sky-500/10 blur-2xl" />
          <div className="pointer-events-none absolute -top-12 right-0 h-32 w-32 rounded-full bg-violet-500/12 blur-3xl" />
          <div className="relative flex flex-col items-center justify-center py-6">
            <CalendarIcon className="text-muted-foreground mb-3 h-10 w-10" />
            <h3 className="mb-1 text-base font-semibold">
              {q || statusParam !== 'all' || rangeParam !== 'all' || meetingTypeId !== 'all'
                ? 'No bookings match your filters'
                : 'No bookings yet'}
            </h3>
            <p className="text-muted-foreground max-w-sm text-center text-sm">
              {q || statusParam !== 'all' || rangeParam !== 'all' || meetingTypeId !== 'all'
                ? 'Try clearing filters or adjusting your search'
                : 'Your scheduled meetings will appear here'}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* List of bookings — stat-tile cards with per-booking accent glow */}
          <div className="space-y-3">
            {bookings.map((booking) => {
              const accent = booking.meetingType.color || '#8b5cf6';
              return (
                <div
                  key={booking.id}
                  className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-5 shadow-md dark:bg-white/[0.015]"
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-80"
                    style={{
                      background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${accent}26 0%, transparent 76%)`,
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] from-violet-500/10 via-violet-400/4 to-transparent" />
                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="h-10 w-1 rounded-full"
                          style={{ backgroundColor: accent }}
                        />
                        <div>
                          <h3 className="text-base font-semibold">{booking.meetingType.name}</h3>
                          <p className="text-muted-foreground text-sm">
                            {format(booking.startTime, 'EEEE, MMMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(booking.status)}
                    </div>
                    <div className="mt-4 space-y-4">
                      {/* Time and Duration */}
                      <div className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-6">
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="text-muted-foreground h-4 w-4" />
                          <span>
                            {format(booking.startTime, 'h:mm a')} - {format(booking.endTime, 'h:mm a')}
                          </span>
                          <span className="text-muted-foreground">
                            ({booking.meetingType.duration} min)
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="text-muted-foreground h-4 w-4" />
                          <span>{booking.timezone}</span>
                        </div>
                      </div>

                      {/* Guest Information */}
                      <div className="space-y-2 border-t border-border/40 pt-4">
                        <h4 className="text-sm font-medium">Guest Information</h4>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <User className="text-muted-foreground h-4 w-4" />
                            <span>{booking.guestName}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="text-muted-foreground h-4 w-4" />
                            <a
                              href={`mailto:${booking.guestEmail}`}
                              className="text-primary hover:underline"
                            >
                              {booking.guestEmail}
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Guest Notes */}
                      {booking.guestNotes && (
                        <div className="border-t border-border/40 pt-4">
                          <h4 className="mb-2 text-sm font-medium">Notes</h4>
                          <p className="text-muted-foreground text-sm">{booking.guestNotes}</p>
                        </div>
                      )}

                      {/* Actions */}
                      {booking.status === 'confirmed' && (
                        <BookingActions
                          bookingId={booking.id}
                          guestName={booking.guestName}
                          duration={booking.meetingType.duration}
                          startTime={booking.startTime.toISOString()}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <BookingsPagination
            currentPage={page}
            totalPages={totalPages}
            pageSize={PAGE_SIZE}
            totalCount={totalCount}
          />
        </>
      )}
    </div>
  );
}
