import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { HallCard } from '@/components/halls/HallCard';
import { HeroSearchBar } from '@/components/home/HeroSearchBar';
import { Building2, UtensilsCrossed, Sparkles, Camera, Star, ArrowRight } from 'lucide-react';

export default async function Home() {
  const supabase = await createClient();
  const { data: halls } = await supabase
    .from('halls')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true })
    .limit(3);

  const services = [
    {
      title: 'Venues',
      desc: 'Premium halls and lawns designed for your celebration.',
      href: '/halls',
      icon: Building2,
    },
    {
      title: 'Catering',
      desc: 'Multi-cuisine menus that bring every family together.',
      href: '/catering',
      icon: UtensilsCrossed,
    },
    {
      title: 'Decoration',
      desc: 'Floral and thematic styling, thoughtfully arranged.',
      href: '/decoration',
      icon: Sparkles,
    },
    {
      title: 'Photography',
      desc: 'Honest moments, captured with timeless grace.',
      href: '/photography',
      icon: Camera,
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Find a venue',
      desc: 'Explore spaces by location, guest capacity and daily rate.',
    },
    {
      num: '02',
      title: 'Pick your services',
      desc: 'Add catering, floral decoration and photography packages.',
    },
    {
      num: '03',
      title: 'Check your date',
      desc: 'Review real-time venue availability against your calendar.',
    },
    {
      num: '04',
      title: 'Book & celebrate',
      desc: 'Review your full breakdown and pay a secure advance online.',
    },
  ];

  const testimonials = [
    {
      quote: '“We could compare the hall and services without losing track of the little details.”',
      author: 'Priya & Arjun',
      city: 'Chittoor',
    },
    {
      quote: '“Clear packages helped us plan a celebration that genuinely felt like us.”',
      author: 'Meghana & Karthik',
      city: 'Tirupati',
    },
    {
      quote: '“One calm place to bring our venue, menu, and photography together at our own pace.”',
      author: 'Divya & Sai',
      city: 'Chittoor',
    },
  ];

  return (
    <div className="flex flex-col bg-[#faf7f2]">
      {/* Hero Section (Figma 25:1889) */}
      <section className="relative flex min-h-[600px] lg:min-h-[640px] flex-col justify-center overflow-hidden bg-[#1f2430]">
        <Image
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=85"
          alt="Elegant wedding venue decorated with flowers"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1f2430]/70 via-[#1f2430]/45 to-[#1f2430]/75" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start px-5 py-16 lg:px-[120px] lg:py-20">
          <p className="mb-4 text-[12px] font-medium uppercase tracking-[0.14em] text-white/85">
            Weddings, thoughtfully planned
          </p>
          <h1 className="max-w-[680px] font-serif text-[42px] sm:text-[52px] lg:text-[64px] font-medium leading-[1.08] tracking-[-0.015em] text-white">
            Find the Perfect Venue for Your Perfect Day
          </h1>
          <p className="mt-5 max-w-[540px] text-[16px] leading-[26px] text-white/90">
            Discover and book premium marriage halls, exquisite catering, stunning decoration,
            and professional photography — all in one place.
          </p>

          <div className="mt-10 w-full">
            <HeroSearchBar />
          </div>
        </div>
      </section>

      {/* Calm Value Strip */}
      <div className="border-b border-[#e8e2da] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-10 gap-y-2 px-5 py-4 text-[13px] text-[#606875] lg:px-[120px]">
          <span>Venues &amp; wedding services</span>
          <span className="hidden sm:inline text-[#e8e2da]">·</span>
          <span>Compare halls with clarity</span>
          <span className="hidden sm:inline text-[#e8e2da]">·</span>
          <span>Plan everything in one place</span>
        </div>
      </div>

      {/* Featured Venues */}
      <section className="mx-auto w-full max-w-[1440px] px-5 py-16 lg:px-[120px] lg:py-20">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-[34px] lg:text-[42px] font-medium leading-[1.15] text-[#1f2430]">
              Featured Venues
            </h2>
            <p className="mt-2 max-w-[540px] text-[15px] leading-[24px] text-[#606875]">
              Thoughtfully chosen spaces designed for unforgettable celebrations.
            </p>
          </div>
          <Link
            href="/halls"
            className="inline-flex h-10 items-center gap-1.5 self-start sm:self-auto rounded-full border border-[#e8e2da] bg-white px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
          >
            View all venues
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {halls && halls.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {halls.map((hall: any) => (
              <HallCard key={hall.id} hall={hall} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#e8e2da] bg-white p-12 text-center">
            <p className="text-[15px] text-[#606875]">
              Venues are being curated right now. Check back soon or explore our wedding services.
            </p>
          </div>
        )}
      </section>

      {/* Everything You Need */}
      <section className="border-y border-[#e8e2da] bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-16 lg:px-[120px] lg:py-20">
          <div className="mb-10">
            <h2 className="font-serif text-[34px] lg:text-[42px] font-medium leading-[1.15] text-[#1f2430]">
              Everything You Need
            </h2>
            <p className="mt-2 max-w-[540px] text-[15px] leading-[24px] text-[#606875]">
              Beautiful spaces, wonderful food, thoughtful details, and memories to keep.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Link
                  key={service.title}
                  href={service.href}
                  className="group flex flex-col rounded-2xl border border-[#e8e2da] bg-[#faf7f2]/50 p-6 transition-all duration-200 hover:bg-white hover:border-[#c9a66b] hover:shadow-[0_10px_28px_rgba(31,36,48,0.05)]"
                >
                  <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#e8e2da] bg-white text-[#1f2430] group-hover:border-[#9f2b4e] group-hover:text-[#9f2b4e] transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif text-[24px] font-medium text-[#1f2430]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[22px] text-[#606875] flex-1">
                    {service.desc}
                  </p>
                  <span className="mt-6 inline-flex h-9 w-fit items-center gap-1.5 rounded-full border border-[#e8e2da] bg-white px-4 text-[13px] font-medium text-[#1f2430] group-hover:border-[#9f2b4e] group-hover:text-[#9f2b4e] transition-colors">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto w-full max-w-[1440px] px-5 py-16 lg:px-[120px] lg:py-20">
        <div className="mb-12">
          <h2 className="font-serif text-[34px] lg:text-[42px] font-medium leading-[1.15] text-[#1f2430]">
            How It Works
          </h2>
          <p className="mt-2 text-[15px] leading-[24px] text-[#606875]">
            From the first idea to a day that feels entirely yours.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.num} className="space-y-3 border-t border-[#e8e2da] pt-6">
              <span className="font-serif text-[32px] font-medium leading-none text-[#856435]">
                {step.num}
              </span>
              <h3 className="text-[18px] font-semibold text-[#1f2430]">{step.title}</h3>
              <p className="text-[14px] leading-[22px] text-[#606875]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stories / Testimonials */}
      <section className="border-t border-[#e8e2da] bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-16 lg:px-[120px] lg:py-20">
          <div className="mb-10">
            <h2 className="font-serif text-[34px] lg:text-[42px] font-medium leading-[1.15] text-[#1f2430]">
              Little stories. Beautiful beginnings.
            </h2>
            <p className="mt-2 text-[15px] leading-[24px] text-[#606875]">
              Warm words from couples who planned their celebrations with us.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <article
                key={item.author}
                className="flex flex-col rounded-2xl border border-[#e8e2da] bg-[#faf7f2]/50 p-6"
              >
                <div className="mb-4 flex items-center gap-0.5 text-[#c9a66b]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="flex-1 text-[15px] leading-[24px] text-[#1f2430]">
                  {item.quote}
                </p>
                <div className="mt-6 border-t border-[#e8e2da] pt-4">
                  <p className="text-[13px] font-semibold text-[#1f2430]">{item.author}</p>
                  <p className="text-[12px] text-[#606875]">{item.city}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Blush CTA Band */}
      <section className="mx-auto w-full max-w-[1440px] px-5 py-16 lg:px-[120px] lg:py-20">
        <div className="rounded-3xl border border-[#e8cdc4] bg-[#f6e6e1] px-6 py-14 text-center lg:px-16 lg:py-20">
          <p className="tws-eyebrow mb-3 text-[#856435]">Your next chapter starts here</p>
          <h2 className="font-serif text-[34px] sm:text-[44px] font-medium leading-[1.15] text-[#1f2430]">
            Ready to plan your dream wedding?
          </h2>
          <p className="mx-auto mt-3 max-w-[460px] text-[15px] leading-[24px] text-[#606875]">
            Explore verified venues, compare transparent pricing, and reserve your celebration
            date with complete peace of mind.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/halls"
              className="inline-flex h-12 items-center justify-center rounded-full bg-[#9f2b4e] px-8 text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors"
            >
              Start booking now
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center rounded-full border border-[#e8cdc4] bg-white px-7 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
            >
              Talk to our team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
