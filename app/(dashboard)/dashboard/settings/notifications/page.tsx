import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { SettingsForm } from '@/components/dashboard/settings-form';

type UserDelegate = {
  findUnique: (args: unknown) => Promise<unknown>;
};

const user = (db as unknown as { user: UserDelegate }).user;

export default async function SettingsNotificationsPage() {
  const userSession = await requireCurrentUser();

  const u = (await user.findUnique({
    where: { id: userSession.id },
    select: {
      name: true,
      email: true,
      username: true,
      bookingPrefix: true,
      notifyBookings: true,
      notifyReminders: true,
      notifyCancellations: true,
      notifyIntegrationErrors: true,
    },
  })) as {
    name: string | null;
    email: string;
    username: string | null;
    bookingPrefix: string;
    notifyBookings: boolean;
    notifyReminders: boolean;
    notifyCancellations: boolean;
    notifyIntegrationErrors?: boolean;
  } | null;

  return (
    <div className="px-7 py-4">
      <SettingsForm
        section="notifications"
        initialName={u?.name || ''}
        initialEmail={u?.email || ''}
        initialUsername={u?.username || ''}
        initialBookingPrefix={u?.bookingPrefix || 'book'}
        initialNotifications={{
          emailBookings: u?.notifyBookings ?? true,
          emailReminders: u?.notifyReminders ?? true,
          emailCancellations: u?.notifyCancellations ?? true,
          emailIntegrationErrors: u?.notifyIntegrationErrors ?? true,
        }}
      />
    </div>
  );
}
