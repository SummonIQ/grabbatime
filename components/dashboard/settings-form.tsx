'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { signOut } from '@/lib/auth-client';
import { toast } from 'sonner';
import { Loader2 as Spinner } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { authClient } from '@/lib/auth-client';
import { QRCodeSVG } from 'qrcode.react';

type SettingsSection = 'account' | 'notifications';

interface SettingsFormProps {
  section: SettingsSection;
  initialName: string;
  initialEmail: string;
  initialUsername: string;
  initialBookingPrefix: string;
  initialNotifications: {
    emailBookings: boolean;
    emailReminders: boolean;
    emailCancellations: boolean;
    emailIntegrationErrors: boolean;
  };
}

export function SettingsForm({
  section,
  initialName,
  initialEmail,
  initialUsername,
  initialBookingPrefix,
  initialNotifications,
}: SettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    name: initialName,
    email: initialEmail,
  });
  const [urlData, setUrlData] = useState({
    username: initialUsername,
  });
  const [savingUrl, setSavingUrl] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showTwoFactorSetup, setShowTwoFactorSetup] = useState(false);
  const [totpUri, setTotpUri] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [showDisableTwoFactor, setShowDisableTwoFactor] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setChangingPassword(true);
    try {
      const response = await fetch('/api/user/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordForm),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to change password');
      }

      toast.success('Password changed successfully');
      setShowPasswordDialog(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleEnableTwoFactor = async () => {
    setTwoFactorLoading(true);
    try {
      const res = await authClient.twoFactor.enable({
        password: passwordForm.currentPassword || '',
      });
      if (res.error) {
        toast.error(res.error.message || 'Failed to enable 2FA');
        return;
      }
      setTotpUri(res.data?.totpURI ?? null);
      setBackupCodes(res.data?.backupCodes ?? []);
      setShowTwoFactorSetup(true);
    } catch {
      toast.error('Failed to start 2FA setup');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleVerifyTwoFactor = async () => {
    setTwoFactorLoading(true);
    try {
      const res = await authClient.twoFactor.verifyTotp({ code: twoFactorCode });
      if (res.error) {
        toast.error(res.error.message || 'Invalid code');
        return;
      }
      setTwoFactorEnabled(true);
      setShowTwoFactorSetup(false);
      setTwoFactorCode('');
      toast.success('Two-factor authentication enabled');
    } catch {
      toast.error('Failed to verify code');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleDisableTwoFactor = async () => {
    setTwoFactorLoading(true);
    try {
      const res = await authClient.twoFactor.disable({ password: disablePassword });
      if (res.error) {
        toast.error(res.error.message || 'Failed to disable 2FA');
        return;
      }
      setTwoFactorEnabled(false);
      setShowDisableTwoFactor(false);
      setDisablePassword('');
      toast.success('Two-factor authentication disabled');
    } catch {
      toast.error('Failed to disable 2FA');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const response = await fetch('/api/user/account', {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete account');
      }

      toast.success('Account deleted successfully');
      await signOut();
      window.location.href = '/';
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete account');
      setDeleting(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profileData.name }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update profile');
      }

      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateNotifications = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/user/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notifyBookings: notifications.emailBookings,
          notifyReminders: notifications.emailReminders,
          notifyCancellations: notifications.emailCancellations,
          notifyIntegrationErrors: notifications.emailIntegrationErrors,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update preferences');
      }

      toast.success('Notification preferences updated!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUrl = async () => {
    if (!urlData.username.trim()) {
      toast.error('Username is required');
      return;
    }
    setSavingUrl(true);
    try {
      const response = await fetch('/api/user/booking-url', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: urlData.username }),
      });
      if (!response.ok) {
        const text = await response.text();
        let errorMsg = 'Failed to update booking URL';
        try { const data = JSON.parse(text); errorMsg = data.error || errorMsg; } catch {}
        throw new Error(errorMsg);
      }
      toast.success('Booking URL updated!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update booking URL');
    } finally {
      setSavingUrl(false);
    }
  };

  return (
    <>
      {section === 'account' ? (
        <div className="space-y-5 grid grid-cols-2 gap-6">
          <div>
            <div className="mb-3">
              <h3 className="text-sm font-medium">Profile Information</h3>
            </div>
            <div className="rounded-xl border border-border/50 p-5 ">
              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      disabled={loading}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      disabled
                      className="bg-muted w-full"
                    />
                    <p className="text-muted-foreground text-xs">Email cannot be changed</p>
                  </div>
                </div>
                <Button size="sm" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </div>
          </div>

          <div>
            <div className="mb-3">
              <h3 className="text-sm font-medium">Security</h3>
            </div>
            <div className="rounded-xl border">
              <div className="p-4">
                <h4 className="mb-2 text-sm font-medium">Password</h4>
                <p className="text-muted-foreground mb-4 text-sm">
                  Change your password to keep your account secure
                </p>
                <Button variant="outline" size="sm" onClick={() => setShowPasswordDialog(true)}>
                  Change Password
                </Button>
              </div>
              <Separator className="bg-border" />
              <div className="p-4">
                <h4 className="mb-2 text-sm font-medium">Two-Factor Authentication</h4>
                <p className="text-muted-foreground mb-4 text-sm">
                  {twoFactorEnabled
                    ? 'Your account is protected with two-factor authentication.'
                    : 'Add an extra layer of security to your account'}
                </p>
                {showTwoFactorSetup ? (
                  <div className="space-y-4">
                    {totpUri && (
                      <div className="flex flex-col items-start gap-3">
                        <p className="text-sm">Scan this QR code with your authenticator app:</p>
                        <div className="rounded-lg bg-white p-3">
                          <QRCodeSVG value={totpUri} size={160} />
                        </div>
                      </div>
                    )}
                    {backupCodes.length > 0 && (
                      <div>
                        <p className="mb-2 text-sm font-medium">Backup codes (save these somewhere safe):</p>
                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-3 font-mono text-xs">
                          {backupCodes.map((code, i) => (
                            <span key={i}>{code}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label htmlFor="twoFactorCode">Enter the 6-digit code from your app</Label>
                      <div className="flex gap-2">
                        <Input
                          id="twoFactorCode"
                          value={twoFactorCode}
                          onChange={(e) => setTwoFactorCode(e.target.value)}
                          placeholder="123456"
                          maxLength={6}
                          className="w-32 font-mono"
                          disabled={twoFactorLoading}
                        />
                        <Button onClick={handleVerifyTwoFactor} disabled={twoFactorLoading || twoFactorCode.length !== 6}>
                          {twoFactorLoading && <Spinner className="h-4 w-4 animate-spin" />}
                          Verify
                        </Button>
                        <Button variant="ghost" onClick={() => setShowTwoFactorSetup(false)} disabled={twoFactorLoading}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : showDisableTwoFactor ? (
                  <div className="space-y-2">
                    <Label htmlFor="disablePassword">Enter your password to disable 2FA</Label>
                    <div className="flex gap-2">
                      <Input
                        id="disablePassword"
                        type="password"
                        value={disablePassword}
                        onChange={(e) => setDisablePassword(e.target.value)}
                        disabled={twoFactorLoading}
                        className="w-48"
                      />
                      <Button variant="destructive" onClick={handleDisableTwoFactor} disabled={twoFactorLoading || !disablePassword}>
                        {twoFactorLoading && <Spinner className="h-4 w-4 animate-spin" />}
                        Disable
                      </Button>
                      <Button variant="ghost" onClick={() => { setShowDisableTwoFactor(false); setDisablePassword(''); }}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : twoFactorEnabled ? (
                  <Button variant="outline" size="sm" onClick={() => setShowDisableTwoFactor(true)}>
                    Disable 2FA
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={handleEnableTwoFactor} disabled={twoFactorLoading}>
                    {twoFactorLoading && <Spinner className="h-4 w-4 animate-spin" />}
                    Enable 2FA
                  </Button>
                )}
              </div>
            </div>
          </div>
          <div className="col-span-2">
            <div className="mb-3">
              <h3 className="text-sm font-medium">Booking URL</h3>
            </div>
            <div className="rounded-xl border border-border/50 p-5 space-y-4">
              <p className="text-muted-foreground text-sm">
                Reserve a username for your public booking pages.
              </p>
              <div className="flex items-end gap-2">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm whitespace-nowrap">grabbatime.com/</span>
                    <Input
                      id="username"
                      className="w-[180px]"
                      placeholder="e.g. steven"
                      value={urlData.username}
                      onChange={(e) =>
                        setUrlData({ ...urlData, username: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })
                      }
                    />
                  </div>
                </div>
              </div>
              {urlData.username && (
                <p className="text-xs text-muted-foreground">
                  Your meetings will be at: grabbatime.com/<span className="text-foreground">{urlData.username}</span>/meeting-slug
                </p>
              )}
              <Button size="sm" onClick={handleUpdateUrl} disabled={savingUrl}>
                {savingUrl ? 'Saving...' : 'Save URL'}
              </Button>
            </div>
          </div>

 <div className="col-span-2">
            <h3 className="text-destructive mb-3 font-medium">Danger Zone</h3>
            <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
              <h4 className="mb-2 text-sm font-medium">Delete Account</h4>
              <p className="text-muted-foreground mb-4 text-sm">
                Permanently delete your account and all associated data
              </p>
              <Button variant="destructive" size="sm" onClick={() => setShowDeleteDialog(true)}>
                Delete Account
              </Button>
            </div>
        
         </div>
         
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <div className="mb-3">
              <h3 className="text-sm font-medium">Email Notifications</h3>
            </div>
            <div className="space-y-4">
              <div className="rounded-xl border">
                <div className="flex items-start justify-between gap-4 p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="emailBookings">New Bookings</Label>
                    <p className="text-muted-foreground text-sm">
                      Get notified when someone books a meeting with you
                    </p>
                  </div>
                  <Switch
                    id="emailBookings"
                    checked={notifications.emailBookings}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, emailBookings: checked })
                    }
                    disabled={loading}
                  />
                </div>
                <Separator className="bg-border" />
                <div className="flex items-start justify-between gap-4 p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="emailReminders">Meeting Reminders</Label>
                    <p className="text-muted-foreground text-sm">Get reminded about upcoming meetings</p>
                  </div>
                  <Switch
                    id="emailReminders"
                    checked={notifications.emailReminders}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, emailReminders: checked })
                    }
                    disabled={loading}
                  />
                </div>
                <Separator className="bg-border" />
                <div className="flex items-start justify-between gap-4 p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="emailCancellations">Cancellations</Label>
                    <p className="text-muted-foreground text-sm">
                      Get notified when meetings are cancelled or rescheduled
                    </p>
                  </div>
                  <Switch
                    id="emailCancellations"
                    checked={notifications.emailCancellations}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, emailCancellations: checked })
                    }
                    disabled={loading}
                  />
                </div>
                <Separator className="bg-border" />
                <div className="flex items-start justify-between gap-4 p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="emailIntegrationErrors">Integration errors</Label>
                    <p className="text-muted-foreground text-sm">
                      Get notified when a connected integration needs attention (e.g. calendar sync fails)
                    </p>
                  </div>
                  <Switch
                    id="emailIntegrationErrors"
                    checked={notifications.emailIntegrationErrors}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, emailIntegrationErrors: checked })
                    }
                    disabled={loading}
                  />
                </div>
              </div>
              <Button size="sm" onClick={handleUpdateNotifications} disabled={loading}>
                {loading ? 'Saving...' : 'Save Preferences'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your account and remove all
              your data including meeting types, bookings, and availability settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Deleting...' : 'Delete Account'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Password Change Dialog */}
      <AlertDialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change Password</AlertDialogTitle>
            <AlertDialogDescription>
              Enter your current password and choose a new one.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                }
                disabled={changingPassword}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                disabled={changingPassword}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                }
                disabled={changingPassword}
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={changingPassword}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleChangePassword} disabled={changingPassword}>
              {changingPassword ? 'Changing...' : 'Change Password'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
