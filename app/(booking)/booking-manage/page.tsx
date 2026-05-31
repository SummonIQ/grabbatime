import { BookingManageClient } from './booking-manage-client';
import { getManageBookingByToken } from '@/lib/booking-manage';

export default async function BookingManagePage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = searchParams ? await searchParams : {};
  const tokenValue = query.token;
  const token = Array.isArray(tokenValue) ? tokenValue[0] : tokenValue ?? null;
  const initialResult = token ? await getManageBookingByToken(token) : { status: 'not_found' as const };

  return <BookingManageClient initialResult={initialResult} initialToken={token} />;
}
