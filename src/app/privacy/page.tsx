import Link from 'next/link';

export const metadata = { title: 'Privacy Policy — TheWeddingSpace' };

export default function PrivacyPage() {
  const sections = [
    {
      title: '1. Information We Collect',
      body: 'We collect account details (name, email, phone), booking preferences, and enquiry messages solely to coordinate your wedding venue and service bookings.',
    },
    {
      title: '2. Payment Security',
      body: 'Payments are processed securely through Razorpay. We never store your raw card, UPI PIN, or bank credentials on our servers.',
    },
    {
      title: '3. Data Protection & Access',
      body: 'Customer accounts and booking histories are protected using Supabase authentication and row-level security policies so only you can view your private bookings.',
    },
    {
      title: '4. Contact Regarding Privacy',
      body: 'To request updates or deletion of your account information, reach out via our Contact page with the email address linked to your account.',
    },
  ];

  return (
    <div className="bg-[#faf7f2] min-h-[70vh]">
      <div className="mx-auto max-w-[820px] px-5 py-14 lg:py-20">
        <p className="tws-eyebrow mb-3 text-[#9f2b4e]">Legal</p>
        <h1 className="font-serif text-[40px] sm:text-[50px] font-medium leading-[1.1] text-[#1f2430]">
          Privacy Policy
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
