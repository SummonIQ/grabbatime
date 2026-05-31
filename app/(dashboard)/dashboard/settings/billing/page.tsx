import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { BillingSection } from '@/components/dashboard/billing-section';

export default function SettingsBillingPage() {
  return (
    <div className="px-7 py-4">
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-10">
            <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
          </div>
        }
      >
        <BillingSection />
      </Suspense>
    </div>
  );
}
