import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { OAuthPopupButton } from '@/components/integrations/oauth-popup-button';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { getUserPlan } from '@/lib/stripe';
import { HubSpotDisconnectButton } from './disconnect-button';

export default async function HubSpotIntegrationPage() {
  const user = await requireCurrentUser();
  const { limits } = await getUserPlan(user.id);

  if (!limits.canUseCrmIntegrations) {
    return (
      <div className="px-4 pt-6 sm:px-7">
        <Card>
          <CardHeader>
            <CardTitle>HubSpot Integration</CardTitle>
            <CardDescription>
              CRM integrations require a Pro or Team plan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/billing">Upgrade Plan</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const integration = await db.crmIntegration.findUnique({
    where: {
      userId_provider: {
        userId: user.id,
        provider: 'hubspot',
      },
    },
  });

  const isConnected = !!integration?.isActive;

  return (
    <div className="space-y-5 px-4 pt-6 sm:px-7">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-base font-medium">HubSpot</h1>
          {isConnected ? (
            <Badge className="rounded-sm border-transparent bg-green-500/10 text-green-500 hover:bg-green-500/10">
              Connected
            </Badge>
          ) : (
            <Badge variant="secondary">Disconnected</Badge>
          )}
        </div>
        <p className="text-muted-foreground text-sm">
          Sync booking contacts and meeting activities to HubSpot CRM
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>What gets synced</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <div className="bg-primary/10 text-primary mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-medium">
                1
              </div>
              <div>
                <div className="font-medium">Contacts</div>
                <div className="text-muted-foreground">
                  When someone books a meeting, their name and email are created or updated as a HubSpot contact.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="bg-primary/10 text-primary mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-medium">
                2
              </div>
              <div>
                <div className="font-medium">Meeting activities</div>
                <div className="text-muted-foreground">
                  Each booking is logged as a meeting activity on the contact's timeline in HubSpot.
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Connection state — stat-tile with emerald glow when connected */}
      <div className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-5 shadow-md dark:bg-white/[0.015]">
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${isConnected ? 'rgba(16, 185, 129, 0.22)' : 'rgba(139, 92, 246, 0.18)'} 0%, transparent 76%)`,
          }}
        />
        <div
          className={`pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] ${
            isConnected
              ? 'from-emerald-500/14 via-emerald-400/6 to-transparent'
              : 'from-violet-500/12 via-violet-400/5 to-transparent'
          }`}
        />
        <div className="relative">
          <h3 className="text-sm font-semibold">Connection</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            {isConnected
              ? 'Your HubSpot account is connected. New bookings will automatically sync.'
              : 'Connect your HubSpot account to start syncing booking data.'}
          </p>
          <div className="mt-4 flex gap-2">
            {isConnected ? (
              <HubSpotDisconnectButton />
            ) : (
              <OAuthPopupButton
                href={`/api/integrations/hubspot/start?returnTo=${encodeURIComponent('/oauth-complete')}`}
                popupName="hubspot-oauth"
                popupWidth={520}
                popupHeight={720}
              >
                Connect HubSpot
              </OAuthPopupButton>
            )}
            <Button variant="outline" asChild>
              <Link href="/dashboard/integrations">Back to Integrations</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
