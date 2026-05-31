import { requireCurrentUser } from '@/lib/session';
import { getUserPlan } from '@/lib/stripe';
import { ProGate } from '@/components/dashboard/pro-gate';
import { DomainsContent } from '../../domains/page';

export default async function SettingsDomainsPage() {
  const user = await requireCurrentUser();
  const { limits } = await getUserPlan(user.id);

  if (!limits.canUseCustomDomain) {
    return (
      <ProGate feature="Custom Domains" description="Use your own branded domain for booking pages so guests see your URL, not ours.">
        <DomainsContent />
      </ProGate>
    );
  }

  return <DomainsContent />;
}
