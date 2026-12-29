'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, Images } from 'lucide-react';

export function HallGallery({ images, hallName = 'Venue' }: { images: string[]; hallName?: string }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') setSelectedIndex((prev) => (prev! < images.length - 1 ? prev! + 1 : 0));
      if (e.key === 'ArrowLeft') setSelectedIndex((prev) => (prev! > 0 ? prev! - 1 : images.length - 1));
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedIndex, images.length]);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className="space-y-3">
        {images.length === 1 ? (
          <button
            type="button"
            onClick={() => setSelectedIndex(0)}
            className="relative block w-full aspect-[16/9] md:aspect-[21/9] overflow-hidden rounded-2xl border border-[#e8e2da] bg-[#f6e6e1]/40 cursor-pointer group"
          >
            <Image
              src={images[0]}
              alt={`${hallName} photo`}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </button>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setSelectedIndex(0)}
              className="relative block md:col-span-2 md:row-span-2 aspect-[4/3] md:aspect-auto md:min-h-[420px] overflow-hidden rounded-2xl border border-[#e8e2da] bg-[#f6e6e1]/40 cursor-pointer group"
            >
              <Image
                src={images[0]}
                alt={`${hallName} main photo`}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
            {images.slice(1, 5).map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIndex(idx + 1)}
                className="relative hidden md:block min-h-[204px] overflow-hidden rounded-2xl border border-[#e8e2da] bg-[#f6e6e1]/40 cursor-pointer group"
              >
                <Image
                  src={img}
                  alt={`${hallName} photo ${idx + 2}`}
                  fill
                  sizes="25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {idx === 3 && images.length > 5 && (
                  <div className="absolute inset-0 bg-[#1f2430]/55 flex items-center justify-center">
                    <span className="text-white text-[16px] font-medium">+{images.length - 5} more</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={() => setSelectedIndex(0)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#e8e2da] bg-white px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors cursor-pointer"
          >
            <Images className="h-4 w-4" />
            View gallery ({images.length})
          </button>
        </div>
      </div>

      {selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[70] bg-[#1f2430]/95 flex flex-col items-center justify-center p-4"
          onClick={() => setSelectedIndex(null)}
        >
          <div className="absolute top-5 inset-x-5 flex items-center justify-between text-white">
            <span className="text-[13px] text-white/80">
              {selectedIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              aria-label="Close gallery"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              onClick={() => setSelectedIndex(null)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative w-full max-w-5xl aspect-[16/10] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[selectedIndex]}
              alt={`${hallName} photo ${selectedIndex + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((prev) => (prev! > 0 ? prev! - 1 : images.length - 1));
                }}
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((prev) => (prev! < images.length - 1 ? prev! + 1 : 0));
                }}
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
