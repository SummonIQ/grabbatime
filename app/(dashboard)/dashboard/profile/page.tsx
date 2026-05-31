import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { ProfileForm } from '@/components/dashboard/profile-form';

async function getUser() {
  const currentUser = await requireCurrentUser();

  return db.user.findUnique({
    where: { id: currentUser.id },
    select: { id: true, name: true, email: true, image: true, createdAt: true },
  });
}

export default async function ProfilePage() {
  const user = await getUser();

  if (!user) {
    notFound();
  }

  const userInitials =
    user.name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase() || 'U';

  return (
    <div className="w-full space-y-4 px-4 pt-6 sm:px-7">
      {/* Header */}
      <div>
        <h1 className="text-base font-medium">Profile</h1>
        <p className="text-muted-foreground text-sm">Manage your personal information</p>
      </div>

      {/* Profile Card — bordered panel style (setup-checklist pattern) */}
      <div className="relative overflow-hidden rounded-xl border border-border/55 bg-white/45 p-5 shadow-lg dark:bg-white/[0.02]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/8 to-sky-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -top-12 right-0 h-32 w-32 rounded-full bg-violet-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-8 h-28 w-28 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={user.image || ''} alt={user.name || ''} />
            <AvatarFallback className="text-2xl">{userInitials}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-lg font-semibold">{user.name || 'User'}</h2>
            <p className="text-muted-foreground text-sm">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Edit Profile Form (Client Component) */}
      <ProfileForm initialName={user.name || ''} email={user.email} />

      {/* Account Info — stat-tile style */}
      <div className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-5 shadow-md dark:bg-white/[0.015]">
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              'radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, rgba(139, 92, 246, 0.18) 0%, transparent 76%)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] from-violet-500/14 via-violet-400/6 to-transparent" />
        <div className="relative">
          <h3 className="text-sm font-semibold">Account Information</h3>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Account ID</span>
              <span className="font-mono tabular-nums">{user.id.slice(0, 8)}...</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Member since</span>
              <span>{format(new Date(user.createdAt), 'MMMM d, yyyy')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
