import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function MessagingPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Messaging</h1>
        <p className="text-muted-foreground text-xl">
          Positioning and messaging patterns for GrabbaTime.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div>Focus on outcomes: fewer back-and-forths, fewer no-shows, less calendar overhead.</div>
          <div>Be explicit about what’s shipped vs planned.</div>
        </CardContent>
      </Card>
    </div>
  );
}
