'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signUp } from '@/lib/auth-client';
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

export default function SignUpPage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    track('auth_sign_up_started', { method: 'email' });

    if (formData.password !== formData.confirmPassword) {
      track('auth_sign_up_validation_failed', {
        reason: 'password_mismatch',
        method: 'email',
      });
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      track('auth_sign_up_validation_failed', {
        reason: 'password_too_short',
        method: 'email',
      });
      toast.error('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    const { error } = await signUp.email({
      email: formData.email,
      password: formData.password,
      name: formData.name,
    });

    if (error) {
      track('auth_sign_up_failed', {
        method: 'email',
        code: (error as { code?: string } | null)?.code,
      });
      const errorMessage =
        error.code === 'USER_ALREADY_EXISTS'
          ? 'Email already exists'
          : 'Failed to create account. Please try again.';
      toast.error(errorMessage);
      console.error('Sign up error:', error);
      setLoading(false);
    } else {
      track('auth_sign_up_succeeded', { method: 'email' });
      // autoSignIn is enabled in auth config, so user is already logged in
      toast.success('Account created successfully!');
      // Use hard redirect to ensure session cookies are picked up
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <LogoStacked className="mb-6 h-24 w-auto" />
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
          <CardDescription>Enter your details to get started with GrabbaTime</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                disabled={loading}
              />
            </div>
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
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="At least 8 characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                disabled={loading}
                minLength={8}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                disabled={loading}
                minLength={8}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-muted-foreground text-sm">
            Already have an account?{' '}
            <Link href="/sign-in" className="text-violet-600 hover:underline dark:text-violet-400">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
