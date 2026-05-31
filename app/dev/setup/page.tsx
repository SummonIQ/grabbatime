import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { notFound } from 'next/navigation';

export default function DevSetupPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_HOST || 'http://localhost:10070';
  const redirectUri = `${baseUrl}/api/integrations/google/callback`;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Dev Setup</h1>
        <p className="text-muted-foreground text-sm">Internal setup notes for local development</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Google Calendar OAuth setup</CardTitle>
          <CardDescription>
            This integration uses OAuth. You’ll need a Google Cloud OAuth client configured with the
            correct redirect URL.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <Image
              src="https://www.gstatic.com/images/branding/product/1x/google_cloud_48dp.png"
              alt="Google Cloud"
              width={48}
              height={48}
              className="h-8 w-8"
            />
            <div className="text-muted-foreground text-sm">
              You’ll configure this inside Google Cloud Console.
            </div>
          </div>

          <div className="space-y-2">
            <ol className="list-decimal space-y-2 pl-4">
              <li>
                Open{' '}
                <a
                  href="https://console.cloud.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-600 underline underline-offset-4 dark:text-violet-400"
                >
                  Google Cloud Console
                </a>{' '}
                and create/select a project.
              </li>
              <li>
                Enable the Calendar API in{' '}
                <a
                  href="https://console.cloud.google.com/apis/library/calendar-json.googleapis.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-600 underline underline-offset-4 dark:text-violet-400"
                >
                  APIs & Services → Library
                </a>
                .
              </li>
              <li>
                Configure OAuth consent in{' '}
                <a
                  href="https://console.cloud.google.com/apis/credentials/consent"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-600 underline underline-offset-4 dark:text-violet-400"
                >
                  APIs & Services → OAuth consent screen
                </a>
                .
              </li>
              <li>
                Create credentials in{' '}
                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-600 underline underline-offset-4 dark:text-violet-400"
                >
                  APIs & Services → Credentials
                </a>{' '}
                as an OAuth client (Web application).
              </li>
              <li>
                Add this Authorized redirect URI:
                <div className="text-muted-foreground mt-1 font-mono text-xs">{redirectUri}</div>
              </li>
              <li>
                (Recommended) Add this Authorized JavaScript origin:
                <div className="text-muted-foreground mt-1 font-mono text-xs">{baseUrl}</div>
              </li>
              <li>
                Set these environment variables:
                <div className="text-muted-foreground mt-1 font-mono text-xs">
                  GOOGLE_CLIENT_ID
                  <br />
                  GOOGLE_CLIENT_SECRET
                </div>
              </li>
              <li>Click “Connect Google Calendar” on the integrations page and approve access.</li>
            </ol>
          </div>

          <div className="text-muted-foreground">
            The app requests read-only calendar access:
            <div className="mt-1 font-mono text-xs">
              https://www.googleapis.com/auth/calendar.readonly
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
