import 'server-only';

import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/session';
export { ADMIN_EMAILS, isAdminEmail } from '@/lib/admin-shared';
import { isAdminEmail } from '@/lib/admin-shared';

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/sign-in');
  }
  if (!isAdminEmail(user.email)) {
    redirect('/dashboard');
  }
  return user;
}
