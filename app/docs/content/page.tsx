import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, PenLine, MessageSquareText } from 'lucide-react';
import Link from 'next/link';

export default function ContentDocsPage() {
  const sections = [
    {
      icon: <PenLine className="h-6 w-6" />,
      title: 'Writing Style',
      description: 'Voice, clarity, and UI copy guidelines.',
      href: '/docs/content/writing',
    },
    {
      icon: <MessageSquareText className="h-6 w-6" />,
      title: 'Messaging',
      description: 'Product messaging patterns and positioning.',
      href: '/docs/content/messaging',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Content Guidelines</h1>
        <p className="text-muted-foreground text-xl">Guidelines for product and marketing copy.</p>
      </div>

      <Card className="border-pink-200 bg-gradient-to-br from-pink-50 to-purple-50 dark:border-pink-900 dark:from-pink-950/20 dark:to-purple-950/20">
        <CardHeader>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 text-white">
            <FileText className="h-6 w-6" />
          </div>
          <CardTitle>Keep it crisp</CardTitle>
          <CardDescription>Short, direct, and user-focused.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Prefer concrete outcomes over vague promises, especially for features that are not yet shipped.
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
