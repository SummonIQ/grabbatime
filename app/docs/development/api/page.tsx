import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DevelopmentApiPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">API Reference</h1>
        <p className="text-muted-foreground text-xl">
          API documentation is evolving. Today, most endpoints are internal to the app.
        </p>
      </div>

      <Card className="border-pink-200 bg-linear-to-br from-pink-50 to-purple-50 dark:border-pink-900 dark:from-pink-950/20 dark:to-purple-950/20">
        <CardHeader>
          <CardTitle>Public API (early access)</CardTitle>
          <CardDescription>Versioned endpoints, scoped API keys, and draft OpenAPI output.</CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          GrabbaTime now exposes an early public API surface plus signed booking webhooks.
          <div className="mt-3 space-y-2">
            <div>
              Draft OpenAPI JSON:
              <code className="bg-accent ml-2 rounded px-1">/api/v1/openapi</code>
            </div>
            <div>
              Auth:
              <code className="bg-accent ml-2 rounded px-1">
                Authorization: Bearer &lt;api_key&gt;
              </code>
            </div>
            <div>
              Initial scopes:
              <code className="bg-accent ml-2 rounded px-1">meeting-types:read</code>
            </div>
            <div>
              Webhook management:
              <code className="bg-accent ml-2 rounded px-1">/api/user/webhooks</code>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current endpoints</CardTitle>
          <CardDescription>Internal Next.js route handlers</CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          See the source under <code className="bg-accent rounded px-1">app/api</code> for the
          current route handlers.
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sanity check</CardTitle>
          <CardDescription>Quick way to validate v1 auth + routes end-to-end</CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-4 text-sm">
          <div>
            1) Create an API key (must be signed in):
            <pre className="bg-accent mt-2 overflow-x-auto rounded p-3 text-xs">
              <code>{`curl -X POST http://localhost:10070/api/user/api-keys \
  -H "Content-Type: application/json" \
  --cookie "<your session cookie>" \
  -d '{"name":"local dev","scopes":["meeting-types:read"]}'`}</code>
            </pre>
          </div>

          <div>
            2) Call the versioned endpoint:
            <pre className="bg-accent mt-2 overflow-x-auto rounded p-3 text-xs">
              <code>{`curl http://localhost:10070/api/v1/meeting-types \
  -H "Authorization: Bearer <api_key_token>"`}</code>
            </pre>
          </div>

          <div>
            3) View the draft OpenAPI JSON:
            <pre className="bg-accent mt-2 overflow-x-auto rounded p-3 text-xs">
              <code>{`curl http://localhost:10070/api/v1/openapi`}</code>
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
