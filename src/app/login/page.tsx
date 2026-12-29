'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, CalendarCheck, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Welcome back!');
      const redirect = new URLSearchParams(window.location.search).get('redirect') || '/dashboard';
      router.push(redirect);
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] bg-[#faf7f2] py-12 px-5 lg:py-20">
      <div className="mx-auto grid max-w-[1040px] grid-cols-1 overflow-hidden rounded-3xl border border-[#e8e2da] bg-white lg:grid-cols-2">
        {/* Editorial Side */}
        <div className="hidden lg:flex flex-col justify-between bg-[#f6e6e1] p-12 border-r border-[#e8cdc4]">
          <div>
            <p className="tws-eyebrow text-[#856435] mb-3">Welcome Back</p>
            <h1 className="font-serif text-[42px] font-medium leading-[1.12] text-[#1f2430]">
              Continue planning your beautiful beginning.
            </h1>
            <p className="mt-4 text-[15px] leading-[24px] text-[#606875]">
              Access your saved venues, review upcoming bookings, and keep every detail in one calm place.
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
          <div className="mb-8">
            <p className="tws-eyebrow text-[#9f2b4e] mb-2">Customer Account</p>
            <h2 className="font-serif text-[34px] font-medium text-[#1f2430]">
              Sign in to your account
            </h2>
            <p className="mt-1.5 text-[14px] text-[#606875]">
              Enter your email and password to continue.
            </p>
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

            <button
              type="submit"
              disabled={loading}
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
