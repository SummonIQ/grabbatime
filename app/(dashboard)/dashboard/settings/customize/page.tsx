import { requireCurrentUser } from '@/lib/session';
import { getUserPlan } from '@/lib/stripe';
import { ProGate } from '@/components/dashboard/pro-gate';
import { CustomizeContent } from '../../customize/page';

export default async function SettingsCustomizePage() {
  const user = await requireCurrentUser();
  const { limits } = await getUserPlan(user.id);

  if (!limits.canCustomizePage) {
    return (
      <ProGate feature="Page Customization" description="Set your own brand colors, headlines, and background styles on your booking page.">
        <CustomizeContent />
      </ProGate>
    );
  }

  return <CustomizeContent />;
}
