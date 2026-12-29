'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Star, Users, Heart } from 'lucide-react';
import { useEffect, useState } from 'react';

const SAVED_KEY = 'tws_saved_halls';

export function HallCard({ hall, layout = 'grid' }: { hall: any; layout?: 'grid' | 'list' }) {
  const coverImage =
    hall.cover_image ||
    (Array.isArray(hall.images) && hall.images[0]) ||
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80';
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const ids: string[] = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      setSaved(ids.includes(hall.id));
    } catch {
      // ignore storage errors
    }
  }, [hall.id]);

  const toggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const ids: string[] = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      const next = ids.includes(hall.id)
        ? ids.filter((id) => id !== hall.id)
        : [...ids, hall.id];
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      setSaved(next.includes(hall.id));
    } catch {
      // ignore
    }
  };

  const price = Number(hall.base_price ?? 0).toLocaleString('en-IN');
  const locationText = [hall.address, hall.city].filter(Boolean).join(', ') || hall.city || 'Chittoor';
  const capacityText = `${hall.capacity_min ?? 100}–${hall.capacity_max ?? 500} guests`;

  if (layout === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-[#e8e2da] bg-white transition-shadow duration-200 hover:shadow-[0_10px_30px_rgba(31,36,48,0.06)]">
        <Link href={`/halls/${hall.id}`} className="relative block sm:w-[300px] shrink-0 aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#f6e6e1]/40">
          <Image
            src={coverImage}
            alt={hall.name}
            fill
            sizes="(max-width: 640px) 100vw, 300px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <button
            type="button"
            onClick={toggleSave}
            aria-label={saved ? 'Remove from saved venues' : 'Save venue'}
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1f2430] backdrop-blur-sm hover:bg-white cursor-pointer"
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-[#9f2b4e] text-[#9f2b4e]' : ''}`} />
          </button>
        </Link>

        <div className="flex flex-1 flex-col justify-between p-6">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <Link href={`/halls/${hall.id}`}>
                <h3 className="font-serif text-[26px] font-medium leading-[32px] text-[#1f2430] group-hover:text-[#9f2b4e] transition-colors">
                  {hall.name}
                </h3>
              </Link>
              <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-[#1f2430]">
                <Star className="h-3.5 w-3.5 fill-[#c9a66b] text-[#c9a66b]" />
                {hall.rating ?? '4.8'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#606875]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#606875]" />
                {locationText}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#faf7f2] border border-[#e8e2da] px-2.5 py-0.5 text-[12px] text-[#1f2430]">
                <Users className="h-3.5 w-3.5 text-[#606875]" />
                {capacityText}
              </span>
            </div>

            {hall.description && (
              <p className="text-[14px] leading-[22px] text-[#606875] line-clamp-2">
                {hall.description}
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#e8e2da] pt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[22px] font-semibold text-[#9f2b4e]">₹{price}</span>
              <span className="text-[13px] text-[#606875]">/ day</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                href={`/halls/${hall.id}`}
                className="inline-flex h-10 items-center justify-center rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
              >
                View details
              </Link>
              <Link
                href={`/book?hall=${hall.id}`}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#9f2b4e] px-6 text-[13px] font-medium text-white hover:bg-[#861f3e] transition-colors"
              >
                Book Now
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8e2da] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(31,36,48,0.06)]">
      <Link href={`/halls/${hall.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#f6e6e1]/40">
        <Image
          src={coverImage}
          alt={hall.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <button
          type="button"
          onClick={toggleSave}
          aria-label={saved ? 'Remove from saved venues' : 'Save venue'}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1f2430] backdrop-blur-sm hover:bg-white transition-colors cursor-pointer"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-[#9f2b4e] text-[#9f2b4e]' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link href={`/halls/${hall.id}`}>
          <h3 className="font-serif text-[24px] font-medium leading-[30px] text-[#1f2430] group-hover:text-[#9f2b4e] transition-colors">
            {hall.name}
          </h3>
        </Link>

        <div className="mt-2.5 flex items-center gap-1.5 text-[13px] text-[#606875]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#606875]" />
          <span className="truncate">{hall.city || locationText}</span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8e2da] bg-[#faf7f2] px-2.5 py-0.5 text-[12px] text-[#1f2430]">
            <Users className="h-3.5 w-3.5 text-[#606875]" />
            {capacityText}
          </span>
        </div>

        <div className="mt-2.5 flex items-center gap-1 text-[13px] text-[#606875]">
          <Star className="h-3.5 w-3.5 fill-[#c9a66b] text-[#c9a66b]" />
          <span className="font-medium text-[#1f2430]">{hall.rating ?? '4.8'}</span>
          <span>· Verified venue</span>
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-3.5 flex items-baseline gap-1.5">
            <span className="text-[22px] font-semibold tracking-[-0.01em] text-[#9f2b4e]">
              ₹{price}
            </span>
            <span className="text-[13px] text-[#606875]">/ day</span>
          </div>

          <Link
            href={`/book?hall=${hall.id}`}
            className="flex h-11 w-full items-center justify-center rounded-full bg-[#9f2b4e] text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors"
          >
            Book Now
          </Link>
        </div>
      </div>
    </article>
  );
}
