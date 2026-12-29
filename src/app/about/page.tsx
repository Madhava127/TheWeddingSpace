import Link from 'next/link';
import { ShieldCheck, Sparkles, Receipt, HeartHandshake } from 'lucide-react';

export const metadata = {
  title: 'About — TheWeddingSpace',
  description: 'A calm, transparent way to plan your wedding venue and celebration services.',
};

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Verified Venues',
    desc: 'Every hall is reviewed for seating comfort, acoustics, parking, and guest experience.',
  },
  {
    icon: Receipt,
    title: 'Transparent Pricing',
    desc: 'Daily hall rent, per-plate catering, GST, and advance amounts are presented upfront.',
  },
  {
    icon: Sparkles,
    title: 'One-Stop Planning',
    desc: 'Bring together venue, catering, floral decoration, and photography in a single calm flow.',
  },
  {
    icon: HeartHandshake,
    title: 'Trusted Partners',
    desc: 'Dedicated chefs, decorators, and photographers committed to warm hospitality.',
  },
];

const STATS = [
  { value: '500+', label: 'Celebrations Hosted' },
  { value: '50+', label: 'Partner Venues' },
  { value: '10+', label: 'Cities Served' },
  { value: '4.9', label: 'Average Rating' },
];

export default function AboutPage() {
  return (
    <div className="bg-[#faf7f2]">
      <section className="border-b border-[#e8e2da] bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-16 lg:px-[120px] lg:py-24">
          <p className="tws-eyebrow mb-3 text-[#9f2b4e]">About TheWeddingSpace</p>
          <h1 className="max-w-[760px] font-serif text-[42px] sm:text-[56px] font-medium leading-[1.08] text-[#1f2430]">
            Making weddings feel calm, clear, and effortlessly yours.
          </h1>
          <p className="mt-5 max-w-[600px] text-[16px] leading-[26px] text-[#606875]">
            TheWeddingSpace brings marriage halls, catering menus, floral decoration, and wedding
            photography together into one thoughtful platform — built around clarity, trust, and
            genuinely joyful planning.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 lg:px-[120px] lg:py-20">
        <h2 className="font-serif text-[34px] lg:text-[42px] font-medium text-[#1f2430] mb-10">
          Why families choose us
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-[#e8e2da] bg-white p-6">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#e8e2da] bg-[#faf7f2] text-[#9f2b4e]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-[24px] font-medium text-[#1f2430] mb-2">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[22px] text-[#606875]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[#1f2430] text-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-5 py-16 md:grid-cols-4 lg:px-[120px]">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="font-serif text-[44px] sm:text-[52px] font-medium leading-none text-[#c9a66b]">
                {s.value}
              </div>
              <div className="mt-2 text-[12px] uppercase tracking-[0.12em] text-white/75">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 lg:px-[120px] lg:py-20">
        <div className="rounded-3xl border border-[#e8cdc4] bg-[#f6e6e1] px-6 py-14 text-center lg:px-16">
          <p className="tws-eyebrow mb-3 text-[#856435]">Start exploring</p>
          <h2 className="font-serif text-[34px] sm:text-[42px] font-medium text-[#1f2430]">
            Ready to find the right space?
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/halls"
              className="inline-flex h-12 items-center justify-center rounded-full bg-[#9f2b4e] px-8 text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors"
            >
              Explore Venues
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center rounded-full border border-[#e8cdc4] bg-white px-7 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
