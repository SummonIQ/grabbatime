import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DesignSystemPatternsPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Patterns</h1>
        <p className="text-muted-foreground text-xl">Common UX patterns used across the product.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Feedback</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Prefer inline validation + toast confirmations for user actions.
        </CardContent>
      </Card>
    </div>
  );
}
