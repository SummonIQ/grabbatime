'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { track } from '@/lib/analytics';
import { UsernameModal } from '@/components/dashboard/username-modal';

const colors = [
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Green', value: '#10b981' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Red', value: '#ef4444' },
];

const durations = [
  { label: '15 minutes', value: 15 },
  { label: '30 minutes', value: 30 },
  { label: '45 minutes', value: 45 },
  { label: '60 minutes', value: 60 },
  { label: '90 minutes', value: 90 },
  { label: '120 minutes', value: 120 },
];

export default function NewMeetingTypePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: 30,
    slug: '',
    color: '#3b82f6',
    bufferBefore: 0,
    bufferAfter: 0,
    conferenceProvider: 'none',
    requirePayment: false,
    paymentAmount: 1500,
    paymentCurrency: 'usd',
  });

  useEffect(() => {
    fetch('/api/user/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.username) setUsername(data.username);
      })
      .catch(() => {});
  }, []);

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: generateSlug(name),
    });
  };

  const handleSlugChange = (slug: string) => {
    setFormData({ ...formData, slug: generateSlug(slug) });
  };

  const handleDurationSelection = (duration: number) => {
    track('meeting_type_duration_selected', { duration });
    setFormData({ ...formData, duration });
  };

  const handleConferenceProviderSelection = (conferenceProvider: string) => {
    track('meeting_type_location_selected', { conferenceProvider });
    setFormData({ ...formData, conferenceProvider });
  };

  const handlePaymentToggle = (requirePayment: boolean) => {
    track('meeting_type_payment_toggled', { requirePayment });
    setFormData({ ...formData, requirePayment });
  };

  const handleColorSelection = (color: string) => {
    track('meeting_type_color_selected', { color });
    setFormData({ ...formData, color });
  };

  const handleUsernamePromptOpen = () => {
    track('meeting_type_username_prompt_opened');
    setShowUsernameModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    track('meeting_type_create_started', {
      duration: formData.duration,
      hasDescription: Boolean(formData.description),
      conferenceProvider: formData.conferenceProvider,
      requirePayment: formData.requirePayment,
      paymentCurrency: formData.requirePayment ? formData.paymentCurrency : undefined,
      hasUsername: Boolean(username),
    });
    setLoading(true);

    try {
      const response = await fetch('/api/meeting-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        track('meeting_type_create_failed', {
          status: response.status,
        });
        if (response.status === 403 && data.upgrade) {
          track('meeting_type_create_limit_hit', {
            status: response.status,
            duration: formData.duration,
          });
          toast.error('Upgrade to Pro to create more meeting types', {
            action: {
              label: 'Upgrade',
              onClick: () => router.push('/dashboard/billing'),
            },
          });
        } else if (data.fieldErrors?.slug) {
          toast.error(data.fieldErrors.slug[0]);
        } else if (data.fieldErrors) {
          const firstError = Object.values(data.fieldErrors)[0];
          toast.error(Array.isArray(firstError) ? firstError[0] : data.error);
        } else {
          toast.error(data.error || 'Failed to create meeting type');
        }
        return;
      }

      track('meeting_type_created', {
        meetingTypeId: data.id,
        slug: data.slug,
        duration: data.duration,
      });

      toast.success('Meeting type created successfully!');
      router.push('/dashboard/meeting-types');
    } catch (error) {
      track('meeting_type_create_failed', { status: 'exception' });
      toast.error('Failed to create meeting type');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-4 px-4 pt-6 sm:px-7">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild aria-label="Back to meeting types">
          <Link href="/dashboard/meeting-types">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-base font-medium">Create Meeting Type</h1>
          <p className="text-muted-foreground text-sm">
            Define a new type of meeting you want to offer
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Basic Information</CardTitle>
                <CardDescription>The fundamental details about your meeting type</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Meeting Name *</Label>
                  <Input
                    id="name"
                    className="max-w-[300px]"
                    placeholder="e.g., 30-Minute Consultation"
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">URL Slug *</Label>
                  {username ? (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground text-sm whitespace-nowrap">
                          /{username}/
                        </span>
                        <Input
                          id="slug"
                          className="max-w-[200px]"
                          value={formData.slug}
                          onChange={(e) => handleSlugChange(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>
                      {formData.slug && (
                        <p className="text-muted-foreground text-xs">
                          grabbatime.com/
                          <span className="text-foreground">
                            {username}/{formData.slug}
                          </span>
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground text-sm whitespace-nowrap">
                          /book/
                        </span>
                        <Input
                          id="slug"
                          className="max-w-[200px]"
                          value={formData.slug}
                          onChange={(e) => handleSlugChange(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleUsernamePromptOpen}
                        className="text-sm text-violet-600 hover:underline dark:text-violet-400"
                      >
                        Reserve a username for a custom URL
                      </button>
                    </>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    className="max-w-md"
                    placeholder="Brief description of this meeting type..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={loading}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Duration & Scheduling</CardTitle>
                  <CardDescription>
                    Configure how long meetings last and buffer times
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration *</Label>
                    <Select
                      value={formData.duration.toString()}
                      onValueChange={(value) => handleDurationSelection(parseInt(value))}
                      disabled={loading}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {durations.map((duration) => (
                          <SelectItem key={duration.value} value={duration.value.toString()}>
                            {duration.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Buffer</Label>
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor="bufferBefore"
                        className="text-muted-foreground text-xs font-normal"
                      >
                        Before
                      </Label>
                      <Input
                        id="bufferBefore"
                        className="w-[72px]"
                        type="number"
                        min="0"
                        value={formData.bufferBefore}
                        onChange={(e) =>
                          setFormData({ ...formData, bufferBefore: parseInt(e.target.value) || 0 })
                        }
                        disabled={loading}
                      />
                      <Label
                        htmlFor="bufferAfter"
                        className="text-muted-foreground text-xs font-normal"
                      >
                        After
                      </Label>
                      <Input
                        id="bufferAfter"
                        className="w-[72px]"
                        type="number"
                        min="0"
                        value={formData.bufferAfter}
                        onChange={(e) =>
                          setFormData({ ...formData, bufferAfter: parseInt(e.target.value) || 0 })
                        }
                        disabled={loading}
                      />
                      <span className="text-muted-foreground text-xs">min</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                  <CardDescription>
                    Choose whether bookings should include an automatically generated video link
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="conferenceProvider">Meeting Location</Label>
                    <Select
                      value={formData.conferenceProvider}
                      onValueChange={handleConferenceProviderSelection}
                      disabled={loading}
                    >
                      <SelectTrigger className="w-[220px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No video link</SelectItem>
                        <SelectItem value="google_meet">Google Meet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Google Meet requires a connected Google Calendar. If bookings stop generating
                    links, reconnect Google from Integrations.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payments</CardTitle>
                  <CardDescription>
                    Require guests to pay before the booking is confirmed
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="requirePayment">Require payment</Label>
                      <p className="text-muted-foreground text-sm">
                        Paid bookings send guests to Stripe Checkout before confirmation.
                      </p>
                    </div>
                    <Switch
                      id="requirePayment"
                      checked={formData.requirePayment}
                      onCheckedChange={handlePaymentToggle}
                      disabled={loading}
                    />
                  </div>

                  {formData.requirePayment ? (
                    <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                      <div className="space-y-2">
                        <Label htmlFor="paymentAmount">Amount (in cents)</Label>
                        <Input
                          id="paymentAmount"
                          type="number"
                          min="50"
                          step="50"
                          value={formData.paymentAmount}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              paymentAmount: parseInt(e.target.value, 10) || 0,
                            })
                          }
                          disabled={loading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="paymentCurrency">Currency</Label>
                        <Select
                          value={formData.paymentCurrency}
                          onValueChange={(value) =>
                            setFormData({ ...formData, paymentCurrency: value })
                          }
                          disabled={loading}
                        >
                          <SelectTrigger id="paymentCurrency">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="usd">USD</SelectItem>
                            <SelectItem value="eur">EUR</SelectItem>
                            <SelectItem value="gbp">GBP</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ) : null}

                  <p className="text-muted-foreground text-sm">
                    Connect Stripe from{' '}
                    <Link href="/dashboard/billing" className="underline underline-offset-4">
                      Billing
                    </Link>{' '}
                    before publishing paid booking links.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Appearance</CardTitle>
                  <CardDescription>Customize how this meeting type looks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex gap-2">
                      {colors.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          className={`h-10 w-10 rounded-full border-2 ${
                            formData.color === color.value
                              ? 'border-foreground'
                              : 'border-transparent'
                          }`}
                          style={{ backgroundColor: color.value }}
                          onClick={() => handleColorSelection(color.value)}
                          disabled={loading}
                          title={color.name}
                        />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/dashboard/meeting-types')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Meeting Type'}
            </Button>
          </div>
        </div>
      </form>

      <UsernameModal
        open={showUsernameModal}
        onOpenChange={setShowUsernameModal}
        onSuccess={(u) => setUsername(u)}
      />
    </div>
  );
}
