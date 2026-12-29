import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Check, Clock } from 'lucide-react';

export const metadata = {
  title: 'Photography Packages — TheWeddingSpace',
  description: 'Capture every moment of your special day with our curated wedding photography packages.',
};

export default async function PhotographyPage() {
  const supabase = await createClient();
  const { data } = await supabase.from('photography_packages').select('*').eq('is_active', true);
  const packages = data || [];

  return (
    <div className="bg-[#faf7f2] min-h-[70vh]">
      <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-[120px] lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-[13px] text-[#606875]">
          <Link href="/" className="hover:text-[#9f2b4e]">Home</Link>
          <span>/</span>
          <span className="text-[#1f2430] font-medium">Photography</span>
        </nav>

        <div className="mb-12 max-w-[680px]">
          <p className="tws-eyebrow mb-3 text-[#9f2b4e]">Photography / Visual Stories</p>
          <h1 className="font-serif text-[40px] sm:text-[52px] font-medium leading-[1.1] text-[#1f2430]">
            Honest moments, thoughtfully captured.
          </h1>
          <p className="mt-4 text-[16px] leading-[26px] text-[#606875]">
            From candid rituals to cinematic wedding highlights, preserve every smile and detail
            with vetted photography teams.
          </p>
        </div>

        {packages.length === 0 ? (
          <div className="rounded-2xl border border-[#e8e2da] bg-white p-14 text-center">
            <p className="text-[15px] text-[#606875]">No photography packages available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg: any) => (
              <article
                key={pkg.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8e2da] bg-white transition-shadow duration-200 hover:shadow-[0_12px_32px_rgba(31,36,48,0.06)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f6e6e1]/50">
                  {pkg.cover_image ? (
                    <Image
                      src={pkg.cover_image}
                      alt={pkg.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#f6e6e1] to-[#faf7f2]">
                      <span className="font-serif text-[22px] text-[#856435]">Wedding Story</span>
                    </div>
                  )}
                  {pkg.duration_hours && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-[12px] font-medium text-[#1f2430] shadow-xs">
                      <Clock className="h-3.5 w-3.5 text-[#9f2b4e]" />
                      {pkg.duration_hours} hrs
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-serif text-[26px] font-medium leading-[32px] text-[#1f2430]">
                    {pkg.name}
                  </h2>
                  {pkg.description && (
                    <p className="mt-2 text-[14px] leading-[22px] text-[#606875] line-clamp-3">
                      {pkg.description}
                    </p>
                  )}

                  {Array.isArray(pkg.features) && pkg.features.length > 0 && (
                    <ul className="mt-4 space-y-2 border-t border-[#e8e2da] pt-4 text-[13px] text-[#1f2430] flex-1">
                      {pkg.features.map((f: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="h-4 w-4 shrink-0 mt-0.5 text-[#3f7d5b]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6 flex items-center justify-between border-t border-[#e8e2da] pt-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#606875]">Package</p>
                      <p className="text-[22px] font-semibold text-[#9f2b4e]">
                        ₹{Number(pkg.price || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Link
                      href="/book"
                      className="inline-flex h-10 items-center justify-center rounded-full bg-[#9f2b4e] px-5 text-[13px] font-medium text-white hover:bg-[#861f3e] transition-colors"
                    >
                      Add to booking
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
