import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function WritingStylePage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Writing Style</h1>
        <p className="text-muted-foreground text-xl">
          Practical guidelines for UI and marketing copy.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Principles</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div>Write for scanning: short sentences, meaningful headings.</div>
          <div>Prefer concrete claims; mark unshipped features as “coming soon”.</div>
          <div>Use consistent terminology across UI and docs.</div>
        </CardContent>
      </Card>
    </div>
  );
}
