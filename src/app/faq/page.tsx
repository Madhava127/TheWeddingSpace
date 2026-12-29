import Link from 'next/link';

export const metadata = { title: 'FAQ — TheWeddingSpace' };

const FAQS = [
  {
    q: 'How do I confirm my wedding date?',
    a: 'Select your venue, date, and services in the booking flow, review the transparent price breakdown, and complete the advance payment securely via Razorpay.',
  },
  {
    q: 'Can I customise the catering menu?',
    a: 'Yes. During the Services step of booking, answer “Do you need any menu customisation?” to tailor individual vegetarian or non-vegetarian dishes to your guest count.',
  },
  {
    q: 'When is the remaining balance due?',
    a: 'Your booking summary clearly separates the advance payable online from the remaining balance, which can be settled with the venue prior to your event date.',
  },
  {
    q: 'Are decoration and photography mandatory?',
    a: 'No. Both decoration and photography packages are optional add-ons that you can include during booking or browse beforehand.',
  },
  {
    q: 'Where can I view my booking confirmation?',
    a: 'Once logged in, visit your Account / My Bookings dashboard to inspect all upcoming and past bookings, statuses, and payment amounts.',
  },
];

export default function FAQPage() {
  return (
    <div className="bg-[#faf7f2] min-h-[70vh]">
      <div className="mx-auto max-w-[820px] px-5 py-14 lg:py-20">
        <p className="tws-eyebrow mb-3 text-[#9f2b4e]">Help Center</p>
        <h1 className="font-serif text-[40px] sm:text-[50px] font-medium leading-[1.1] text-[#1f2430]">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-[15px] text-[#606875]">
          Clear answers on venues, menus, booking steps, and payments.
        </p>

        <div className="mt-10 space-y-4">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-[#e8e2da] bg-white p-6 open:border-[#c9a66b]"
            >
              <summary className="cursor-pointer list-none font-serif text-[22px] font-medium text-[#1f2430] flex items-center justify-between gap-4">
                <span>{item.q}</span>
                <span className="text-[#9f2b4e] text-[20px] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[14px] leading-[23px] text-[#606875]">{item.a}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-[#e8cdc4] bg-[#f6e6e1] p-6 text-center">
          <p className="text-[15px] text-[#1f2430]">Still have a question?</p>
          <Link
            href="/contact"
            className="mt-3 inline-flex h-10 items-center justify-center rounded-full bg-[#9f2b4e] px-6 text-[13px] font-medium text-white hover:bg-[#861f3e]"
          >
            Send us a message
          </Link>
        </div>
      </div>
    </div>
  );
}
