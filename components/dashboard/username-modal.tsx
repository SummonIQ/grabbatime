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
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface UsernameModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (username: string) => void;
}

export function UsernameModal({ open, onOpenChange, onSuccess }: UsernameModalProps) {
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleaned = username.toLowerCase().replace(/[^a-z0-9-]/g, '');

  const handleSave = async () => {
    if (cleaned.length < 2) {
      setError('Must be at least 2 characters');
      return;
    }
    if (cleaned.length > 30) {
      setError('Must be 30 characters or less');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/user/booking-url', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleaned }),
      });

      if (!res.ok) {
        const text = await res.text();
        let errorMsg = 'Failed to reserve username';
        try { const data = JSON.parse(text); errorMsg = data.error || errorMsg; } catch {}
        setError(errorMsg);
        return;
      }

      toast.success('Username reserved!');
      onSuccess(cleaned);
      onOpenChange(false);
    } catch {
      setError('Failed to reserve username');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reserve your booking URL</AlertDialogTitle>
          <AlertDialogDescription>
            Choose a username for your public booking page. This will be part of your URL:
            grabbatime.com/<strong>{cleaned || 'your-name'}</strong>/meeting-slug
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-2">
            <Label htmlFor="reserve-username">Username</Label>
            <Input
              id="reserve-username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError(null);
              }}
              placeholder="e.g. steven"
              disabled={saving}
              autoFocus
            />
            {cleaned && cleaned !== username && (
              <p className="text-muted-foreground text-xs">
                Will be saved as: <span className="font-mono">{cleaned}</span>
              </p>
            )}
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>

          {cleaned.length >= 2 && (
            <p className="text-muted-foreground text-sm">
              Your booking pages will be at{' '}
              <span className="font-mono text-foreground">grabbatime.com/{cleaned}/</span>
            </p>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <Button onClick={handleSave} disabled={saving || cleaned.length < 2}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Reserve Username
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
