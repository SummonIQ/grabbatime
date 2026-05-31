import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DesignSystemComponentsPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Components</h1>
        <p className="text-muted-foreground text-xl">Reusable UI components and conventions.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>shadcn/ui + Radix</CardTitle>
          <CardDescription>GrabbaTime uses shadcn/ui wrappers around Radix primitives.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Components live in <code className="bg-accent rounded px-1">components/ui</code>.
        </CardContent>
      </Card>
    </div>
  );
}
