import { requireCurrentUser } from '@/lib/session';
import { getUserPlan } from '@/lib/stripe';
import { ProGate } from '@/components/dashboard/pro-gate';
import { DeveloperContent } from '../../developer/page';

export default async function SettingsDeveloperPage() {
  const user = await requireCurrentUser();
  const { limits } = await getUserPlan(user.id);

  if (!limits.canViewAnalytics) {
    return (
      <ProGate feature="Developer Tools" description="Webhooks, API keys, and integrations for real-time booking notifications and custom workflows.">
        <DeveloperContent />
      </ProGate>
    );
  }

  return <DeveloperContent />;
}
