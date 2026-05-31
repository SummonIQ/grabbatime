import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Box, Layout, Sparkles, Layers } from 'lucide-react';
import Link from 'next/link';

export default function DesignSystemPage() {
  const sections = [
    {
      icon: <Box className="h-6 w-6" />,
      title: 'Components',
      description: 'Reusable UI components built with React and shadcn/ui',
      href: '/docs/design-system/components',
    },
    {
      icon: <Layers className="h-6 w-6" />,
      title: 'Patterns',
      description: 'Common design patterns and best practices',
      href: '/docs/design-system/patterns',
    },
    {
      icon: <Layout className="h-6 w-6" />,
      title: 'Spacing',
      description: 'Consistent spacing system for layouts and components',
      href: '/docs/design-system/spacing',
    },
    {
      icon: <Sparkles className="h-6 w-6" />,
      title: 'Shadows',
      description: 'Elevation and shadow tokens for depth',
      href: '/docs/design-system/shadows',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Design System
        </h1>
        <p className="text-xl text-muted-foreground">
          A comprehensive design system built on Tailwind CSS and shadcn/ui components.
        </p>
      </div>

      <Card className="border-pink-200 dark:border-pink-900 bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20">
        <CardHeader>
          <CardTitle>Design Philosophy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2 text-pink-600 dark:text-pink-400">Consistency</h3>
            <p className="text-sm text-muted-foreground">
              Every component follows the same patterns, making the interface predictable and easy to use.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 text-purple-600 dark:text-purple-400">Accessibility</h3>
            <p className="text-sm text-muted-foreground">
              All components meet WCAG 2.1 AA standards with proper keyboard navigation and screen reader support.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 text-blue-600 dark:text-blue-400">Flexibility</h3>
            <p className="text-sm text-muted-foreground">
              Components are composable and customizable while maintaining brand consistency.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((section) => (
          <Link key={section.href} href={section.href}>
            <Card className="h-full transition-all hover:shadow-lg hover:border-pink-200 dark:hover:border-pink-900">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white mb-4">
                  {section.icon}
                </div>
                <CardTitle>{section.title}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tech Stack</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">Framework & Tools</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Next.js 16 with React 19</li>
                <li>• Tailwind CSS v4</li>
                <li>• shadcn/ui components</li>
                <li>• Radix UI primitives</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Design Tokens</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• HSL color system</li>
                <li>• Fluid typography scale</li>
                <li>• 8pt spacing grid</li>
                <li>• Consistent animations</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
