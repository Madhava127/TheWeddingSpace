'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AvailabilityCalendar } from '@/components/booking/AvailabilityCalendar';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useBookingStore } from '@/store/bookingStore';

export function HallReserveCard({
  hall,
  blockedDates,
}: {
  hall: any;
  blockedDates: string[];
}) {
  const store = useBookingStore();
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [guests, setGuests] = useState<number>(hall.capacity_min || 200);
  const [availabilityMessage, setAvailabilityMessage] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);

  const blockedSet = new Set(blockedDates.map((d) => d.slice(0, 10)));

  const handleCheck = () => {
    if (!selectedDate) {
      setAvailabilityMessage({ tone: 'error', text: 'Select an event date to check availability.' });
      return;
    }
    if (blockedSet.has(selectedDate)) {
      setAvailabilityMessage({
        tone: 'error',
        text: 'This date is already booked or blocked. Please choose another date.',
      });
      return;
    }
    if (guests < (hall.capacity_min || 0) || guests > (hall.capacity_max || 10000)) {
      setAvailabilityMessage({
        tone: 'error',
        text: `Guest count should be between ${hall.capacity_min ?? 50} and ${hall.capacity_max ?? 1000}.`,
      });
      return;
    }
    setAvailabilityMessage({
      tone: 'ok',
      text: `${selectedDate} appears available for ${guests} guests.`,
    });
  };

  const handleBookClick = () => {
    store.setHallId(hall.id);
    if (selectedDate) {
      store.setEventDate(new Date(`${selectedDate}T00:00:00`));
    }
    if (guests > 0) {
      store.setGuestCount(guests);
    }
  };

  const bookingHref = `/book?hall=${hall.id}${selectedDate ? `&date=${selectedDate}` : ''}`;

  return (
    <aside className="rounded-2xl border border-[#e8e2da] bg-white p-6 shadow-[0_12px_32px_rgba(31,36,48,0.05)] lg:sticky lg:top-[96px]">
      <div className="mb-5">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[28px] font-semibold tracking-[-0.02em] text-[#9f2b4e]">
            ₹{Number(hall.base_price ?? 0).toLocaleString('en-IN')}
          </span>
          <span className="text-[14px] text-[#606875]">/ day</span>
        </div>
        <h3 className="mt-1 font-serif text-[26px] font-medium text-[#1f2430]">
          Reserve your celebration
        </h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Event date</label>
          <input
            type="date"
            value={selectedDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setAvailabilityMessage(null);
            }}
            className="tws-input h-11 w-full px-3 text-[14px]"
          />
          <p className="mt-1 text-[11px] text-[#606875]">Availability is confirmed before payment.</p>
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Guests</label>
          <input
            type="number"
            min={10}
            value={guests}
            onChange={(e) => {
              setGuests(parseInt(e.target.value) || 0);
              setAvailabilityMessage(null);
            }}
            className="tws-input h-11 w-full px-3 text-[14px]"
          />
          <p className="mt-1 text-[11px] text-[#606875]">
            Fits {hall.capacity_min ?? 100}–{hall.capacity_max ?? 500} guest capacity.
          </p>
        </div>

        <AvailabilityCalendar
          selectedDate={selectedDate || null}
          blockedDates={blockedDates}
          onSelect={(iso) => {
            setSelectedDate(iso);
            setAvailabilityMessage(null);
          }}
        />

        {availabilityMessage && (
          <div
            className={`flex items-start gap-2 rounded-xl border p-3 text-[13px] ${
              availabilityMessage.tone === 'ok'
                ? 'border-[#d3e7d8] bg-[#edf5ef] text-[#3f7d5b]'
                : 'border-[#f6d0c9] bg-[#fff0ed] text-[#b42318]'
            }`}
          >
            {availabilityMessage.tone === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{availabilityMessage.text}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleCheck}
          className="flex h-11 w-full items-center justify-center rounded-full border border-[#e8e2da] bg-white text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors cursor-pointer"
        >
          Check Availability
        </button>

        <Link
          href={bookingHref}
          onClick={handleBookClick}
          className="flex h-12 w-full items-center justify-center rounded-full bg-[#9f2b4e] text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors"
        >
          Book Now
        </Link>

        <div className="space-y-1.5 border-t border-[#e8e2da] pt-4 text-[12px] text-[#606875]">
          <div className="flex justify-between">
            <span>Veg plate (per guest)</span>
            <span className="font-medium text-[#1f2430]">
              ₹{Number(hall.price_per_plate_veg ?? 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Non-Veg plate (per guest)</span>
            <span className="font-medium text-[#1f2430]">
              ₹{Number(hall.price_per_plate_nonveg ?? 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Advance to reserve</span>
            <span className="font-medium text-[#1f2430]">{hall.advance_percent ?? 20}%</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
