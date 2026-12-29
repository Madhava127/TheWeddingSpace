import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { HallGallery } from '@/components/halls/HallGallery';
import { HallReserveCard } from '@/components/halls/HallReserveCard';
import { MapPin, Users, Star, CheckCircle2, ArrowRight } from 'lucide-react';

export default async function HallDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: hall }, { data: blockedRows }, { data: decoSample }, { data: photoSample }] =
    await Promise.all([
      supabase.from('halls').select('*').eq('id', id).single(),
      supabase.from('hall_blocked_dates').select('blocked_date').eq('hall_id', id),
      supabase.from('decoration_packages').select('price').eq('is_active', true).order('price').limit(1),
      supabase.from('photography_packages').select('price').eq('is_active', true).order('price').limit(1),
    ]);

  if (!hall) {
    notFound();
  }

  const images: string[] =
    Array.isArray(hall.images) && hall.images.length > 0
      ? hall.images
      : hall.cover_image
      ? [hall.cover_image]
      : [];

  const blockedDates = (blockedRows || []).map((r: any) => r.blocked_date);
  const fullAddress = [hall.address, hall.city, hall.state, hall.pincode].filter(Boolean).join(', ');
  const vegStart = Number(hall.price_per_plate_veg || 0);
  const decoStart = Number(decoSample?.[0]?.price || 0);
  const photoStart = Number(photoSample?.[0]?.price || 0);

  return (
    <div className="bg-[#faf7f2]">
      <div className="mx-auto max-w-[1440px] px-5 py-8 lg:px-[120px] lg:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-[13px] text-[#606875]">
          <Link href="/" className="hover:text-[#9f2b4e]">Home</Link>
          <span>/</span>
          <Link href="/halls" className="hover:text-[#9f2b4e]">Halls</Link>
          <span>/</span>
          <span className="text-[#1f2430] font-medium">{hall.name}</span>
        </nav>

        {/* Title & Meta */}
        <div className="mb-6">
          <h1 className="font-serif text-[36px] sm:text-[48px] font-medium leading-[1.12] text-[#1f2430]">
            {hall.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-[#606875]">
            <span className="inline-flex items-center gap-1.5 text-[#1f2430] font-medium">
              <Star className="h-4 w-4 fill-[#c9a66b] text-[#c9a66b]" />
              {hall.rating ?? '4.8'} / 5
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#9f2b4e]" />
              {hall.city}{hall.state ? `, ${hall.state}` : ''}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#9f2b4e]" />
              {hall.capacity_min ?? 100}–{hall.capacity_max ?? 500} guests
            </span>
          </div>
        </div>

        {/* Gallery */}
        <HallGallery images={images} hallName={hall.name} />

        {/* Two-column Content + Sticky Reserve Card */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-10">
            <section>
              <h2 className="font-serif text-[32px] font-medium text-[#1f2430]">
                Room for every meaningful moment
              </h2>
              <p className="mt-3 text-[16px] leading-[26px] text-[#606875]">
                {hall.description ||
                  'A warm, thoughtfully planned wedding venue ready to host your ceremony, dining, and celebration with comfort.'}
              </p>
            </section>

            {/* Amenities */}
            {Array.isArray(hall.amenities) && hall.amenities.length > 0 && (
              <section>
                <h3 className="font-serif text-[26px] font-medium text-[#1f2430] mb-4">
                  Capacity &amp; amenities
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {hall.amenities.map((amenity: string, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 rounded-xl border border-[#e8e2da] bg-white px-4 py-3 text-[14px] text-[#1f2430]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3f7d5b]" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Location Card */}
            <section className="rounded-2xl border border-[#e8e2da] bg-white p-6">
              <h3 className="font-sans text-[18px] font-semibold text-[#1f2430] mb-2">
                Find the venue
              </h3>
              <p className="text-[14px] leading-[22px] text-[#606875] flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 mt-1 text-[#9f2b4e]" />
                <span>{fullAddress || 'Address available upon booking confirmation.'}</span>
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress || hall.name)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
              >
                Open in Google Maps
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </section>

            {/* Rental Info */}
            <section className="border-t border-[#e8e2da] pt-8">
              <h3 className="font-serif text-[26px] font-medium text-[#1f2430] mb-2">
                Rental &amp; what is included
              </h3>
              <p className="text-[15px] leading-[24px] text-[#606875]">
                ₹{Number(hall.base_price ?? 0).toLocaleString('en-IN')} per day · Main hall rental,
                ceremony stage space, standard lighting, and seating capacity for{' '}
                {hall.capacity_min ?? 100}–{hall.capacity_max ?? 500} guests. Catering, floral
                decoration, and photography are optional additions you can configure in the next step.
              </p>
            </section>

            {/* Make the day your own */}
            <section className="space-y-4">
              <h2 className="font-serif text-[32px] font-medium text-[#1f2430]">
                Make the day your own
              </h2>
              <div className="space-y-3">
                <Link
                  href="/catering"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#e8e2da] bg-white p-5 hover:border-[#c9a66b] transition-colors"
                >
                  <div>
                    <h4 className="font-serif text-[22px] font-medium text-[#1f2430]">
                      Catering{vegStart > 0 ? ` · from ₹${vegStart.toLocaleString('en-IN')} / plate` : ''}
                    </h4>
                    <p className="text-[13px] text-[#606875]">
                      Vegetarian &amp; non-vegetarian menus with customisable selections.
                    </p>
                  </div>
                  <span className="inline-flex h-9 w-fit items-center rounded-full border border-[#e8e2da] px-4 text-[13px] font-medium text-[#1f2430]">
                    Explore Catering
                  </span>
                </Link>

                <Link
                  href="/decoration"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#e8e2da] bg-white p-5 hover:border-[#c9a66b] transition-colors"
                >
                  <div>
                    <h4 className="font-serif text-[22px] font-medium text-[#1f2430]">
                      Decoration{decoStart > 0 ? ` · from ₹${decoStart.toLocaleString('en-IN')}` : ''}
                    </h4>
                    <p className="text-[13px] text-[#606875]">
                      Curated floral mandaps, stage styling, lighting and setup.
                    </p>
                  </div>
                  <span className="inline-flex h-9 w-fit items-center rounded-full border border-[#e8e2da] px-4 text-[13px] font-medium text-[#1f2430]">
                    Explore Decoration
                  </span>
                </Link>

                <Link
                  href="/photography"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#e8e2da] bg-white p-5 hover:border-[#c9a66b] transition-colors"
                >
                  <div>
                    <h4 className="font-serif text-[22px] font-medium text-[#1f2430]">
                      Photography{photoStart > 0 ? ` · from ₹${photoStart.toLocaleString('en-IN')}` : ''}
                    </h4>
                    <p className="text-[13px] text-[#606875]">
                      Candid wedding storytelling, cinematic reels and full-day coverage.
                    </p>
                  </div>
                  <span className="inline-flex h-9 w-fit items-center rounded-full border border-[#e8e2da] px-4 text-[13px] font-medium text-[#1f2430]">
                    Explore Photography
                  </span>
                </Link>
              </div>
            </section>
          </div>

          <HallReserveCard hall={hall} blockedDates={blockedDates} />
        </div>
      </div>
    </div>
  );
}
