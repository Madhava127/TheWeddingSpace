import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { PrintReceiptButton } from '@/components/booking/PrintReceiptButton';

export const metadata = {
  title: 'Booking Confirmed — TheWeddingSpace',
};

export default async function BookingSuccessPage(props: {
  searchParams: Promise<{ booking?: string }>;
}) {
  const searchParams = await props.searchParams;
  return (
    <div className="min-h-[75vh] bg-[#faf7f2] flex items-center justify-center py-16 px-5">
      <div className="w-full max-w-[540px] rounded-3xl border border-[#e8e2da] bg-white p-8 sm:p-12 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#edf5ef] text-[#3f7d5b]">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <p className="tws-eyebrow text-[#3f7d5b] mb-2">Confirmed</p>
        <h1 className="font-serif text-[38px] sm:text-[44px] font-medium leading-[1.12] text-[#1f2430]">
          Your celebration is reserved.
        </h1>
        <p className="mt-4 text-[15px] leading-[24px] text-[#606875]">
          Your advance payment has been verified successfully. You can review your booking details
          and receipt anytime from your account.
        </p>

        {searchParams.booking && (
          <div className="mt-7 rounded-2xl border border-[#e8e2da] bg-[#faf7f2] p-4 text-[13px] text-[#606875]">
            Booking reference:{' '}
            <span className="font-mono font-semibold text-[#1f2430] break-all">
              {searchParams.booking}
            </span>
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center no-print">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#9f2b4e] px-7 text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors"
          >
            View my bookings
          </Link>
          <PrintReceiptButton />
        </div>
      </div>
    </div>
  );
}
