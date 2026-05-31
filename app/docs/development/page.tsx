import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Code2, Settings, Network, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function DevelopmentDocsPage() {
  const sections = [
    {
      icon: <Settings className="h-6 w-6" />, 
      title: 'Getting Started',
      description: 'Local setup, environment variables, and common workflows.',
      href: '/docs/development/setup',
    },
    {
      icon: <Network className="h-6 w-6" />, 
      title: 'Architecture',
      description: 'How the app is organized and where core logic lives.',
      href: '/docs/development/architecture',
    },
    {
      icon: <Code2 className="h-6 w-6" />, 
      title: 'API Reference',
      description: 'Internal route handlers and public endpoints overview (coming soon).',
      href: '/docs/development/api',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Development</h1>
        <p className="text-muted-foreground text-xl">
          Engineering docs for working on GrabbaTime.
        </p>
      </div>

      <Card className="border-pink-200 bg-gradient-to-br from-pink-50 to-purple-50 dark:border-pink-900 dark:from-pink-950/20 dark:to-purple-950/20">
        <CardHeader>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 text-white">
            <BookOpen className="h-6 w-6" />
          </div>
          <CardTitle>Quick start</CardTitle>
          <CardDescription>Start here if you’re new to the repo.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Begin with the setup guide, then skim architecture for orientation.
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((section) => (
          <Link key={section.href} href={section.href}>
            <Card className="h-full transition-all hover:border-pink-200 hover:shadow-lg dark:hover:border-pink-900">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 text-white">
                  {section.icon}
                </div>
                <CardTitle>{section.title}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
