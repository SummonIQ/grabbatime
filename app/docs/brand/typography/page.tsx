import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TypographyPage() {
  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Typography
        </h1>
        <p className="text-xl text-muted-foreground">
          GrabbaTime uses the Geist font family for a modern, clean, and highly readable interface.
        </p>
      </div>

      {/* Font Family */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Font Family</h2>
        <Card>
          <CardHeader>
            <CardTitle>Geist Sans & Geist Mono</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-3">Geist Sans</h3>
              <p className="text-muted-foreground mb-4">
                Our primary typeface for all UI elements, headings, and body text.
              </p>
              <div className="space-y-2 font-sans">
                <p className="text-xs">The quick brown fox jumps over the lazy dog - 12px</p>
                <p className="text-sm">The quick brown fox jumps over the lazy dog - 14px</p>
                <p className="text-base">The quick brown fox jumps over the lazy dog - 16px</p>
                <p className="text-lg">The quick brown fox jumps over the lazy dog - 18px</p>
                <p className="text-xl">The quick brown fox jumps over the lazy dog - 20px</p>
                <p className="text-2xl">The quick brown fox - 24px</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Geist Mono</h3>
              <p className="text-muted-foreground mb-4">
                Used for code snippets, technical data, and timestamps.
              </p>
              <div className="space-y-2 font-mono">
                <p className="text-xs">The quick brown fox jumps over the lazy dog - 12px</p>
                <p className="text-sm">The quick brown fox jumps over the lazy dog - 14px</p>
                <p className="text-base">The quick brown fox jumps over the lazy dog - 16px</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Type Scale */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Type Scale</h2>
        <Card>
          <CardContent className="pt-6 space-y-8">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Display Large</p>
              <h1 className="text-5xl lg:text-7xl font-bold">Schedule meetings effortlessly</h1>
              <code className="text-xs text-muted-foreground mt-2 block">text-5xl lg:text-7xl font-bold</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Heading 1</p>
              <h1 className="text-4xl font-bold">The modern scheduling platform</h1>
              <code className="text-xs text-muted-foreground mt-2 block">text-4xl font-bold</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Heading 2</p>
              <h2 className="text-3xl font-bold">Everything you need to schedule better</h2>
              <code className="text-xs text-muted-foreground mt-2 block">text-3xl font-bold</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Heading 3</p>
              <h3 className="text-2xl font-bold">Smart scheduling features</h3>
              <code className="text-xs text-muted-foreground mt-2 block">text-2xl font-bold</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Heading 4</p>
              <h4 className="text-xl font-semibold">Product features</h4>
              <code className="text-xs text-muted-foreground mt-2 block">text-xl font-semibold</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Body Large</p>
              <p className="text-lg">Schedule meetings, manage availability, and streamline your booking process with GrabbaTime.</p>
              <code className="text-xs text-muted-foreground mt-2 block">text-lg</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Body</p>
              <p className="text-base">The best scheduling tool for teams and individuals. Simple, powerful, and built for modern workflows.</p>
              <code className="text-xs text-muted-foreground mt-2 block">text-base (default)</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Body Small</p>
              <p className="text-sm">Perfect for form labels, captions, and secondary information throughout the interface.</p>
              <code className="text-xs text-muted-foreground mt-2 block">text-sm</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Caption</p>
              <p className="text-xs">Used for helper text, metadata, and fine print.</p>
              <code className="text-xs text-muted-foreground mt-2 block">text-xs</code>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Font Weights */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Font Weights</h2>
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-normal text-lg">Regular (400)</span>
              <code className="text-sm text-muted-foreground">font-normal</code>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-lg">Medium (500)</span>
              <code className="text-sm text-muted-foreground">font-medium</code>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-lg">Semibold (600)</span>
              <code className="text-sm text-muted-foreground">font-semibold</code>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-lg">Bold (700)</span>
              <code className="text-sm text-muted-foreground">font-bold</code>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Usage Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Typography Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2 text-pink-600 dark:text-pink-400">Best Practices</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                Use font-bold for main headings (h1, h2) to create clear hierarchy
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                Use font-semibold for subheadings (h3, h4) and important UI text
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                Maintain consistent line-height for better readability
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                Use Geist Mono for code, timestamps, and technical data
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2 text-red-600 dark:text-red-400">Avoid</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                Don&apos;t use more than 3 different font weights in a single view
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                Don&apos;t mix font families (stick to Geist Sans and Mono)
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                Don&apos;t use font sizes smaller than 12px for body text
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
