'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HCaptchaWidget } from '@/components/security/HCaptchaWidget';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (!captchaToken) {
      setError('Please complete the CAPTCHA verification before continuing.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, captchaToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send reset link.');
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
      } else {
        setMessage('Check your email inbox for a password reset link.');
        setEmail('');
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
      }
    } catch {
      setError('Network error. Please try again.');
      setCaptchaToken('');
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[75vh] bg-[#faf7f2] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-[460px] rounded-3xl border border-[#e8e2da] bg-white p-8 sm:p-10">
        <p className="tws-eyebrow text-[#9f2b4e] mb-2">TheWeddingSpace</p>
        <h1 className="font-serif text-[34px] font-medium text-[#1f2430]">
          Reset your password
        </h1>
        <p className="mt-2 text-[14px] leading-[22px] text-[#606875] mb-6">
          Enter the email associated with your account and we’ll send you a reset link.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="tws-input h-12 w-full px-4 text-[14px]"
            />
          </div>

          <HCaptchaWidget
            onVerify={(tok) => {
              setCaptchaToken(tok);
              setError('');
            }}
            onExpire={() => setCaptchaToken('')}
            onError={() => {
              setCaptchaToken('');
              setError('CAPTCHA verification failed. Please try again.');
            }}
            resetKey={captchaResetKey}
          />

          {error && (
            <div className="rounded-xl border border-[#f6d0c9] bg-[#fff0ed] p-3 text-[13px] text-[#b42318]">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-xl border border-[#d3e7d8] bg-[#edf5ef] p-3 text-[13px] text-[#3f7d5b]">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !captchaToken}
            className="flex h-12 w-full items-center justify-center rounded-full bg-[#9f2b4e] text-[14px] font-medium text-white hover:bg-[#861f3e] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>

        <p className="mt-6 text-center text-[14px] text-[#606875]">
          Remembered your password?{' '}
          <Link href="/login" className="font-medium text-[#9f2b4e] hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
