'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, Receipt, CalendarDays } from 'lucide-react';
import { GoogleAuthButton } from '@/components/auth/GoogleAuthButton';
import { HCaptchaWidget } from '@/components/security/HCaptchaWidget';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      toast.error('Please complete the CAPTCHA verification before creating your account.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          captchaToken,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Unable to create account.');
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
      } else if (data.needsEmailConfirmation) {
        setConfirmationSent(true);
        toast.success('Account created! Please check your email to verify your address.');
      } else {
        toast.success('Account created successfully');
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      toast.error('Network error while creating your account. Please try again.');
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
              One calm place for your entire celebration.
            </h1>
            <p className="mt-4 text-[15px] leading-[24px] text-[#606875]">
              Create your free TheWeddingSpace account to reserve wedding halls, customise catering menus, and track every booking detail.
            </p>
          </div>
          <div className="space-y-4 pt-8 border-t border-[#e8cdc4]">
            <div className="flex items-center gap-3 text-[13px] text-[#1f2430]">
              <Heart className="h-4 w-4 text-[#9f2b4e]" />
              <span>Save favourite venues as you compare</span>
            </div>
            <div className="flex items-center gap-3 text-[13px] text-[#1f2430]">
              <CalendarDays className="h-4 w-4 text-[#9f2b4e]" />
              <span>Check real-time venue availability</span>
            </div>
            <div className="flex items-center gap-3 text-[13px] text-[#1f2430]">
              <Receipt className="h-4 w-4 text-[#9f2b4e]" />
              <span>Transparent GST &amp; advance breakdowns</span>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <p className="tws-eyebrow text-[#9f2b4e] mb-2">New Account</p>
            <h2 className="font-serif text-[34px] font-medium text-[#1f2430]">
              Create your account
            </h2>
            <p className="mt-1.5 text-[14px] text-[#606875]">
              Join TheWeddingSpace in seconds.
            </p>
          </div>

          {confirmationSent ? (
            <div className="rounded-2xl border border-[#d3e7d8] bg-[#edf5ef] p-6 text-[14px] text-[#3f7d5b]">
              <p className="font-semibold mb-1">Verify your email</p>
              <p>
                We sent a confirmation link to <strong>{email}</strong>. Once verified, you can
                sign in to manage your bookings.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-[#9f2b4e] px-6 text-[13px] font-medium text-white"
              >
                Go to sign in
              </Link>
            </div>
          ) : (
            <>
              <GoogleAuthButton redirectTo="/dashboard" label="Continue with Google" />

              <div className="my-6 flex items-center gap-3 text-[12px] text-[#606875]">
                <span className="h-px flex-1 bg-[#e8e2da]" />
                <span>or register with email</span>
                <span className="h-px flex-1 bg-[#e8e2da]" />
              </div>

              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label htmlFor="signup-name" className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    placeholder="Priya Reddy"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="tws-input h-12 w-full px-4 text-[14px]"
                  />
                </div>

                <div>
                  <label htmlFor="signup-email" className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Email address
                  </label>
                  <input
                    id="signup-email"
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
                  <label htmlFor="signup-password" className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Password
                  </label>
                  <input
                    id="signup-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Minimum 6 characters"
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
                  {loading ? 'Creating account...' : 'Create account'}
                </button>
              </form>
            </>
          )}

          <p className="mt-8 text-center text-[14px] text-[#606875]">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-[#9f2b4e] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
