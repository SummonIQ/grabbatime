'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ExternalLink, Loader2, Paintbrush, Upload, X } from 'lucide-react';
import { ProGate } from '@/components/dashboard/pro-gate';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { type Customization } from './customization';

interface CustomizeClientProps {
  canCustomize: boolean;
  initialCustomization: Customization;
  previewSlug: string | null;
}

export function CustomizeClient({
  canCustomize,
  initialCustomization,
  previewSlug,
}: CustomizeClientProps) {
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [previewTab, setPreviewTab] = useState<'desktop' | 'mobile'>('desktop');
  const [previewReady, setPreviewReady] = useState(false);
  const [customizationEnabled, setCustomizationEnabled] = useState(canCustomize);
  const [customization, setCustomization] = useState<Customization>(initialCustomization);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const desktopWrapperRef = useRef<HTMLDivElement | null>(null);
  const [desktopScale, setDesktopScale] = useState(1);
  const DESKTOP_IFRAME_WIDTH = 1280;
  const DESKTOP_IFRAME_HEIGHT = 900;

  const previewUrl = useMemo(() => {
    if (!previewSlug) return null;
    return `/book/${previewSlug}?preview=1`;
  }, [previewSlug]);

  useEffect(() => {
    setPreviewReady(false);
  }, [previewUrl, previewTab]);

  // Keep the desktop iframe rendering at a real desktop width (1280px) and
  // scale it visually to fit the preview container. Without this, the iframe's
  // viewport is narrow and the booking page falls back to its mobile layout.
  useEffect(() => {
    if (previewTab !== 'desktop') return;
    const el = desktopWrapperRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setDesktopScale(Math.min(1, w / DESKTOP_IFRAME_WIDTH));
      }
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [previewTab]);

  useEffect(() => {
    if (!previewReady || !iframeRef.current?.contentWindow || !previewUrl) return;

    iframeRef.current.contentWindow.postMessage(
      {
        type: 'grabbatime.preview.customization',
        payload: customization,
      },
      window.location.origin
    );
  }, [customization, previewReady, previewUrl]);

  const handleLogoUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2 MB.');
      return;
    }

    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/page-customization/logo', {
        method: 'POST',
        body: formData,
      });

      if (res.status === 403) {
        setCustomizationEnabled(false);
        toast.error('Page customization requires a paid plan.');
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Upload failed');
      }

      const data = await res.json();
      setCustomization((prev) => ({ ...prev, logoUrl: data.logoUrl }));
      toast.success('Logo uploaded');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload logo');
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleLogoRemove = async () => {
    setUploadingLogo(true);
    try {
      const res = await fetch('/api/page-customization/logo', { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove logo');
      setCustomization((prev) => ({ ...prev, logoUrl: null }));
      toast.success('Logo removed');
    } catch {
      toast.error('Failed to remove logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/page-customization', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customization),
      });

      if (res.status === 403) {
        setCustomizationEnabled(false);
        toast.error('Page customization requires a paid plan.');
        return;
      }

      if (!res.ok) {
        throw new Error('Failed to save');
      }

      toast.success('Customization saved!');
    } catch {
      toast.error('Failed to save customization.');
    } finally {
      setSaving(false);
    }
  };

  if (!customizationEnabled) {
    return (
      <ProGate feature="Page Customization" description="Set your own brand colors, headlines, and background styles on your booking page.">
        <div className="w-full pt-6">
          <div className="mb-6 flex flex-col gap-5 px-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Paintbrush className="h-6 w-6 text-violet-400" />
                <h1 className="text-base font-medium">Customize Booking Page</h1>
              </div>
              <p className="text-muted-foreground max-w-2xl text-sm leading-6">
                Tune your booking page branding, message, and style.
              </p>
            </div>
          </div>
          <div className="min-h-[500px] border-y border-border/60 p-4">
            <div className="grid grid-cols-2 gap-4">
              <Card className="border-border/60 bg-card/70 p-4 backdrop-blur">
                <h2 className="mb-1 text-sm font-semibold">Brand</h2>
                <p className="text-muted-foreground mb-3 text-xs">Colors and logo.</p>
                <div className="h-32 rounded bg-muted/30" />
              </Card>
              <Card className="border-border/60 bg-card/70 p-4 backdrop-blur">
                <h2 className="mb-1 text-sm font-semibold">Content</h2>
                <p className="text-muted-foreground mb-3 text-xs">Headlines and text.</p>
                <div className="h-32 rounded bg-muted/30" />
              </Card>
            </div>
          </div>
        </div>
      </ProGate>
    );
  }

  return (
    <div className="w-full pt-6">
      <div className="mb-6 flex flex-col gap-5 px-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Paintbrush className="h-6 w-6 text-violet-400" />
            <h1 className="text-base font-medium">Customize Booking Page</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl text-sm leading-6">
            Tune your booking page branding, message, and style. Changes save to your public page
            settings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link
              href={previewUrl ?? '/dashboard/meeting-types/new'}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              Open Preview
            </Link>
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </div>
      </div>

      <ResizablePanelGroup
        orientation="horizontal"
        className="min-h-[700px] overflow-hidden border-y border-border/60"
      >
        <ResizablePanel defaultSize="42%" minSize="32%" maxSize="72%">
          <div className="h-full min-w-0 space-y-4 overflow-y-auto p-4">
            <Card className="border-border/60 bg-card/70 p-4 backdrop-blur">
              <h2 className="mb-1 text-sm font-semibold">Brand</h2>
              <p className="text-muted-foreground mb-3 text-xs">Colors and logo.</p>
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="brandColor" className="text-xs">
                      Brand Color
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        id="brandColor"
                        value={customization.brandColor}
                        onChange={(e) =>
                          setCustomization((prev) => ({ ...prev, brandColor: e.target.value }))
                        }
                        className="h-10 w-14 cursor-pointer rounded border border-input bg-transparent p-1"
                      />
                      <Input
                        value={customization.brandColor}
                        onChange={(e) =>
                          setCustomization((prev) => ({ ...prev, brandColor: e.target.value }))
                        }
                        className="font-mono"
                        placeholder="#06b6d4"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="accentColor" className="text-xs">
                      Accent Color
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        id="accentColor"
                        value={customization.accentColor}
                        onChange={(e) =>
                          setCustomization((prev) => ({ ...prev, accentColor: e.target.value }))
                        }
                        className="h-10 w-14 cursor-pointer rounded border border-input bg-transparent p-1"
                      />
                      <Input
                        value={customization.accentColor}
                        onChange={(e) =>
                          setCustomization((prev) => ({ ...prev, accentColor: e.target.value }))
                        }
                        className="font-mono"
                        placeholder="#f59e0b"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Logo</Label>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleLogoUpload(file);
                    }}
                  />
                  {customization.logoUrl ? (
                    <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-black/5 p-3 backdrop-blur-sm dark:bg-black/15">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={customization.logoUrl}
                        alt="Logo preview"
                        className="h-10 w-10 rounded-md object-contain bg-white/10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium">Current logo</p>
                        <p className="text-muted-foreground truncate text-[11px]">
                          {customization.logoUrl.split('/').pop()}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => logoInputRef.current?.click()}
                        disabled={uploadingLogo}
                      >
                        {uploadingLogo ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        Replace
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={handleLogoRemove}
                        disabled={uploadingLogo}
                        title="Remove logo"
                        aria-label="Remove logo"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={uploadingLogo}
                      className="group flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/60 bg-black/5 py-5 backdrop-blur-sm transition-colors hover:bg-black/10 disabled:opacity-60 dark:bg-black/15 dark:hover:bg-black/25"
                    >
                      {uploadingLogo ? (
                        <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
                      ) : (
                        <Upload className="text-muted-foreground h-5 w-5" />
                      )}
                      <span className="text-xs font-medium">
                        {uploadingLogo ? 'Uploading...' : 'Upload logo'}
                      </span>
                      <span className="text-muted-foreground text-[11px]">
                        PNG, JPEG, WebP, SVG or GIF · Max 2 MB
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </Card>

            <Card className="border-border/60 bg-card/70 p-4 backdrop-blur">
              <h2 className="mb-1 text-sm font-semibold">Content</h2>
              <p className="text-muted-foreground mb-3 text-xs">Headline and subheadline.</p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="headline" className="text-xs">
                    Headline
                  </Label>
                  <Input
                    id="headline"
                    value={customization.headline ?? ''}
                    onChange={(e) =>
                      setCustomization((prev) => ({
                        ...prev,
                        headline: e.target.value || null,
                      }))
                    }
                    placeholder="Pick a day, drag to a time, and lock the conversation in."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="subheadline" className="text-xs">
                    Subheadline
                  </Label>
                  <Textarea
                    id="subheadline"
                    value={customization.subheadline ?? ''}
                    onChange={(e) =>
                      setCustomization((prev) => ({
                        ...prev,
                        subheadline: e.target.value || null,
                      }))
                    }
                    placeholder="Start with the month view, click into a day..."
                    rows={4}
                  />
                </div>
              </div>
            </Card>

            <Card className="border-border/60 bg-card/70 p-4 backdrop-blur">
              <h2 className="mb-1 text-sm font-semibold">Style</h2>
              <p className="text-muted-foreground mb-3 text-xs">Background and attribution.</p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="backgroundStyle" className="text-xs">
                    Background Style
                  </Label>
                  <Select
                    value={customization.backgroundStyle}
                    onValueChange={(value) =>
                      setCustomization((prev) => ({ ...prev, backgroundStyle: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aurora">Aurora</SelectItem>
                      <SelectItem value="solid">Solid</SelectItem>
                      <SelectItem value="gradient">Gradient</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/40 p-3">
                  <div className="space-y-0.5 pr-4">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="showPoweredBy">Show &quot;Powered by GrabbaTime&quot;</Label>
                      <Badge
                        variant="secondary"
                        className="h-5 px-2 text-[10px] uppercase tracking-wide"
                      >
                        Pro
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      Display attribution on your booking page
                    </p>
                  </div>
                  <Switch
                    id="showPoweredBy"
                    checked={customization.showPoweredBy}
                    onCheckedChange={(checked) =>
                      setCustomization((prev) => ({ ...prev, showPoweredBy: checked }))
                    }
                  />
                </div>
              </div>
            </Card>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize="58%" minSize="28%" maxSize="68%">
          <div className="flex h-full min-w-0 flex-col overflow-hidden p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Live Preview
              </h3>
              <div className="inline-flex rounded-md border border-border/60 bg-background/40 p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewTab('desktop')}
                  className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors ${previewTab === 'desktop' ? 'bg-violet-500/15 text-violet-200' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('mobile')}
                  className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors ${previewTab === 'mobile' ? 'bg-violet-500/15 text-violet-200' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Mobile
                </button>
              </div>
            </div>

            {!previewUrl ? (
              <div className="flex-1 rounded-xl border border-border/60 bg-background/40 p-4 text-sm text-muted-foreground">
                Create a meeting type to enable live preview.
              </div>
            ) : previewTab === 'mobile' ? (
              <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-border/60 bg-background/40 p-2">
                <div className="min-w-0 flex-1 overflow-auto rounded-lg border border-border/50 bg-black/40 p-2">
                  <div className="mx-auto h-full w-[380px] max-w-full">
                    <div className="h-full overflow-hidden rounded-lg border border-border/50 bg-black shadow-2xl">
                      <iframe
                        key={`mobile:${previewUrl}`}
                        ref={iframeRef}
                        src={previewUrl}
                        title="Booking page live preview"
                        className="h-full min-h-[720px] w-full border-0"
                        onLoad={() => setPreviewReady(true)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-border/60 bg-background/40 p-2">
                <div
                  ref={desktopWrapperRef}
                  className="min-w-0 flex-1 overflow-hidden rounded-lg border border-border/50 bg-black/40 p-2"
                >
                  {/* Scale wrapper reserves the visually-scaled space */}
                  <div
                    className="overflow-hidden rounded-lg border border-border/50 bg-black shadow-2xl"
                    style={{
                      width: DESKTOP_IFRAME_WIDTH * desktopScale,
                      height: DESKTOP_IFRAME_HEIGHT * desktopScale,
                      maxWidth: '100%',
                    }}
                  >
                    <iframe
                      key={`desktop:${previewUrl}`}
                      ref={iframeRef}
                      src={previewUrl}
                      title="Booking page live preview"
                      className="border-0"
                      style={{
                        width: DESKTOP_IFRAME_WIDTH,
                        height: DESKTOP_IFRAME_HEIGHT,
                        transform: `scale(${desktopScale})`,
                        transformOrigin: 'top left',
                      }}
                      onLoad={() => setPreviewReady(true)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
