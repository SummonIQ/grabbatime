import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Palette, Code2, FileText, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function DocsPage() {
  const sections = [
    {
      icon: <Palette className="h-6 w-6" />,
      title: 'Brand Guidelines',
      description: "Learn about GrabbaTime's brand identity, colors, typography, and logo usage",
      href: '/docs/brand',
      items: ['Colors & Gradients', 'Typography System', 'Logo Guidelines', 'Brand Voice'],
    },
    {
      icon: <BookOpen className="h-6 w-6" />,
      title: 'Design System',
      description: 'Explore our comprehensive design system with reusable components and patterns',
      href: '/docs/design-system',
      items: ['UI Components', 'Design Patterns', 'Spacing System', 'Shadows & Effects'],
    },
    {
      icon: <Code2 className="h-6 w-6" />,
      title: 'Development',
      description: 'Technical documentation for developers building with GrabbaTime',
      href: '/docs/development',
      items: ['Getting Started', 'Architecture', 'API Reference', 'Best Practices'],
    },
    {
      icon: <FileText className="h-6 w-6" />,
      title: 'Content Guidelines',
      description: 'Writing style, tone, and messaging guidelines for GrabbaTime',
      href: '/docs/content',
      items: ['Writing Style', 'Voice & Tone', 'Messaging Framework'],
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">GrabbaTime Documentation</h1>
        <p className="text-muted-foreground text-xl">
          Everything you need to know about GrabbaTime&apos;s brand, design system, and development
          guidelines.
        </p>
      </div>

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
              <CardContent>
                <ul className="text-muted-foreground space-y-2 text-sm">
                  {section.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-pink-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="border-pink-200 bg-gradient-to-br from-pink-50 to-purple-50 dark:border-pink-900 dark:from-pink-950/20 dark:to-purple-950/20">
        <CardHeader>
          <CardTitle>Quick Start</CardTitle>
          <CardDescription>New to GrabbaTime documentation?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="mb-2 font-semibold">For Designers</h3>
            <p className="text-muted-foreground text-sm">
              Start with our{' '}
              <Link href="/docs/brand/colors" className="font-medium text-pink-600 hover:underline">
                Brand Colors
              </Link>{' '}
              and{' '}
              <Link
                href="/docs/design-system"
                className="font-medium text-pink-600 hover:underline"
              >
                Design System
              </Link>{' '}
              to understand our visual language.
            </p>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">For Developers</h3>
            <p className="text-muted-foreground text-sm">
              Check out the{' '}
              <Link
                href="/docs/development/setup"
                className="font-medium text-pink-600 hover:underline"
              >
                Development Setup
              </Link>{' '}
              guide to get started building with GrabbaTime.
            </p>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">For Content Writers</h3>
            <p className="text-muted-foreground text-sm">
              Review our{' '}
              <Link
                href="/docs/content/writing"
                className="font-medium text-pink-600 hover:underline"
              >
                Writing Style
              </Link>{' '}
              and{' '}
              <Link href="/docs/brand/voice" className="font-medium text-pink-600 hover:underline">
                Brand Voice
              </Link>{' '}
              guidelines.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
