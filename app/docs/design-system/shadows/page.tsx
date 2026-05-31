import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DesignSystemShadowsPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Shadows</h1>
        <p className="text-muted-foreground text-xl">Elevation and shadow usage.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Guideline</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Keep shadows subtle and consistent. Use stronger shadows only for overlays and elevated surfaces.
        </CardContent>
      </Card>
    </div>
  );
}
