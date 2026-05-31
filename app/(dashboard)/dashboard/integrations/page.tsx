import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Calendar } from 'lucide-react';
import { OAuthPopupButton } from '@/components/integrations/oauth-popup-button';
import { RequestIntegrationButton } from '@/components/integrations/request-integration-modal';
import { ChatConnectButton } from '@/components/integrations/chat-connect-button';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { getUserPlan } from '@/lib/stripe';

function SlackIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z" fill="#E01E5A" />
      <path d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z" fill="#36C5F0" />
      <path d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312z" fill="#2EB67D" />
      <path d="M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z" fill="#ECB22E" />
    </svg>
  );
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.182 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" fill="#5865F2" />
    </svg>
  );
}

function hexToRgbString(hex: string): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return '139, 92, 246';
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="52 42 88 66" className={className}>
      <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/>
      <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/>
      <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/>
      <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/>
      <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/>
    </svg>
  );
}

function OutlookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className}>
      <path d="M44 10.4V37.6c0 1.32-1.08 2.4-2.4 2.4H18.4c-1.32 0-2.4-1.08-2.4-2.4V10.4c0-1.32 1.08-2.4 2.4-2.4h23.2c1.32 0 2.4 1.08 2.4 2.4z" fill="#1976D2"/>
      <path d="M44 11l-14 10.5L16 11" fill="none" stroke="#fff" strokeWidth="2"/>
      <path d="M4 13.5c0-1.93 1.57-3.5 3.5-3.5h17v28h-17c-1.93 0-3.5-1.57-3.5-3.5v-21z" fill="#1565C0"/>
      <path d="M14.5 20c-2.49 0-4.5 2.01-4.5 4.5s2.01 4.5 4.5 4.5 4.5-2.01 4.5-4.5-2.01-4.5-4.5-4.5zm0 7c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="white"/>
    </svg>
  );
}

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

function ZoomIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className}>
      <path d="M6 10c0-2.21 1.79-4 4-4h18c2.21 0 4 1.79 4 4v28c0 2.21-1.79 4-4 4H10c-2.21 0-4-1.79-4-4V10z" fill="#2196F3" />
      <path d="M32 18l8-6v24l-8-6V18z" fill="#2196F3" />
      <path d="M12 16h14c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H12c-1.1 0-2-.9-2-2V18c0-1.1.9-2 2-2z" fill="white" />
    </svg>
  );
}

function GoogleMeetIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className}>
      <path d="M24 6H12c-3.31 0-6 2.69-6 6v24c0 3.31 2.69 6 6 6h12V6z" fill="#00BFA5" />
      <path d="M24 6h8c3.31 0 6 2.69 6 6v6l-14 6V6z" fill="#00897B" />
      <path d="M38 30v6c0 3.31-2.69 6-6 6h-8V24l14 6z" fill="#4CAF50" />
      <path d="M42 17l-4 3v8l4 3V17z" fill="#1DE9B6" />
    </svg>
  );
}

function TeamsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="4 4 36 38" fill="none" className={className}>
      <path d="M22 20h12c3.31 0 6 2.69 6 6v10c0 3.31-2.69 6-6 6s-6-2.69-6-6V26c0-3.31-2.69-6-6-6" fill="#7C5FD6"/>
      <path d="M8 24c0-3.31 2.69-6 6-6h8c3.31 0 6 2.69 6 6v12c0 3.31 2.69 6 6 6H14c-5.52 0-10-4.48-10-10V24z" fill="#5B5FC7"/>
      <circle cx="33" cy="13" r="5" fill="#5B5FC7"/>
      <circle cx="18" cy="10" r="6" fill="#7B83EB"/>
      <rect width="16" height="16" x="4" y="23" rx="3.25" fill="#4A48C6"/>
      <path d="M15.48 28.1h-2.45v7.47h-2.06v-7.47H8.52v-1.68h6.96z" fill="#fff"/>
    </svg>
  );
}

function ZapierIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" className={className}>
      <path d="M128 0c4 0 7.9.3 11.8 1v74.5l52.8-52.7c3.9 2.8 7.5 5.9 10.9 9.3 3.4 3.4 6.5 7 9.3 10.9l-52.8 52.7H234c.7 3.9 1 7.8 1 11.8v.2c0 3.9-.3 7.9-1 11.8h-74.7l52.8 52.7c-2.8 3.9-5.9 7.5-9.3 10.9l-.1.1c-3.4 3.4-7 6.5-10.9 9.3l-52.8-52.7V215c-3.9.7-7.8 1-11.8 1h-.2c-4 0-7.9-.3-11.8-1v-74.5l-52.8 52.7C42.2 184 32 174 23.7 162l52.8-52.7H1.8c-.7-3.9-1-7.8-1-11.8v-.4c0-.9.1-2.4.2-4l.1-.7c.3-3.6.7-7.3 1-10.7h74.4L23.7 29.1c2.8-3.9 5.9-7.5 9.3-10.9l.1-.1c3.4-3.4 7-6.5 10.9-9.3l52.8 52.7V1c3.9-.7 7.8-1 11.8-1h.2zm0 95.8c-5.3 0-10.3 1-15 2.7-1.7 4.7-2.7 9.7-2.7 15v.1c0 5.3 1 10.3 2.7 15 4.7 1.7 9.7 2.7 15 2.7h.1c5.3 0 10.3-1 15-2.7 1.7-4.7 2.7-9.7 2.7-15v-.1c0-5.3-1-10.3-2.7-15-4.7-1.7-9.7-2.7-15-2.7h-.1z" fill="#FF4A00"/>
    </svg>
  );
}

function MailchimpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className}>
      <circle cx="24" cy="24" r="20" fill="#FFE01B" />
      <path d="M24 14c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm-3 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm6 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" fill="#333" />
    </svg>
  );
}

const integrations = [
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Sync your availability with Google Calendar',
    icon: GoogleIcon,
    color: '#4285F4',
    category: 'calendar',
  },
  {
    id: 'outlook-calendar',
    name: 'Outlook Calendar',
    description: 'Connect your Microsoft Outlook calendar',
    icon: OutlookIcon,
    color: '#0078D4',
    category: 'calendar',
  },
  {
    id: 'apple-calendar',
    name: 'iCloud',
    description: 'Integrate with your iCloud calendar',
    icon: AppleIcon,
    color: '#a3a3a3',
    category: 'calendar',
  },
  {
    id: 'ics-import',
    name: 'ICS Import',
    description: 'Import events from an ICS file or shared URL',
    icon: Calendar,
    color: '#60A5FA',
    category: 'calendar',
  },
  {
    id: 'zoom',
    name: 'Zoom',
    description: 'Automatically create Zoom meeting links',
    icon: ZoomIcon,
    color: '#2D8CFF',
    category: 'video',
  },
  {
    id: 'google-meet',
    name: 'Google Meet',
    description: 'Generate Google Meet links for meetings',
    icon: GoogleMeetIcon,
    color: '#00897B',
    category: 'video',
  },
  {
    id: 'microsoft-teams',
    name: 'Microsoft Teams',
    description: 'Create Teams meetings automatically',
    icon: TeamsIcon,
    color: '#5059C9',
    category: 'video',
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Post booking events to a Slack channel',
    icon: SlackIcon,
    color: '#4A154B',
    category: 'messaging',
  },
  {
    id: 'discord',
    name: 'Discord',
    description: 'Send booking notifications to a Discord channel',
    icon: DiscordIcon,
    color: '#5865F2',
    category: 'messaging',
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect with 5,000+ apps via Zapier',
    icon: ZapierIcon,
    color: '#FF4A00',
    category: 'automation',
  },
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    description: 'Sync contacts with Mailchimp',
    icon: MailchimpIcon,
    color: '#FFE01B',
    category: 'marketing',
  },
];

const categories = [
  { id: 'calendar', name: 'Calendar Integrations', description: 'Keep your calendars in sync' },
  { id: 'video', name: 'Video Conferencing', description: 'Add video links automatically' },
  { id: 'messaging', name: 'Messaging', description: 'Notify your team when bookings happen' },
  { id: 'automation', name: 'Automation', description: 'Automate your workflows' },
  { id: 'marketing', name: 'Marketing & CRM', description: 'Manage your contacts' },
];

async function getCalendarIntegrationStatus() {
  const user = await requireCurrentUser();
  const { limits } = await getUserPlan(user.id);

  const [connections, dbUser, chatEndpoints] = await Promise.all([
    db.calendarConnection.findMany({
      where: {
        userId: user.id,
        provider: { in: ['google', 'microsoft', 'apple', 'ics'] },
      },
      select: { provider: true, providerAccountId: true, calendarName: true },
    }),
    db.user.findUnique({ where: { id: user.id }, select: { email: true } }),
    db.webhookEndpoint.findMany({
      where: { userId: user.id, kind: { in: ['slack', 'discord'] } },
      select: { id: true, kind: true, url: true },
    }),
  ]);

  const google = connections.find((c) => c.provider === 'google');
  const microsoft = connections.find((c) => c.provider === 'microsoft');
  const apple = connections.find((c) => c.provider === 'apple');
  const slack = chatEndpoints.find((e) => e.kind === 'slack');
  const discord = chatEndpoints.find((e) => e.kind === 'discord');

  return {
    userId: user.id,
    userEmail: dbUser?.email ?? '',
    googleConnected: !!google,
    googleEmail: google?.providerAccountId ?? google?.calendarName ?? '',
    microsoftConnected: !!microsoft,
    microsoftEmail: microsoft?.calendarName ?? microsoft?.providerAccountId ?? '',
    appleConnected: !!apple,
    appleEmail: apple?.providerAccountId ?? '',
    icsConnected: connections.some((c) => c.provider === 'ics'),
    slackConnected: !!slack,
    slackEndpointId: slack?.id ?? '',
    discordConnected: !!discord,
    discordEndpointId: discord?.id ?? '',
    canUseChat: limits.canUseWorkflows,
  };
}

export async function IntegrationsContent() {
  const {
    userEmail,
    googleConnected,
    googleEmail,
    microsoftConnected,
    microsoftEmail,
    appleConnected,
    appleEmail,
    icsConnected,
    slackConnected,
    slackEndpointId,
    discordConnected,
    discordEndpointId,
    canUseChat,
  } = await getCalendarIntegrationStatus();

  const outlookEnabled = !!(process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET);

  const connectionInfo: Record<string, { connected: boolean; email: string }> = {
    'google-calendar': { connected: googleConnected, email: googleEmail },
    'outlook-calendar': { connected: microsoftConnected, email: microsoftEmail },
    'apple-calendar': { connected: appleConnected, email: appleEmail },
    'ics-import': { connected: icsConnected, email: '' },
    slack: { connected: slackConnected, email: '' },
    discord: { connected: discordConnected, email: '' },
  };

  const connectedIntegrations = integrations.filter((i) => connectionInfo[i.id]?.connected);
  const availableIntegrations = integrations.filter((i) => !connectionInfo[i.id]?.connected);

  function renderCard(integration: typeof integrations[number]) {
    const info = connectionInfo[integration.id];
    const isConnected = !!info?.connected;
    const rgb = hexToRgbString(integration.color);
    const glowColor = isConnected
      ? 'rgba(16, 185, 129, 0.24)'
      : `rgba(${rgb}, 0.22)`;
    const gradient = isConnected
      ? 'from-emerald-500/16 via-emerald-400/6 to-transparent'
      : 'from-violet-500/12 via-violet-400/5 to-transparent';

    return (
      <div
        key={integration.id}
        className="group relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-4 shadow-md dark:bg-white/[0.015]"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-80 transition-opacity group-hover:opacity-100"
          style={{
            background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${glowColor} 0%, transparent 76%)`,
          }}
        />
        <div
          className={`pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] ${gradient}`}
        />
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
            >
              <integration.icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{integration.name}</p>
              {info?.connected && info.email && (
                <p className="text-muted-foreground mt-0.5 truncate text-xs">{info.email}</p>
              )}
            </div>
          </div>
          {isConnected && (
            <div className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-500">
              Connected
            </div>
          )}
        </div>
        <div className="relative mt-3 space-y-3">
          <p className="text-muted-foreground text-xs">{integration.description}</p>
          {integration.id === 'google-calendar' ? (
            googleConnected ? (
              <Button asChild variant="default" className="w-full" size="sm">
                <Link href="/dashboard/integrations/google">Manage</Link>
              </Button>
            ) : (
              <OAuthPopupButton
                variant="outline"
                className="w-full"
                size="sm"
                href={`/api/integrations/google/start?returnTo=${encodeURIComponent('/oauth-complete')}`}
                popupName="google-oauth"
              >
                Connect
              </OAuthPopupButton>
            )
          ) : integration.id === 'outlook-calendar' ? (
            outlookEnabled ? (
              microsoftConnected ? (
                <Button asChild variant="default" className="w-full" size="sm">
                  <Link href="/dashboard/integrations/microsoft">Manage</Link>
                </Button>
              ) : (
                <OAuthPopupButton
                  variant="outline"
                  className="w-full"
                  size="sm"
                  href={`/api/integrations/microsoft/start?returnTo=${encodeURIComponent('/oauth-complete')}`}
                  popupName="microsoft-oauth"
                  popupWidth={500}
                  popupHeight={650}
                >
                  Connect
                </OAuthPopupButton>
              )
            ) : (
              <Button variant="outline" className="w-full" size="sm" disabled>Coming Soon</Button>
            )
          ) : integration.id === 'apple-calendar' ? (
            <Button asChild variant={appleConnected ? 'default' : 'outline'} className="w-full" size="sm">
              <Link href="/dashboard/integrations/apple">{appleConnected ? 'Manage' : 'Connect'}</Link>
            </Button>
          ) : integration.id === 'ics-import' ? (
            <Button asChild variant={icsConnected ? 'default' : 'outline'} className="w-full" size="sm">
              <Link href="/dashboard/integrations/ics">{icsConnected ? 'Manage' : 'Import'}</Link>
            </Button>
          ) : integration.id === 'google-meet' ? (
            googleConnected ? (
              <Button asChild variant="default" className="w-full" size="sm">
                <Link href="/dashboard/integrations/google-meet">Manage</Link>
              </Button>
            ) : (
              <OAuthPopupButton
                variant="outline"
                className="w-full"
                size="sm"
                href={`/api/integrations/google/start?returnTo=${encodeURIComponent('/oauth-complete')}`}
                popupName="google-oauth"
              >
                Connect Google
              </OAuthPopupButton>
            )
          ) : integration.id === 'slack' ? (
            <ChatConnectButton
              kind="slack"
              isConnected={slackConnected}
              endpointId={slackEndpointId}
              canUse={canUseChat}
            />
          ) : integration.id === 'discord' ? (
            <ChatConnectButton
              kind="discord"
              isConnected={discordConnected}
              endpointId={discordEndpointId}
              canUse={canUseChat}
            />
          ) : (
            <Button variant="outline" className="w-full" size="sm" disabled>Coming Soon</Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 pt-4 sm:px-7 pb-8">
      {connectedIntegrations.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">Connected</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {connectedIntegrations.map(renderCard)}
          </div>
        </div>
      )}

      {categories.map((category) => {
        const categoryAvailable = availableIntegrations
          .filter((i) => i.category === category.id)
          .sort((a, b) => a.name.localeCompare(b.name));
        if (categoryAvailable.length === 0) return null;
        return (
          <div key={category.id} className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold">{category.name}</h2>
              <p className="text-muted-foreground text-xs">{category.description}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {categoryAvailable.map(renderCard)}
            </div>
          </div>
        );
      })}

      <div className="flex items-center gap-3">
        <p className="text-muted-foreground text-xs">Don&apos;t see what you need?</p>
        <RequestIntegrationButton />
      </div>
    </div>
  );
}

export default async function IntegrationsPage() {
  return (
    <div>
      <div className="px-4 pt-6 sm:px-7 mb-4">
        <h1 className="text-base font-medium">Integrations</h1>
        <p className="text-muted-foreground text-sm">Connect GrabbaTime with your favorite tools</p>
      </div>
      <IntegrationsContent />
    </div>
  );
}
