'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export function CateringBrowser({
  categories,
  items,
}: {
  categories: any[];
  items: any[];
}) {
  const [activeCat, setActiveCat] = useState<string>('all');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'nonveg'>('all');

  const vegItems = useMemo(() => items.filter((i) => i.is_veg), [items]);
  const nonVegItems = useMemo(() => items.filter((i) => !i.is_veg), [items]);

  const vegTotal = useMemo(
    () => vegItems.reduce((sum, i) => sum + Number(i.price_per_plate || 0), 0),
    [vegItems]
  );
  const nonVegTotal = useMemo(
    () => nonVegItems.reduce((sum, i) => sum + Number(i.price_per_plate || 0), 0),
    [nonVegItems]
  );

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCat !== 'all' && item.category_id !== activeCat) return false;
      if (dietFilter === 'veg' && !item.is_veg) return false;
      if (dietFilter === 'nonveg' && item.is_veg) return false;
      return true;
    });
  }, [items, activeCat, dietFilter]);

  return (
    <div className="space-y-16">
      {/* Package Overview Cards (Veg / Non-Veg / Custom) */}
      {(vegItems.length > 0 || nonVegItems.length > 0) && (
        <section>
          <h2 className="font-serif text-[32px] lg:text-[40px] font-medium text-[#1f2430] mb-6">
            Choose your kind of celebration
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Veg Complete Menu */}
            <div className="flex flex-col rounded-2xl border border-[#e8e2da] bg-white p-6">
              <p className="tws-eyebrow text-[#3f7d5b] mb-2">Vegetarian Menu</p>
              <h3 className="font-serif text-[26px] font-medium text-[#1f2430]">
                Pure Veg Celebration Feast
              </h3>
              <p className="mt-2 text-[14px] leading-[22px] text-[#606875] flex-1">
                {vegItems.length > 0
                  ? `${vegItems.length} curated vegetarian dishes including ${vegItems
                      .slice(0, 3)
                      .map((i) => i.name)
                      .join(', ')}.`
                  : 'Curated seasonal vegetarian dishes prepared fresh for your guests.'}
              </p>
              <div className="mt-6 border-t border-[#e8e2da] pt-4">
                <p className="text-[12px] text-[#606875]">Complete menu total (all veg dishes)</p>
                <p className="text-[24px] font-semibold text-[#9f2b4e]">
                  ₹{vegTotal.toLocaleString('en-IN')}{' '}
                  <span className="text-[13px] font-normal text-[#606875]">/ plate</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDietFilter('veg');
                  setActiveCat('all');
                  document.getElementById('menu-browser')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-5 inline-flex h-10 w-fit items-center justify-center rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors cursor-pointer"
              >
                View veg dishes
              </button>
            </div>

            {/* Non-Veg Complete Menu */}
            <div className="flex flex-col rounded-2xl border border-[#e8e2da] bg-white p-6">
              <p className="tws-eyebrow text-[#b42318] mb-2">Non-Vegetarian Menu</p>
              <h3 className="font-serif text-[26px] font-medium text-[#1f2430]">
                Grand Non-Veg Spread
              </h3>
              <p className="mt-2 text-[14px] leading-[22px] text-[#606875] flex-1">
                {nonVegItems.length > 0
                  ? `${nonVegItems.length} signature non-vegetarian selections including ${nonVegItems
                      .slice(0, 3)
                      .map((i) => i.name)
                      .join(', ')}.`
                  : 'Signature regional non-vegetarian specials available for grand celebrations.'}
              </p>
              <div className="mt-6 border-t border-[#e8e2da] pt-4">
                <p className="text-[12px] text-[#606875]">Complete non-veg selection</p>
                <p className="text-[24px] font-semibold text-[#9f2b4e]">
                  ₹{nonVegTotal.toLocaleString('en-IN')}{' '}
                  <span className="text-[13px] font-normal text-[#606875]">/ plate</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDietFilter('nonveg');
                  setActiveCat('all');
                  document.getElementById('menu-browser')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-5 inline-flex h-10 w-fit items-center justify-center rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors cursor-pointer"
              >
                View non-veg dishes
              </button>
            </div>

            {/* Customise during booking */}
            <div className="flex flex-col rounded-2xl border border-[#e8cdc4] bg-[#f6e6e1]/70 p-6">
              <p className="tws-eyebrow text-[#856435] mb-2">Tailored To You</p>
              <h3 className="font-serif text-[26px] font-medium text-[#1f2430]">
                Custom Wedding Menu
              </h3>
              <p className="mt-2 text-[14px] leading-[22px] text-[#606875] flex-1">
                Pick exact starters, mains, and desserts per guest count right inside the booking
                flow — with live pricing synced to your final celebration summary.
              </p>
              <div className="mt-6 border-t border-[#e8cdc4] pt-4">
                <p className="text-[12px] text-[#606875]">Flexible à-la-carte plates</p>
                <p className="text-[20px] font-semibold text-[#1f2430]">
                  Pay only for selected dishes
                </p>
              </div>
              <Link
                href="/book"
                className="mt-5 inline-flex h-10 w-fit items-center justify-center rounded-full bg-[#9f2b4e] px-5 text-[13px] font-medium text-white hover:bg-[#861f3e] transition-colors"
              >
                Start booking &amp; customise
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Interactive Menu Browser */}
      <section id="menu-browser" className="scroll-mt-24">
        <div className="mb-6">
          <h2 className="font-serif text-[32px] lg:text-[40px] font-medium text-[#1f2430]">
            A menu made for your people
          </h2>
          <p className="mt-2 text-[14px] text-[#606875]">
            Browse dishes by category and dietary preference. Per-plate rates reflect the live catalog.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e8e2da] bg-white p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e8e2da] pb-5 mb-6">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCat('all')}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  activeCat === 'all'
                    ? 'bg-[#f6e6e1] text-[#9f2b4e]'
                    : 'bg-[#faf7f2] text-[#606875] hover:text-[#1f2430]'
                }`}
              >
                All ({items.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCat(cat.id)}
                  className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                    activeCat === cat.id
                      ? 'bg-[#f6e6e1] text-[#9f2b4e]'
                      : 'bg-[#faf7f2] text-[#606875] hover:text-[#1f2430]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Diet Filter */}
            <div className="flex items-center gap-1.5 rounded-full border border-[#e8e2da] bg-[#faf7f2] p-0.5 self-start sm:self-auto">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'veg', label: 'Veg' },
                  { id: 'nonveg', label: 'Non-Veg' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDietFilter(d.id)}
                  className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                    dietFilter === d.id ? 'bg-[#9f2b4e] text-white' : 'text-[#606875] hover:text-[#1f2430]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <p className="py-12 text-center text-[14px] text-[#606875]">
              No menu items match the selected filter.
            </p>
          ) : (
            <div className="space-y-3">
              {visibleItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#e8e2da] bg-[#faf7f2]/50 px-5 py-4 hover:bg-[#faf7f2] transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {item.image && (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#e8e2da]">
                        <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                      </div>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-[15px] font-semibold text-[#1f2430]">{item.name}</h4>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            item.is_veg
                              ? 'bg-[#edf5ef] text-[#3f7d5b]'
                              : 'bg-[#fff0ed] text-[#b42318]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.is_veg ? 'bg-[#3f7d5b]' : 'bg-[#b42318]'
                            }`}
                          />
                          {item.is_veg ? 'Veg' : 'Non-Veg'}
                        </span>
                        {item.cuisine && (
                          <span className="rounded-full bg-white border border-[#e8e2da] px-2 py-0.5 text-[11px] text-[#606875]">
                            {item.cuisine}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-1 text-[13px] leading-[20px] text-[#606875]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <span className="text-[16px] font-semibold text-[#9f2b4e]">
                      ₹{Number(item.price_per_plate || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[12px] text-[#606875]"> / plate</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
