import { requireCurrentUser } from '@/lib/session';
import { getUserPlan } from '@/lib/stripe';
import { ProGate } from '@/components/dashboard/pro-gate';
import { WorkflowsContent } from '../../workflows/page';

export default async function SettingsWorkflowsPage() {
  const user = await requireCurrentUser();
  const { limits } = await getUserPlan(user.id);

  if (!limits.canUseWorkflows) {
    return (
      <ProGate feature="Workflows" description="Automate emails, SMS, and webhook notifications when bookings are created, cancelled, or rescheduled.">
        <WorkflowsContent />
      </ProGate>
    );
  }

  return <WorkflowsContent />;
}
