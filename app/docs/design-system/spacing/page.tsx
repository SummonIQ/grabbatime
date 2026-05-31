import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DesignSystemSpacingPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Spacing</h1>
        <p className="text-muted-foreground text-xl">Layout spacing conventions.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Principle</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Use consistent spacing utilities and favor larger vertical rhythm over dense layouts.
        </CardContent>
      </Card>
    </div>
  );
}
