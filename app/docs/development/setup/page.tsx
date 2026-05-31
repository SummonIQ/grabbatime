import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DevelopmentSetupPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Getting Started</h1>
        <p className="text-muted-foreground text-xl">
          Local development setup and environment configuration.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Environment</CardTitle>
          <CardDescription>Copy env vars and start the dev server.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div>1) Copy <code className="bg-accent rounded px-1">.env.example</code> to <code className="bg-accent rounded px-1">.env</code>.</div>
          <div>2) Set <code className="bg-accent rounded px-1">DATABASE_URL</code> and any optional keys (PostHog/Resend).</div>
          <div>3) Run <code className="bg-accent rounded px-1">bun run dev</code>.</div>
        </CardContent>
      </Card>

      <Card className="border-pink-200 bg-gradient-to-br from-pink-50 to-purple-50 dark:border-pink-900 dark:from-pink-950/20 dark:to-purple-950/20">
        <CardHeader>
          <CardTitle>Notes</CardTitle>
          <CardDescription>Common gotchas in local dev.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          If you see warnings about missing social provider client IDs, that’s expected unless you configure OAuth.
        </CardContent>
      </Card>
    </div>
  );
}
