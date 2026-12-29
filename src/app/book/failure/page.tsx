'use client';

import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function FailureContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('booking');

  return (
    <div className="w-full max-w-[540px] rounded-3xl border border-[#e8e2da] bg-white p-8 sm:p-12 text-center">
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#fff0ed] text-[#b42318]">
        <XCircle className="h-10 w-10" />
      </div>
      <p className="tws-eyebrow text-[#b42318] mb-2">Payment Incomplete</p>
      <h1 className="font-serif text-[36px] sm:text-[42px] font-medium leading-[1.12] text-[#1f2430]">
        We couldn’t complete payment.
      </h1>
      <p className="mt-4 text-[15px] leading-[24px] text-[#606875]">
        No worries — your booking enquiry was saved. You can try again or inspect its status in
        your account dashboard.
      </p>
      {bookingId && (
        <div className="mt-6 rounded-2xl border border-[#e8e2da] bg-[#faf7f2] p-4 text-[13px] text-[#606875]">
          Booking reference:{' '}
          <span className="font-mono font-semibold text-[#1f2430] break-all">{bookingId}</span>
        </div>
      )}
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/book"
          className="inline-flex h-11 items-center justify-center rounded-full bg-[#9f2b4e] px-7 text-[14px] font-medium text-white hover:bg-[#861f3e]"
        >
          Try again
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center justify-center rounded-full border border-[#e8e2da] px-7 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e]"
        >
          View my bookings
        </Link>
      </div>
    </div>
  );
}

export default function BookingFailurePage() {
  return (
    <div className="min-h-[75vh] bg-[#faf7f2] flex items-center justify-center py-16 px-5">
      <Suspense fallback={<div className="text-[14px] text-[#606875]">Loading…</div>}>
        <FailureContent />
      </Suspense>
    </div>
  );
}
