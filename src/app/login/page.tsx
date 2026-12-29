'use client';

import { Suspense, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, CalendarCheck, Sparkles } from 'lucide-react';
import { GoogleAuthButton } from '@/components/auth/GoogleAuthButton';
import { HCaptchaWidget } from '@/components/security/HCaptchaWidget';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [oauthError, setOauthError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectTo = searchParams.get('redirect') || '/dashboard';

  useEffect(() => {
    const err = searchParams.get('error');
    if (err) {
      setOauthError(err);
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      toast.error('Please complete the CAPTCHA verification before signing in.');
      return;
    }

    setLoading(true);
    setOauthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, captchaToken }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Unable to sign in.');
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
      } else {
        toast.success('Welcome back!');
        const safeRedirect =
          redirectTo.startsWith('/') && !redirectTo.startsWith('//')
            ? redirectTo
            : '/dashboard';
        router.push(safeRedirect);
        router.refresh();
      }
    } catch {
      toast.error('Network error while signing in. Please try again.');
      setCaptchaToken('');
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#faf7f2] py-12 px-5 lg:py-20">
      <div className="mx-auto grid max-w-[1040px] grid-cols-1 overflow-hidden rounded-3xl border border-[#e8e2da] bg-white lg:grid-cols-2">
        {/* Editorial Side */}
        <div className="hidden lg:flex flex-col justify-between bg-[#f6e6e1] p-12 border-r border-[#e8cdc4]">
          <div>
            <p className="tws-eyebrow text-[#856435] mb-3">TheWeddingSpace</p>
            <h1 className="font-serif text-[42px] font-medium leading-[1.12] text-[#1f2430]">
              Continue planning your beautiful beginning.
            </h1>
            <p className="mt-4 text-[15px] leading-[24px] text-[#606875]">
              Access your saved venues, review upcoming bookings, and manage every celebration detail on TheWeddingSpace.
            </p>
          </div>
          <div className="space-y-4 pt-8 border-t border-[#e8cdc4]">
            <div className="flex items-center gap-3 text-[13px] text-[#1f2430]">
              <CalendarCheck className="h-4 w-4 text-[#9f2b4e]" />
              <span>Track confirmed dates &amp; booking status</span>
            </div>
            <div className="flex items-center gap-3 text-[13px] text-[#1f2430]">
              <Sparkles className="h-4 w-4 text-[#9f2b4e]" />
              <span>Customise catering, decor &amp; photography</span>
            </div>
            <div className="flex items-center gap-3 text-[13px] text-[#1f2430]">
              <ShieldCheck className="h-4 w-4 text-[#9f2b4e]" />
              <span>Protected checkout powered by Razorpay</span>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <p className="tws-eyebrow text-[#9f2b4e] mb-2">TheWeddingSpace Account</p>
            <h2 className="font-serif text-[34px] font-medium text-[#1f2430]">
              Sign in to your account
            </h2>
            <p className="mt-1.5 text-[14px] text-[#606875]">
              Use Google or your email and password to continue.
            </p>
          </div>

          {oauthError && (
            <div className="mb-5 rounded-xl border border-[#f6d0c9] bg-[#fff0ed] px-4 py-3 text-[13px] text-[#b42318]">
              {oauthError}
            </div>
          )}

          <GoogleAuthButton redirectTo={redirectTo} label="Continue with Google" />

          <div className="my-6 flex items-center gap-3 text-[12px] text-[#606875]">
            <span className="h-px flex-1 bg-[#e8e2da]" />
            <span>or sign in with email</span>
            <span className="h-px flex-1 bg-[#e8e2da]" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="tws-input h-12 w-full px-4 text-[14px]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-[13px] font-medium text-[#1f2430]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[12px] font-medium text-[#9f2b4e] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="tws-input h-12 w-full px-4 text-[14px]"
              />
            </div>

            <div className="pt-1">
              <HCaptchaWidget
                onVerify={(tok) => setCaptchaToken(tok)}
                onExpire={() => setCaptchaToken('')}
                onError={() => {
                  setCaptchaToken('');
                  toast.error('CAPTCHA verification error. Please try again.');
                }}
                resetKey={captchaResetKey}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !captchaToken}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-full bg-[#9f2b4e] text-[14px] font-medium text-white hover:bg-[#861f3e] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-8 text-center text-[14px] text-[#606875]">
            Don’t have an account?{' '}
            <Link href="/signup" className="font-medium text-[#9f2b4e] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[75vh] bg-[#faf7f2]" />}>
      <LoginForm />
    </Suspense>
  );
}
