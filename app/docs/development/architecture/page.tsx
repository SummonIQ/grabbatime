import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DevelopmentArchitecturePage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Architecture</h1>
        <p className="text-muted-foreground text-xl">
          A high-level view of how GrabbaTime is structured.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>App Router</CardTitle>
          <CardDescription>Route groups are used to organize the UI.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          The app uses Next.js App Router with route groups like <code className="bg-accent rounded px-1">(dashboard)</code> and <code className="bg-accent rounded px-1">(marketing)</code>.
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data</CardTitle>
          <CardDescription>Prisma + Postgres</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Prisma models live in <code className="bg-accent rounded px-1">prisma/schema.prisma</code>. Query access is via <code className="bg-accent rounded px-1">lib/db</code>.
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API routes</CardTitle>
          <CardDescription>Internal route handlers</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Server endpoints live under <code className="bg-accent rounded px-1">app/api</code>. Public guest endpoints are under <code className="bg-accent rounded px-1">app/api/public</code>.
        </CardContent>
      </Card>
    </div>
  );
}
