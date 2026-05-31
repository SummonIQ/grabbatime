import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { SettingsForm } from '@/components/dashboard/settings-form';

type UserDelegate = {
  findUnique: (args: unknown) => Promise<unknown>;
};

const user = (db as unknown as { user: UserDelegate }).user;

async function getUserSettings() {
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

  return {
    name: u?.name || '',
    email: u?.email || '',
    username: u?.username || '',
    bookingPrefix: u?.bookingPrefix || 'book',
    notifications: {
      emailBookings: u?.notifyBookings ?? true,
      emailReminders: u?.notifyReminders ?? true,
      emailCancellations: u?.notifyCancellations ?? true,
      emailIntegrationErrors: u?.notifyIntegrationErrors ?? true,
    },
  };
}

export default async function SettingsAccountPage() {
  const { name, email, username, bookingPrefix, notifications } = await getUserSettings();

  return (
    <div className="px-7 py-4">
      <SettingsForm
        section="account"
        initialName={name}
        initialEmail={email}
        initialUsername={username}
        initialBookingPrefix={bookingPrefix}
        initialNotifications={notifications}
      />
    </div>
  );
}
