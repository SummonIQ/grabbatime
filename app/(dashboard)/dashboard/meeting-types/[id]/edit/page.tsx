'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { track } from '@/lib/analytics';
import { buildBookingPath } from '@/lib/booking-links';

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

export default function EditMeetingTypePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [username, setUsername] = useState<string | null>(null);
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
    isActive: true,
  });

  useEffect(() => {
    const fetchMeetingType = async () => {
      try {
        const response = await fetch(`/api/meeting-types/${id}`);
        if (!response.ok) {
          if (response.status === 404) {
            toast.error('Meeting type not found');
            router.push('/dashboard/meeting-types');
            return;
          }
          throw new Error('Failed to fetch meeting type');
        }
        const data = await response.json();
        setFormData({
          name: data.name || '',
          description: data.description || '',
          duration: data.duration || 30,
          slug: data.slug || '',
          color: data.color || '#3b82f6',
          bufferBefore: data.bufferBefore || 0,
          bufferAfter: data.bufferAfter || 0,
          conferenceProvider: data.conferenceProvider || 'none',
          requirePayment: data.requirePayment ?? false,
          paymentAmount: data.paymentAmount ?? 1500,
          paymentCurrency: data.paymentCurrency || 'usd',
          isActive: data.isActive ?? true,
        });
      } catch (error) {
        track('meeting_type_fetch_failed', { meetingTypeId: id });
        toast.error('Failed to load meeting type');
        console.error('Error:', error);
      } finally {
        setFetching(false);
      }
    };

    fetchMeetingType();
  }, [id, router]);

  useEffect(() => {
    fetch('/api/user/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUsername(data?.username ?? null))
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`/api/meeting-types/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        track('meeting_type_update_failed', {
          meetingTypeId: id,
          status: response.status,
        });
        if (data.fieldErrors?.slug) {
          toast.error(data.fieldErrors.slug[0]);
        } else {
          toast.error(data.error || 'Failed to update meeting type');
        }
        return;
      }

      track('meeting_type_updated', {
        meetingTypeId: data.id ?? id,
        slug: data.slug,
        duration: data.duration,
        isActive: data.isActive,
      });

      toast.success('Meeting type updated successfully!');
      router.push('/dashboard/meeting-types');
    } catch (error) {
      track('meeting_type_update_failed', { meetingTypeId: id, status: 'exception' });
      toast.error('Failed to update meeting type');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
      </div>
    );
  }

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
          <h1 className="text-base font-medium">Edit Meeting Type</h1>
          <p className="text-muted-foreground text-sm">Update the details of your meeting type</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Basic Information</CardTitle>
              <CardDescription>The fundamental details about your meeting type</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="isActive">Active</Label>
                  <p className="text-muted-foreground text-sm">
                    When disabled, this meeting type won&apos;t be available for booking
                  </p>
                </div>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Meeting Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., 30-Minute Consultation"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug *</Label>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {username ? `/${username}/` : '/book/'}
                  </span>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: generateSlug(e.target.value) })
                    }
                    required
                    disabled={loading}
                  />
                </div>
                {formData.slug && (
                  <p className="text-muted-foreground text-xs">
                    <span className="text-foreground">
                      {buildBookingPath(formData.slug, username)}
                    </span>
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of this meeting type..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  disabled={loading}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Duration & Scheduling</CardTitle>
              <CardDescription>Configure how long meetings last and buffer times</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="duration">Duration *</Label>
                <Select
                  value={formData.duration.toString()}
                  onValueChange={(value) => setFormData({ ...formData, duration: parseInt(value) })}
                  disabled={loading}
                >
                  <SelectTrigger>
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="bufferBefore">Buffer Before (minutes)</Label>
                  <Input
                    id="bufferBefore"
                    type="number"
                    min="0"
                    value={formData.bufferBefore}
                    onChange={(e) =>
                      setFormData({ ...formData, bufferBefore: parseInt(e.target.value) || 0 })
                    }
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bufferAfter">Buffer After (minutes)</Label>
                  <Input
                    id="bufferAfter"
                    type="number"
                    min="0"
                    value={formData.bufferAfter}
                    onChange={(e) =>
                      setFormData({ ...formData, bufferAfter: parseInt(e.target.value) || 0 })
                    }
                    disabled={loading}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how this meeting type looks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="conferenceProvider">Meeting Location</Label>
                <Select
                  value={formData.conferenceProvider}
                  onValueChange={(value) => setFormData({ ...formData, conferenceProvider: value })}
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
                <p className="text-muted-foreground text-sm">
                  Google Meet requires a connected Google Calendar. Reconnect Google from
                  Integrations if links are not being created.
                </p>
              </div>

              <div className="space-y-4 rounded-2xl border border-border/60 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="requirePayment">Require payment</Label>
                    <p className="text-muted-foreground text-sm">
                      Paid bookings redirect guests to Stripe Checkout before confirmation.
                    </p>
                  </div>
                  <Switch
                    id="requirePayment"
                    checked={formData.requirePayment}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, requirePayment: checked })
                    }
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
                  before sharing paid booking links.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      className={`h-10 w-10 rounded-full border-2 ${
                        formData.color === color.value ? 'border-foreground' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color.value }}
                      onClick={() => setFormData({ ...formData, color: color.value })}
                      disabled={loading}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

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
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
