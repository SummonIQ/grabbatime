'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface ColorSwatchProps {
  name: string;
  hex: string;
  hsl?: string;
  rgb?: string;
  usage: string;
}

function ColorSwatch({ name, hex, hsl, rgb: _rgb, usage }: ColorSwatchProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div
          className="mb-3 h-24 w-full rounded-lg shadow-inner"
          style={{ backgroundColor: hex }}
        />
        <CardTitle className="text-lg">{name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-muted-foreground text-sm">{usage}</p>
        <div className="space-y-2">
          <button
            onClick={() => copyToClipboard(hex)}
            className="bg-accent hover:bg-accent/80 flex w-full items-center justify-between rounded-md p-2 text-sm transition-colors"
          >
            <span className="font-mono">{hex}</span>
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
          {hsl && (
            <button
              onClick={() => copyToClipboard(hsl)}
              className="bg-accent hover:bg-accent/80 flex w-full items-center justify-between rounded-md p-2 text-sm transition-colors"
            >
              <span className="font-mono text-xs">{hsl}</span>
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function ColorsPage() {
  const brandColors = [
    {
      name: 'Pink Primary',
      hex: '#ec4899',
      hsl: 'hsl(330, 81%, 60%)',
      rgb: 'rgb(236, 72, 153)',
      usage: 'Primary brand color - Use for main CTAs, links, and important UI elements',
    },
    {
      name: 'Purple Primary',
      hex: '#a855f7',
      hsl: 'hsl(271, 91%, 65%)',
      rgb: 'rgb(168, 85, 247)',
      usage: 'Secondary brand color - Use in gradients and accent elements',
    },
    {
      name: 'Pink Dark',
      hex: '#be185d',
      hsl: 'hsl(332, 80%, 42%)',
      rgb: 'rgb(190, 24, 93)',
      usage: 'Darker pink for hover states and borders',
    },
    {
      name: 'Purple Dark',
      hex: '#7e22ce',
      hsl: 'hsl(273, 75%, 47%)',
      rgb: 'rgb(126, 34, 206)',
      usage: 'Darker purple for depth and contrast',
    },
    {
      name: 'Pink Light',
      hex: '#f9a8d4',
      hsl: 'hsl(330, 81%, 82%)',
      rgb: 'rgb(249, 168, 212)',
      usage: 'Light pink for backgrounds and subtle accents',
    },
    {
      name: 'Purple Light',
      hex: '#e9d5ff',
      hsl: 'hsl(270, 100%, 91%)',
      rgb: 'rgb(233, 213, 255)',
      usage: 'Light purple for backgrounds and hover states',
    },
  ];

  const accentColors = [
    {
      name: 'Blue Accent',
      hex: '#3b82f6',
      hsl: 'hsl(217, 91%, 60%)',
      rgb: 'rgb(59, 130, 246)',
      usage: 'Clock elements, calendar events, informational UI',
    },
    {
      name: 'Blue Violet',
      hex: '#8b5cf6',
      hsl: 'hsl(258, 90%, 66%)',
      rgb: 'rgb(139, 92, 246)',
      usage: 'Secondary accents, hover states on purple elements',
    },
  ];

  const semanticColors = [
    {
      name: 'Success',
      hex: '#10b981',
      hsl: 'hsl(160, 84%, 39%)',
      rgb: 'rgb(16, 185, 129)',
      usage: 'Success messages, confirmed bookings, positive actions',
    },
    {
      name: 'Warning',
      hex: '#f59e0b',
      hsl: 'hsl(38, 92%, 50%)',
      rgb: 'rgb(245, 158, 11)',
      usage: 'Warnings, pending states, important notices',
    },
    {
      name: 'Error',
      hex: '#ef4444',
      hsl: 'hsl(0, 84%, 60%)',
      rgb: 'rgb(239, 68, 68)',
      usage: 'Errors, cancellations, destructive actions',
    },
    {
      name: 'Info',
      hex: '#06b6d4',
      hsl: 'hsl(188, 96%, 43%)',
      rgb: 'rgb(6, 182, 212)',
      usage: 'Information messages, tips, help text',
    },
  ];

  return (
    <div className="space-y-12">
      <div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Brand Colors</h1>
        <p className="text-muted-foreground mb-6 text-xl">
          Our vibrant pink and purple gradient palette creates an energetic, modern, and memorable
          brand identity.
        </p>
      </div>

      {/* Gradient Showcase */}
      <Card className="overflow-hidden">
        <div className="flex h-32 items-center justify-center bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500">
          <h2 className="text-3xl font-bold text-white drop-shadow-lg">Primary Gradient</h2>
        </div>
        <CardContent className="pt-6">
          <h3 className="mb-2 font-semibold">CSS Gradient</h3>
          <code className="bg-accent block rounded-md p-3 font-mono text-sm">
            background: linear-gradient(to right, #ec4899, #a855f7, #3b82f6);
          </code>
          <p className="text-muted-foreground mt-3 text-sm">
            Use this gradient for hero sections, CTAs, and brand moments. The pink-to-purple-to-blue
            gradient represents our journey from grabbing time (hand) to scheduling (clock).
          </p>
        </CardContent>
      </Card>

      {/* Brand Colors */}
      <section>
        <h2 className="mb-6 text-2xl font-bold">Primary Brand Colors</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {brandColors.map((color) => (
            <ColorSwatch key={color.hex} {...color} />
          ))}
        </div>
      </section>

      {/* Accent Colors */}
      <section>
        <h2 className="mb-6 text-2xl font-bold">Accent Colors</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {accentColors.map((color) => (
            <ColorSwatch key={color.hex} {...color} />
          ))}
        </div>
      </section>

      {/* Semantic Colors */}
      <section>
        <h2 className="mb-6 text-2xl font-bold">Semantic Colors</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {semanticColors.map((color) => (
            <ColorSwatch key={color.hex} {...color} />
          ))}
        </div>
      </section>

      {/* Usage Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Color Usage Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="mb-2 font-semibold text-pink-600 dark:text-pink-400">Do&apos;s</h3>
            <ul className="text-muted-foreground space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-green-500">✓</span>
                Use the pink-to-purple gradient for primary CTAs and hero sections
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-green-500">✓</span>
                Use pink primary (#ec4899) for links and interactive elements
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-green-500">✓</span>
                Maintain sufficient contrast ratios for accessibility (WCAG AA minimum)
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-green-500">✓</span>
                Use light variants for backgrounds and subtle UI elements
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-semibold text-red-600 dark:text-red-400">Don&apos;ts</h3>
            <ul className="text-muted-foreground space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-red-500">✗</span>
                Don&apos;t use brand colors for error or warning states
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-red-500">✗</span>
                Don&apos;t combine too many gradients in one view
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-red-500">✗</span>
                Don&apos;t alter the brand colors or create new variations
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-red-500">✗</span>
                Don&apos;t use pink on purple or similar low-contrast combinations
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Tailwind Classes */}
      <Card>
        <CardHeader>
          <CardTitle>Tailwind CSS Classes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 font-semibold">Background Colors</h3>
              <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
                <code className="bg-accent rounded p-2">bg-pink-500</code>
                <code className="bg-accent rounded p-2">bg-purple-500</code>
                <code className="bg-accent rounded p-2">bg-pink-600</code>
                <code className="bg-accent rounded p-2">bg-purple-600</code>
              </div>
            </div>
            <div>
              <h3 className="mb-2 font-semibold">Text Colors</h3>
              <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
                <code className="bg-accent rounded p-2">text-pink-500</code>
                <code className="bg-accent rounded p-2">text-purple-500</code>
                <code className="bg-accent rounded p-2">text-pink-600</code>
                <code className="bg-accent rounded p-2">text-purple-600</code>
              </div>
            </div>
            <div>
              <h3 className="mb-2 font-semibold">Gradients</h3>
              <div className="space-y-2 text-sm">
                <code className="bg-accent block rounded p-2">
                  bg-gradient-to-r from-pink-500 to-purple-600
                </code>
                <code className="bg-accent block rounded p-2">
                  bg-gradient-to-br from-pink-500 to-purple-600
                </code>
                <code className="bg-accent block rounded p-2">
                  bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500
                </code>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
