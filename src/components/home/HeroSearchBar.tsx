'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, CalendarDays, Users, Minus, Plus, Search } from 'lucide-react';

export function HeroSearchBar() {
  const router = useRouter();
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState(200);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city.trim()) params.set('city', city.trim());
    if (date) params.set('date', date);
    if (guests > 0) params.set('guests', String(guests));
    const qs = params.toString();
    router.push(qs ? `/halls?${qs}` : '/halls');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-[1040px] rounded-2xl border border-[#e8e2da] bg-white p-4 sm:p-5 shadow-[0_18px_48px_rgba(31,36,48,0.16)]"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.2fr_1.1fr_1.1fr_auto] md:items-center md:gap-0">
        {/* Location */}
        <div className="md:border-r md:border-[#e8e2da] md:pr-5">
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#606875]">
            <MapPin className="h-3.5 w-3.5 text-[#9f2b4e]" />
            Location
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City or location"
            className="w-full bg-transparent text-[15px] font-medium text-[#1f2430] placeholder:text-[#6b7280] focus:outline-none py-1"
          />
          <p className="text-[11px] text-[#606875]">City or neighbourhood</p>
        </div>

        {/* Date */}
        <div className="border-t border-[#e8e2da] pt-3 md:border-t-0 md:border-r md:pt-0 md:px-5">
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#606875]">
            <CalendarDays className="h-3.5 w-3.5 text-[#9f2b4e]" />
            Date
          </label>
          <input
            type="date"
            value={date}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-transparent text-[15px] font-medium text-[#1f2430] focus:outline-none py-1"
          />
          <p className="text-[11px] text-[#606875]">Choose your celebration date</p>
        </div>

        {/* Guests */}
        <div className="border-t border-[#e8e2da] pt-3 md:border-t-0 md:pt-0 md:px-5">
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#606875]">
            <Users className="h-3.5 w-3.5 text-[#9f2b4e]" />
            Guests
          </label>
          <div className="flex items-center justify-between gap-2 py-0.5">
            <button
              type="button"
              aria-label="Decrease guests"
              onClick={() => setGuests((g) => Math.max(50, g - 50))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e8e2da] text-[#1f2430] hover:bg-[#faf7f2] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              min={10}
              max={5000}
              value={guests}
              onChange={(e) => setGuests(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-20 text-center bg-transparent text-[15px] font-medium text-[#1f2430] focus:outline-none"
            />
            <button
              type="button"
              aria-label="Increase guests"
              onClick={() => setGuests((g) => Math.min(5000, g + 50))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e8e2da] text-[#1f2430] hover:bg-[#faf7f2] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-[#606875]">Estimated number of attendees</p>
        </div>

        {/* Submit */}
        <div className="pt-1 md:pt-0 md:pl-3">
          <button
            type="submit"
            className="flex h-12 w-full md:w-auto items-center justify-center gap-2 rounded-full bg-[#9f2b4e] px-8 text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors cursor-pointer"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
