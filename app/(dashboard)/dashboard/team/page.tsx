import { redirect } from 'next/navigation';
import { isTeamsBetaEnabled } from '@/lib/beta';
import { requireCurrentUser } from '@/lib/session';
import TeamClient from './team-client';

export default async function TeamPage() {
  if (!isTeamsBetaEnabled()) {
    redirect('/dashboard');
  }

  const user = await requireCurrentUser();

  return <TeamClient userId={user.id} />;
}
