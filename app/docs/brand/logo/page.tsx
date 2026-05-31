import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo, LogoWithText } from '@/components/logo';

export default function LogoPage() {
  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Logo Usage
        </h1>
        <p className="text-xl text-muted-foreground">
          The GrabbaTime logo features a vibrant hand with a clock, symbolizing our mission to help you grab time effortlessly.
        </p>
      </div>

      {/* Logo Versions */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Logo Versions</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Icon Only</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center p-12 bg-accent/30 rounded-lg mb-4">
                <Logo className="h-24 w-24" />
              </div>
              <p className="text-sm text-muted-foreground">
                Use the icon version for app icons, favicons, and square spaces where the full logo won&apos;t fit.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Logo with Text</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center p-12 bg-accent/30 rounded-lg mb-4">
                <LogoWithText />
              </div>
              <p className="text-sm text-muted-foreground">
                Use the full logo with text for headers, marketing materials, and horizontal layouts.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Clear Space */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Clear Space</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center p-12 bg-accent/30 rounded-lg mb-4 relative">
              <div className="absolute inset-8 border-2 border-dashed border-pink-400/50" />
              <Logo className="h-24 w-24" />
            </div>
            <p className="text-sm text-muted-foreground">
              Always maintain clear space around the logo equal to the height of the icon. 
              This ensures the logo remains visible and impactful.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Color Variations */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Color Variations</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Full Color</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center p-8 bg-white dark:bg-gray-900 rounded-lg mb-4">
                <Logo className="h-16 w-16" />
              </div>
              <p className="text-sm text-muted-foreground">
                Primary logo with pink-to-purple gradient and blue clock accents.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>On Light Background</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center p-8 bg-white rounded-lg mb-4 border">
                <Logo className="h-16 w-16" />
              </div>
              <p className="text-sm text-muted-foreground">
                Use full color logo on light backgrounds for maximum visibility.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>On Dark Background</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center p-8 bg-gray-900 rounded-lg mb-4">
                <Logo className="h-16 w-16" />
              </div>
              <p className="text-sm text-muted-foreground">
                The gradient maintains vibrant visibility on dark backgrounds.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Logo Symbolism */}
      <Card className="border-pink-200 dark:border-pink-900 bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20">
        <CardHeader>
          <CardTitle>Logo Symbolism</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2 text-pink-600 dark:text-pink-400">The Hand</h3>
            <p className="text-sm text-muted-foreground">
              Represents action, reaching out, and grabbing opportunities. The vibrant pink-to-purple 
              gradient conveys energy and modernity. It&apos;s inspired by playful hand stamps and the 
              universal gesture of reaching.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 text-blue-600 dark:text-blue-400">The Clock</h3>
            <p className="text-sm text-muted-foreground">
              Positioned in the palm, symbolizes time in your hands. The blue accent provides contrast 
              and represents trust, reliability, and professionalism - key values in scheduling software.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 text-purple-600 dark:text-purple-400">The Gradient</h3>
            <p className="text-sm text-muted-foreground">
              The pink-to-purple-to-blue gradient represents the journey from grabbing time (action) 
              to scheduled meetings (order), creating a visual story that&apos;s memorable and distinct.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Usage Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2 text-green-600 dark:text-green-400">Do</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                Use the logo at sizes that maintain clarity (minimum 32px height)
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                Maintain the aspect ratio when scaling
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                Use LogoWithText for horizontal layouts and headers
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                Ensure adequate clear space around the logo
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2 text-red-600 dark:text-red-400">Don&apos;t</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                Don&apos;t alter the colors or gradient
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                Don&apos;t rotate or distort the logo
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                Don&apos;t add shadows, outlines, or effects
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                Don&apos;t use the logo smaller than 32px height
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                Don&apos;t recreate or modify the logo
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Technical Specs */}
      <Card>
        <CardHeader>
          <CardTitle>Technical Specifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">File Formats</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• SVG (preferred for web and scalable uses)</li>
                <li>• PNG (transparent background, various sizes)</li>
                <li>• Available at: <code className="text-xs bg-accent px-1 py-0.5 rounded">/public/logo.svg</code></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Minimum Sizes</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Icon only: 32px × 32px</li>
                <li>• Logo with text: 120px width minimum</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">React Components</h3>
              <div className="space-y-2 text-sm">
                <code className="block p-2 bg-accent rounded font-mono text-xs">
                  import {`{ Logo }`} from &apos;@/components/logo&apos;;<br />
                  &lt;Logo className=&quot;h-8 w-8&quot; /&gt;
                </code>
                <code className="block p-2 bg-accent rounded font-mono text-xs">
                  import {`{ LogoWithText }`} from &apos;@/components/logo&apos;;<br />
                  &lt;LogoWithText /&gt;
                </code>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
