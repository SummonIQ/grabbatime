'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signIn } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { toast } from 'sonner';
import { track } from '@/lib/analytics';
import { LogoStacked } from '@/components/logo';

export default function SignInPage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    track('auth_sign_in_started', { method: 'email' });
    setLoading(true);

    const { error } = await signIn.email({
      email: formData.email,
      password: formData.password,
    });

    if (error) {
      track('auth_sign_in_failed', {
        method: 'email',
        code: (error as { code?: string } | null)?.code,
      });
      toast.error('Invalid email or password. Please try again.');
      console.error('Sign in error:', error);
      setLoading(false);
    } else {
      track('auth_sign_in_succeeded', { method: 'email' });
      toast.success('Signed in successfully!');
      // Use hard redirect to ensure session cookies are picked up
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <LogoStacked className="mb-6 h-24 w-auto" />
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>Sign in to your account to continue</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-violet-600 hover:underline dark:text-violet-400"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                disabled={loading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-muted-foreground text-sm">
            Don&apos;t have an account?{' '}
            <Link href="/sign-up" className="text-violet-600 hover:underline dark:text-violet-400">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
