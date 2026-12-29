import Link from 'next/link';

export const metadata = { title: 'Terms of Service — TheWeddingSpace' };

export default function TermsPage() {
  const sections = [
    {
      title: '1. Booking & Confirmation',
      body: 'A venue reservation is marked confirmed once the required advance payment is successfully verified via Razorpay. Dates remain open until payment verification completes.',
    },
    {
      title: '2. Pricing, GST & Advance Payments',
      body: 'All hall rentals, catering rates, decoration packages, photography services, and applicable GST are clearly shown in your booking summary prior to payment.',
    },
    {
      title: '3. Cancellations & Rescheduling',
      body: 'Cancellation and rescheduling policies depend on the selected venue and notice window. Contact our team with your booking ID to discuss adjustments.',
    },
    {
      title: '4. Event Conduct & Guest Capacity',
      body: 'Celebrations must remain within the listed minimum and maximum guest capacity for the reserved venue and comply with local sound and safety guidelines.',
    },
  ];

  return (
    <div className="bg-[#faf7f2] min-h-[70vh]">
      <div className="mx-auto max-w-[820px] px-5 py-14 lg:py-20">
        <p className="tws-eyebrow mb-3 text-[#9f2b4e]">Legal</p>
        <h1 className="font-serif text-[40px] sm:text-[50px] font-medium leading-[1.1] text-[#1f2430]">
          Terms of Service
        </h1>
        <p className="mt-3 text-[14px] text-[#606875]">Last updated: December 2026</p>

        <div className="mt-10 space-y-6 rounded-2xl border border-[#e8e2da] bg-white p-6 sm:p-10">
          {sections.map((s) => (
            <section key={s.title} className="space-y-2 border-b border-[#e8e2da] pb-6 last:border-b-0 last:pb-0">
              <h2 className="font-serif text-[26px] font-medium text-[#1f2430]">{s.title}</h2>
              <p className="text-[15px] leading-[25px] text-[#606875]">{s.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-8">
          <Link href="/" className="text-[14px] font-medium text-[#9f2b4e] hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
