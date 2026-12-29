'use client';

import { useMemo, useState } from 'react';
import { LayoutGrid, List, SlidersHorizontal, X, Search } from 'lucide-react';
import { HallCard } from '@/components/halls/HallCard';

const BUDGET_OPTIONS = [
  { label: 'Any budget', min: 0, max: Infinity },
  { label: 'Under ₹50,000', min: 0, max: 50000 },
  { label: '₹50,000 – ₹1,00,000', min: 50000, max: 100000 },
  { label: 'Above ₹1,00,000', min: 100000, max: Infinity },
];

export function HallsDirectory({
  halls,
  initialCity = '',
  initialGuests = 0,
}: {
  halls: any[];
  initialCity?: string;
  initialGuests?: number;
}) {
  const [city, setCity] = useState(initialCity);
  const [guests, setGuests] = useState(initialGuests > 0 ? String(initialGuests) : '');
  const [budgetIdx, setBudgetIdx] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc' | 'rating'>('recommended');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const allAmenities = useMemo(() => {
    const set = new Set<string>();
    halls.forEach((h) => {
      if (Array.isArray(h.amenities)) {
        h.amenities.forEach((a: string) => {
          if (a) set.add(a);
        });
      }
    });
    return Array.from(set).slice(0, 10);
  }, [halls]);

  const filteredHalls = useMemo(() => {
    const budget = BUDGET_OPTIONS[budgetIdx] || BUDGET_OPTIONS[0];
    const guestNum = parseInt(guests) || 0;
    const cityQ = city.trim().toLowerCase();

    const list = halls.filter((h) => {
      if (cityQ) {
        const hay = `${h.name || ''} ${h.city || ''} ${h.address || ''} ${h.state || ''}`.toLowerCase();
        if (!hay.includes(cityQ)) return false;
      }
      if (guestNum > 0) {
        if ((h.capacity_max || 0) < guestNum) return false;
      }
      const price = Number(h.base_price || 0);
      if (price < budget.min || price > budget.max) return false;
      if (minRating > 0 && Number(h.rating || 0) < minRating) return false;
      if (selectedAmenities.length > 0) {
        const ha = Array.isArray(h.amenities) ? h.amenities : [];
        if (!selectedAmenities.every((a) => ha.includes(a))) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') list.sort((a, b) => Number(a.base_price || 0) - Number(b.base_price || 0));
    if (sortBy === 'price_desc') list.sort((a, b) => Number(b.base_price || 0) - Number(a.base_price || 0));
    if (sortBy === 'rating') list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    return list;
  }, [halls, city, guests, budgetIdx, minRating, selectedAmenities, sortBy]);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const clearAll = () => {
    setCity('');
    setGuests('');
    setBudgetIdx(0);
    setSelectedAmenities([]);
    setMinRating(0);
    setSortBy('recommended');
  };

  const activeFilterCount =
    (city.trim() ? 1 : 0) +
    (guests ? 1 : 0) +
    (budgetIdx > 0 ? 1 : 0) +
    selectedAmenities.length +
    (minRating > 0 ? 1 : 0);

  const FilterFields = (
    <div className="space-y-5">
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Location</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#606875]" />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City or area"
            className="tws-input h-11 w-full pl-9 pr-3 text-[14px]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Guest capacity</label>
        <input
          type="number"
          min={0}
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          placeholder="e.g. 300"
          className="tws-input h-11 w-full px-3 text-[14px]"
        />
        <p className="mt-1 text-[11px] text-[#606875]">Shows venues that fit your guest list.</p>
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Rental budget</label>
        <select
          value={budgetIdx}
          onChange={(e) => setBudgetIdx(Number(e.target.value))}
          className="tws-input h-11 w-full px-3 text-[14px]"
        >
          {BUDGET_OPTIONS.map((opt, idx) => (
            <option key={opt.label} value={idx}>
              {opt.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-[11px] text-[#606875]">Per day; services priced separately.</p>
      </div>

      {allAmenities.length > 0 && (
        <div>
          <label className="mb-2 block text-[13px] font-medium text-[#1f2430]">Amenities</label>
          <div className="flex flex-wrap gap-2">
            {allAmenities.map((amenity) => {
              const active = selectedAmenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#9f2b4e] bg-[#f6e6e1] text-[#9f2b4e]'
                      : 'border-[#e8e2da] bg-white text-[#606875] hover:border-[#c9a66b]'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Minimum rating</label>
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="tws-input h-11 w-full px-3 text-[14px]"
        >
          <option value={0}>Any rating</option>
          <option value={4}>4.0 and above</option>
          <option value={4.5}>4.5 and above</option>
        </select>
      </div>

      <div className="flex flex-col gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(false)}
          className="flex h-11 w-full items-center justify-center rounded-full bg-[#9f2b4e] text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors cursor-pointer lg:hidden"
        >
          Show {filteredHalls.length} {filteredHalls.length === 1 ? 'hall' : 'halls'}
        </button>
        <button
          type="button"
          onClick={clearAll}
          className="flex h-10 w-full items-center justify-center rounded-full border border-[#e8e2da] bg-white text-[13px] font-medium text-[#606875] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors cursor-pointer"
        >
          Clear all filters
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-[120px] lg:py-14">
      <div className="mb-10">
        <p className="tws-eyebrow mb-2">Venues</p>
        <h1 className="font-serif text-[38px] sm:text-[48px] font-medium leading-[1.12] text-[#1f2430]">
          A beautiful beginning, your way.
        </h1>
        <p className="mt-3 max-w-[600px] text-[15px] leading-[24px] text-[#606875]">
          Explore wedding halls by location, guest count, amenities, and daily rental rate.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[270px_1fr] lg:items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block sticky top-[96px] rounded-2xl border border-[#e8e2da] bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-sans text-[18px] font-semibold text-[#1f2430]">
              Refine your search
            </h2>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#f6e6e1] px-2 text-[11px] font-semibold text-[#9f2b4e]">
                {activeFilterCount}
              </span>
            )}
          </div>
          {FilterFields}
        </aside>

        {/* Results Column */}
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8e2da] bg-white px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex lg:hidden h-10 items-center gap-2 rounded-full border border-[#e8e2da] bg-[#faf7f2] px-4 text-[13px] font-medium text-[#1f2430] cursor-pointer"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#9f2b4e]" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#9f2b4e] px-1.5 text-[11px] text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <span className="text-[14px] font-medium text-[#1f2430]">
                {filteredHalls.length} {filteredHalls.length === 1 ? 'hall' : 'halls'} found
              </span>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort venues"
                className="tws-input h-10 px-3 text-[13px]"
              >
                <option value="recommended">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>

              <div className="hidden sm:flex items-center rounded-full border border-[#e8e2da] bg-[#faf7f2] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                    viewMode === 'grid' ? 'bg-[#9f2b4e] text-white' : 'text-[#606875] hover:text-[#1f2430]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                    viewMode === 'list' ? 'bg-[#9f2b4e] text-white' : 'text-[#606875] hover:text-[#1f2430]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>

          {filteredHalls.length === 0 ? (
            <div className="rounded-2xl border border-[#e8e2da] bg-white px-6 py-16 text-center">
              <h3 className="font-serif text-[28px] font-medium text-[#1f2430]">
                No venues match these filters
              </h3>
              <p className="mx-auto mt-2 max-w-[420px] text-[14px] leading-[22px] text-[#606875]">
                Try widening your budget, lowering the guest count, or clearing a few amenities to see more wedding halls.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#9f2b4e] px-7 text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3'
                  : 'flex flex-col gap-5'
              }
            >
              {filteredHalls.map((hall) => (
                <HallCard key={hall.id} hall={hall} layout={viewMode} />
              ))}
            </div>
          )}

          {filteredHalls.length > 0 && (
            <p className="mt-8 text-[12px] text-[#606875]">
              Showing {filteredHalls.length} of {halls.length} active venues · Prices shown are daily hall rentals only.
            </p>
          )}
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet (Figma 19:11405) */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-[#1f2430]/45 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[86vh] overflow-y-auto rounded-t-3xl border-t border-[#e8e2da] bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-sans text-[18px] font-semibold text-[#1f2430]">
                Refine your search
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e2da] text-[#1f2430] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {FilterFields}
          </div>
        </div>
      )}
    </div>
  );
}
