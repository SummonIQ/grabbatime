import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Palette, Type, Image as ImageIcon, MessageCircle } from 'lucide-react';
import Link from 'next/link';

export default function BrandPage() {
  const sections = [
    {
      icon: <Palette className="h-6 w-6" />,
      title: 'Colors',
      description:
        'Our vibrant pink and purple gradient palette that makes GrabbaTime instantly recognizable',
      href: '/docs/brand/colors',
    },
    {
      icon: <Type className="h-6 w-6" />,
      title: 'Typography',
      description: 'Font families, sizes, and text styles used across GrabbaTime',
      href: '/docs/brand/typography',
    },
    {
      icon: <ImageIcon className="h-6 w-6" />,
      title: 'Logo Usage',
      description: 'Guidelines for using the GrabbaTime hand and clock logo correctly',
      href: '/docs/brand/logo',
    },
    {
      icon: <MessageCircle className="h-6 w-6" />,
      title: 'Brand Voice',
      description: 'Our tone, personality, and communication principles',
      href: '/docs/brand/voice',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Brand Guidelines</h1>
        <p className="text-muted-foreground text-xl">
          GrabbaTime&apos;s brand is energetic, modern, and approachable. These guidelines ensure
          consistency across all touchpoints.
        </p>
      </div>

      <Card className="border-pink-200 bg-gradient-to-br from-pink-50 to-purple-50 dark:border-pink-900 dark:from-pink-950/20 dark:to-purple-950/20">
        <CardHeader>
          <CardTitle>Our Brand Essence</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="mb-2 font-semibold text-pink-600 dark:text-pink-400">
              Energetic & Playful
            </h3>
            <p className="text-muted-foreground text-sm">
              Our vibrant pink and purple gradient reflects our energetic approach to solving
              scheduling problems. We make booking time fun and effortless.
            </p>
          </div>
          <div>
            <h3 className="mb-2 font-semibold text-purple-600 dark:text-purple-400">
              Modern & Innovative
            </h3>
            <p className="text-muted-foreground text-sm">
              We use cutting-edge design and technology to create a scheduling experience that feels
              fresh and contemporary.
            </p>
          </div>
          <div>
            <h3 className="mb-2 font-semibold text-pink-600 dark:text-pink-400">
              Friendly & Accessible
            </h3>
            <p className="text-muted-foreground text-sm">
              Our hand and clock logo symbolizes our human-centered approach. We&apos;re here to
              help you grab time, simply.
            </p>
          </div>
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
