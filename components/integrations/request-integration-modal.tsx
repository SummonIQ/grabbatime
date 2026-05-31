'use client';

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function RequestIntegrationButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', email: '' });

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error('Please enter an integration name');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Integration Request',
          email: form.email || 'noreply@grabbatime.com',
          message: `Integration request: ${form.name}\n\n${form.description}`,
        }),
      });
      if (!res.ok) throw new Error('Failed to submit');
      toast.success('Request submitted! We\'ll look into it.');
      setOpen(false);
      setForm({ name: '', description: '', email: '' });
    } catch {
      toast.error('Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Request an Integration
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Request an Integration</AlertDialogTitle>
            <AlertDialogDescription>
              Don&apos;t see the integration you need? Tell us what you&apos;d like and we&apos;ll look into adding it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-2">
              <Label htmlFor="req-name">Integration name</Label>
              <Input
                id="req-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Salesforce, HubSpot, Calendly"
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="req-desc">How would you use it? <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Textarea
                id="req-desc"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description of your use case..."
                rows={3}
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="req-email">Your email <span className="text-muted-foreground font-normal">(optional, to notify you)</span></Label>
              <Input
                id="req-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@company.com"
                disabled={loading}
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
            <Button onClick={handleSubmit} disabled={loading || !form.name.trim()}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Request
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
