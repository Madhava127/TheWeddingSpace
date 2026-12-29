'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useBookingStore } from '@/store/bookingStore';
import { useRazorpay } from '@/hooks/useRazorpay';
import { toast } from 'sonner';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  UtensilsCrossed,
  Sparkles,
  Camera,
  Check,
  Minus,
  Plus,
} from 'lucide-react';
import { AvailabilityCalendar } from '@/components/booking/AvailabilityCalendar';
import { PriceBreakdown } from '@/components/booking/PriceBreakdown';
import { HCaptchaWidget } from '@/components/security/HCaptchaWidget';

const STEPS = [
  { num: 1, title: 'Venue and date', short: 'Venue & date' },
  { num: 2, title: 'Services', short: 'Services' },
  { num: 3, title: 'Summary', short: 'Summary' },
  { num: 4, title: 'Payment', short: 'Payment' },
];

function toISODate(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') return val.slice(0, 10);
  if (val instanceof Date && !isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const parsed = new Date(val);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return '';
}

export function BookingWizard({
  halls,
  blockedDates,
  foodCategories,
  foodItems,
  decorationPackages,
  photographyPackages,
  settings,
  initialHallId,
  initialDate,
}: {
  halls: any[];
  blockedDates: any[];
  foodCategories: any[];
  foodItems: any[];
  decorationPackages: any[];
  photographyPackages: any[];
  settings: any;
  initialHallId?: string | null;
  initialDate?: string | null;
}) {
  const store = useBookingStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [needsCustomisation, setNeedsCustomisation] = useState<boolean>(false);
  const [activePackageMode, setActivePackageMode] = useState<'none' | 'veg' | 'nonveg' | 'custom'>('none');
  const [changingHall, setChangingHall] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const { openCheckout } = useRazorpay();
  const router = useRouter();

  useEffect(() => {
    if (initialHallId && initialHallId !== store.hallId) {
      store.setHallId(initialHallId);
    } else if (!store.hallId && halls.length > 0 && initialHallId) {
      store.setHallId(initialHallId);
    }
    if (initialDate) {
      store.setEventDate(new Date(`${initialDate}T00:00:00`));
    }
  }, [initialHallId, initialDate]);

  const selectedHall = halls.find((h) => h.id === store.hallId);
  const selectedDeco = decorationPackages.find((d) => d.id === store.decorationPackageId);
  const selectedPhoto = photographyPackages.find((p) => p.id === store.photographyPackageId);

  const selectedDateISO = toISODate(store.eventDate);

  const hallBlockedDates = useMemo(() => {
    if (!store.hallId) return [];
    return blockedDates
      .filter((b) => b.hall_id === store.hallId)
      .map((b) => String(b.blocked_date).slice(0, 10));
  }, [blockedDates, store.hallId]);

  const vegItems = useMemo(() => foodItems.filter((i) => i.is_veg), [foodItems]);
  const nonVegItems = useMemo(() => foodItems.filter((i) => !i.is_veg), [foodItems]);
  const vegPlateSum = useMemo(
    () => vegItems.reduce((sum, i) => sum + Number(i.price_per_plate || 0), 0),
    [vegItems]
  );
  const nonVegPlateSum = useMemo(
    () => nonVegItems.reduce((sum, i) => sum + Number(i.price_per_plate || 0), 0),
    [nonVegItems]
  );

  // Derived authoritative calculations matching original BookingWizard
  const hallAmount = Number(selectedHall?.base_price || 0);
  let foodAmount = 0;
  store.foodItems.forEach((item: any) => {
    const dbItem = foodItems.find((f) => f.id === item.id);
    if (dbItem) {
      foodAmount += Number(dbItem.price_per_plate || 0) * Number(item.quantity || 0);
    }
  });
  const decoAmount = Number(selectedDeco?.price || 0);
  const photoAmount = Number(selectedPhoto?.price || 0);
  const subtotal = hallAmount + foodAmount + decoAmount + photoAmount;
  const gstPercent = Number(settings?.gst_percent ?? 18);
  const gstAmount = (subtotal * gstPercent) / 100;
  const totalAmount = subtotal + gstAmount;
  const advancePercent = Number(
    selectedHall?.advance_percent ?? settings?.default_advance_percent ?? 20
  );
  const advanceAmount = (totalAmount * advancePercent) / 100;

  const selectCompleteMenu = (mode: 'none' | 'veg' | 'nonveg') => {
    setActivePackageMode(mode);
    const qty = Math.max(1, store.guestCount || 100);
    if (mode === 'none') {
      store.setFoodItems([]);
    } else if (mode === 'veg') {
      store.setFoodItems(vegItems.map((i) => ({ id: i.id, quantity: qty })));
    } else if (mode === 'nonveg') {
      store.setFoodItems(nonVegItems.map((i) => ({ id: i.id, quantity: qty })));
    }
  };

  const toggleDish = (item: any) => {
    const exists = store.foodItems.find((fi) => fi.id === item.id);
    setActivePackageMode('custom');
    if (exists) {
      store.setFoodItems(store.foodItems.filter((fi) => fi.id !== item.id));
    } else {
      store.setFoodItems([
        ...store.foodItems,
        { id: item.id, quantity: Math.max(1, store.guestCount || 100) },
      ]);
    }
  };

  const updateDishQty = (id: string, qty: number) => {
    setActivePackageMode('custom');
    if (qty <= 0) {
      store.setFoodItems(store.foodItems.filter((fi) => fi.id !== id));
    } else {
      store.setFoodItems(store.foodItems.map((fi) => (fi.id === id ? { ...fi, quantity: qty } : fi)));
    }
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (!store.hallId) return toast.error('Please select a venue');
      if (!selectedDateISO) return toast.error('Please select an event date');
      if (hallBlockedDates.includes(selectedDateISO)) {
        return toast.error('That date is unavailable for this venue. Please pick another date.');
      }
      if (!store.customerName.trim() || !store.customerEmail.trim() || !store.customerPhone.trim()) {
        return toast.error('Please fill in your name, email, and phone number');
      }
      if (
        selectedHall &&
        (store.guestCount < (selectedHall.capacity_min || 0) ||
          store.guestCount > (selectedHall.capacity_max || 10000))
      ) {
        return toast.error(
          `Guests must be between ${selectedHall.capacity_min} and ${selectedHall.capacity_max}`
        );
      }
    }
    setCurrentStep((prev) => Math.min(4, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Server-enforced booking creation (verifies session, hCaptcha & authoritative pricing) + existing Razorpay checkout
  const handleConfirmAndPay = async () => {
    if (!captchaToken) {
      toast.error('Please complete the CAPTCHA verification before proceeding to payment.');
      return;
    }

    try {
      setLoading(true);

      // 1. Create booking via server API (enforces auth, hCaptcha, blocked dates, authoritative pricing)
      const bookingRes = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hall_id: store.hallId,
          event_date: selectedDateISO,
          event_type: store.eventType,
          guest_count: store.guestCount,
          decoration_package_id: store.decorationPackageId || null,
          photography_package_id: store.photographyPackageId || null,
          food_items: store.foodItems,
          customer_name: store.customerName,
          customer_email: store.customerEmail,
          customer_phone: store.customerPhone,
          special_requests: store.specialRequests,
          captchaToken,
        }),
      });
      const bookingData = await bookingRes.json();

      if (!bookingRes.ok || !bookingData?.booking) {
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
        throw new Error(bookingData?.error || 'Could not create booking');
      }

      const booking = bookingData.booking;

      // 2. Create Razorpay order via existing untouched API
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: booking.id }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) throw new Error(orderData.error || 'Failed to create payment order');

      // 3. Open Razorpay Checkout
      openCheckout({
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.order_id,
        name: 'TheWeddingSpace',
        description: `Advance for ${selectedHall?.name}`,
        prefill: {
          name: store.customerName,
          email: store.customerEmail,
          contact: store.customerPhone,
        },
        handler: async function (response: any) {
          const verifyRes = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              booking_id: booking.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            store.reset();
            router.push(`/book/success?booking=${booking.id}`);
          } else {
            router.push(`/book/failure?booking=${booking.id}`);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            router.push('/dashboard');
          },
        },
      });
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Booking failed');
      setLoading(false);
    }
  };

  const stepHeading = [
    'Venue, date & your details',
    'Bring your celebration together',
    'Review every lovely detail',
    'A secure next step for your day',
  ][currentStep - 1];

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:py-12">
      {/* Stepper Header (Figma 25:3389 / 25:3820) */}
      <div className="mb-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STEPS.map((s) => {
          const isCurrent = currentStep === s.num;
          const isDone = currentStep > s.num;
          return (
            <button
              key={s.num}
              type="button"
              disabled={s.num > currentStep}
              onClick={() => s.num < currentStep && setCurrentStep(s.num)}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                isCurrent
                  ? 'border-[#9f2b4e] bg-[#f6e6e1]/70'
                  : isDone
                  ? 'border-[#e8e2da] bg-white hover:border-[#c9a66b] cursor-pointer'
                  : 'border-[#e8e2da] bg-white opacity-70 cursor-default'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
                  isCurrent
                    ? 'bg-[#9f2b4e] text-white'
                    : isDone
                    ? 'bg-[#edf5ef] text-[#3f7d5b]'
                    : 'bg-[#eef0f3] text-[#606875]'
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : s.num}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-[#606875]">Step {s.num}</p>
                <p
                  className={`truncate text-[13px] font-semibold ${
                    isCurrent ? 'text-[#9f2b4e]' : 'text-[#1f2430]'
                  }`}
                >
                  {s.short}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Heading */}
      <div className="mb-8">
        <p className="tws-eyebrow text-[#9f2b4e] mb-2">Step {currentStep} of 4 / Your Celebration</p>
        <h1 className="font-serif text-[36px] sm:text-[46px] font-medium leading-[1.12] text-[#1f2430]">
          {stepHeading}
        </h1>
        {(selectedDateISO || selectedHall) && (
          <p className="mt-2 text-[14px] text-[#606875]">
            {selectedDateISO
              ? new Date(`${selectedDateISO}T00:00:00`).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
              : 'Date to be selected'}
            {` · ${store.guestCount} guests`}
            {selectedHall ? ` · ${selectedHall.name}` : ''}
          </p>
        )}
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="space-y-6">
          {/* STEP 1 */}
          {currentStep === 1 && (
            <>
              <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-sans text-[19px] font-semibold text-[#1f2430]">
                    Your selected venue
                  </h2>
                  {selectedHall && !changingHall && (
                    <button
                      type="button"
                      onClick={() => setChangingHall(true)}
                      className="inline-flex h-9 items-center rounded-full border border-[#e8e2da] px-4 text-[12px] font-medium text-[#1f2430] hover:border-[#9f2b4e] cursor-pointer"
                    >
                      Edit venue
                    </button>
                  )}
                </div>

                {selectedHall && !changingHall ? (
                  <div className="space-y-4">
                    <div className="relative h-56 w-full overflow-hidden rounded-xl border border-[#e8e2da] bg-[#f6e6e1]/40">
                      <Image
                        src={
                          selectedHall.cover_image ||
                          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80'
                        }
                        alt={selectedHall.name}
                        fill
                        sizes="700px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif text-[26px] font-medium text-[#1f2430]">
                        {selectedHall.name}
                      </h3>
                      <p className="mt-1 text-[13px] text-[#606875]">
                        {selectedHall.address ? `${selectedHall.address}, ` : ''}
                        {selectedHall.city} · {selectedHall.capacity_min}–{selectedHall.capacity_max}{' '}
                        guests ·{' '}
                        <span className="font-semibold text-[#9f2b4e]">
                          ₹{Number(selectedHall.base_price || 0).toLocaleString('en-IN')} / day
                        </span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {halls.map((h) => {
                      const active = store.hallId === h.id;
                      return (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => {
                            store.setHallId(h.id);
                            setChangingHall(false);
                          }}
                          className={`flex gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#9f2b4e] bg-[#f6e6e1]/50'
                              : 'border-[#e8e2da] bg-white hover:border-[#c9a66b]'
                          }`}
                        >
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f6e6e1]/40">
                            {h.cover_image && (
                              <Image
                                src={h.cover_image}
                                alt={h.name}
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-serif text-[18px] font-medium text-[#1f2430] truncate">
                              {h.name}
                            </p>
                            <p className="text-[12px] text-[#606875]">{h.city}</p>
                            <p className="mt-1 text-[14px] font-semibold text-[#9f2b4e]">
                              ₹{Number(h.base_price || 0).toLocaleString('en-IN')}
                            </p>
                          </div>
                          {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#9f2b4e]" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.05fr_0.95fr] border-t border-[#e8e2da] pt-6">
                  <AvailabilityCalendar
                    selectedDate={selectedDateISO || null}
                    blockedDates={hallBlockedDates}
                    onSelect={(iso) => store.setEventDate(new Date(`${iso}T00:00:00`))}
                  />

                  <div className="space-y-4">
                    <div>
                      <div
                        className={`mb-3 inline-flex rounded-full px-3 py-1 text-[12px] font-medium ${
                          selectedDateISO && !hallBlockedDates.includes(selectedDateISO)
                            ? 'bg-[#edf5ef] text-[#3f7d5b]'
                            : 'bg-[#faf7f2] text-[#606875] border border-[#e8e2da]'
                        }`}
                      >
                        {selectedDateISO
                          ? hallBlockedDates.includes(selectedDateISO)
                            ? 'Date unavailable'
                            : 'Available'
                          : 'Pick a date'}
                      </div>
                      <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                        Event date
                      </label>
                      <input
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        value={selectedDateISO}
                        onChange={(e) =>
                          store.setEventDate(
                            e.target.value ? new Date(`${e.target.value}T00:00:00`) : null
                          )
                        }
                        className="tws-input h-11 w-full px-3 text-[14px]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                        Number of guests
                      </label>
                      <input
                        type="number"
                        min={10}
                        value={store.guestCount}
                        onChange={(e) => store.setGuestCount(parseInt(e.target.value) || 0)}
                        className="tws-input h-11 w-full px-3 text-[14px]"
                      />
                      {selectedHall && (
                        <p className="mt-1 text-[11px] text-[#606875]">
                          Venue capacity: {selectedHall.capacity_min}–{selectedHall.capacity_max} guests
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                        Event type
                      </label>
                      <select
                        value={store.eventType}
                        onChange={(e) => store.setEventType(e.target.value)}
                        className="tws-input h-11 w-full px-3 text-[14px]"
                      >
                        <option>Wedding</option>
                        <option>Reception</option>
                        <option>Engagement</option>
                        <option>Corporate Event</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact details */}
              <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
                <div>
                  <h2 className="font-sans text-[19px] font-semibold text-[#1f2430]">
                    Who are we celebrating?
                  </h2>
                  <p className="mt-1 text-[13px] text-[#606875]">
                    Primary contact details for your reservation confirmation.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Full name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Priya Reddy"
                    value={store.customerName}
                    onChange={(e) =>
                      store.setCustomerDetails({
                        name: e.target.value,
                        email: store.customerEmail,
                        phone: store.customerPhone,
                        specialRequests: store.specialRequests,
                      })
                    }
                    className="tws-input h-11 w-full px-3.5 text-[14px]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                      Email address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={store.customerEmail}
                      onChange={(e) =>
                        store.setCustomerDetails({
                          name: store.customerName,
                          email: e.target.value,
                          phone: store.customerPhone,
                          specialRequests: store.specialRequests,
                        })
                      }
                      className="tws-input h-11 w-full px-3.5 text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                      Phone number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 90000 00000"
                      value={store.customerPhone}
                      onChange={(e) =>
                        store.setCustomerDetails({
                          name: store.customerName,
                          email: store.customerEmail,
                          phone: e.target.value,
                          specialRequests: store.specialRequests,
                        })
                      }
                      className="tws-input h-11 w-full px-3.5 text-[14px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Special requests (optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Timing notes, seating preferences, dietary requests..."
                    value={store.specialRequests}
                    onChange={(e) =>
                      store.setCustomerDetails({
                        name: store.customerName,
                        email: store.customerEmail,
                        phone: store.customerPhone,
                        specialRequests: e.target.value,
                      })
                    }
                    className="tws-input w-full p-3.5 text-[14px] resize-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* STEP 2 — SERVICES & CATERING CUSTOMISATION */}
          {currentStep === 2 && (
            <>
              {/* Catering Packages */}
              <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-6">
                <div className="flex items-start gap-3">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f6e6e1] text-[#9f2b4e]">
                    <UtensilsCrossed className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-sans text-[19px] font-semibold text-[#1f2430]">
                      Catering packages
                    </h2>
                    <p className="text-[13px] text-[#606875]">
                      Choose a complete vegetarian or non-vegetarian menu, or skip catering. Complete menu pricing shown for {store.guestCount} guests.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => selectCompleteMenu('none')}
                    className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                      activePackageMode === 'none' && store.foodItems.length === 0
                        ? 'border-[#9f2b4e] bg-[#f6e6e1]/50'
                        : 'border-[#e8e2da] hover:border-[#c9a66b]'
                    }`}
                  >
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#606875]">
                      No catering
                    </p>
                    <p className="mt-1 font-serif text-[20px] font-medium text-[#1f2430]">
                      Venue only
                    </p>
                    <p className="mt-2 text-[14px] font-semibold text-[#1f2430]">₹0</p>
                  </button>

                  {vegItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => selectCompleteMenu('veg')}
                      className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                        activePackageMode === 'veg'
                          ? 'border-[#9f2b4e] bg-[#f6e6e1]/50'
                          : 'border-[#e8e2da] hover:border-[#c9a66b]'
                      }`}
                    >
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#3f7d5b]">
                        Vegetarian Package
                      </p>
                      <p className="mt-1 font-serif text-[20px] font-medium text-[#1f2430]">
                        Complete Veg ({vegItems.length} dishes)
                      </p>
                      <p className="mt-2 text-[15px] font-semibold text-[#9f2b4e]">
                        ₹{(vegPlateSum * store.guestCount).toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-[#606875]">
                        ₹{vegPlateSum.toLocaleString('en-IN')} / plate total
                      </p>
                    </button>
                  )}

                  {nonVegItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => selectCompleteMenu('nonveg')}
                      className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                        activePackageMode === 'nonveg'
                          ? 'border-[#9f2b4e] bg-[#f6e6e1]/50'
                          : 'border-[#e8e2da] hover:border-[#c9a66b]'
                      }`}
                    >
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#b42318]">
                        Non-Veg Package
                      </p>
                      <p className="mt-1 font-serif text-[20px] font-medium text-[#1f2430]">
                        Complete Non-Veg ({nonVegItems.length} dishes)
                      </p>
                      <p className="mt-2 text-[15px] font-semibold text-[#9f2b4e]">
                        ₹{(nonVegPlateSum * store.guestCount).toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-[#606875]">
                        ₹{nonVegPlateSum.toLocaleString('en-IN')} / plate total
                      </p>
                    </button>
                  )}
                </div>

                {/* Required Customisation Prompt */}
                <div className="rounded-2xl border border-[#e8e2da] bg-[#faf7f2] p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-[15px] font-semibold text-[#1f2430]">
                        Do you need any menu customisation?
                      </p>
                      <p className="text-[12px] text-[#606875]">
                        Add, remove, or adjust guest quantities for individual dishes below.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setNeedsCustomisation(true)}
                        className={`h-9 rounded-full px-4 text-[13px] font-medium transition-colors cursor-pointer ${
                          needsCustomisation
                            ? 'bg-[#9f2b4e] text-white'
                            : 'border border-[#e8e2da] bg-white text-[#1f2430]'
                        }`}
                      >
                        Yes, customise
                      </button>
                      <button
                        type="button"
                        onClick={() => setNeedsCustomisation(false)}
                        className={`h-9 rounded-full px-4 text-[13px] font-medium transition-colors cursor-pointer ${
                          !needsCustomisation
                            ? 'bg-[#1f2430] text-white'
                            : 'border border-[#e8e2da] bg-white text-[#1f2430]'
                        }`}
                      >
                        No
                      </button>
                    </div>
                  </div>

                  {needsCustomisation && (
                    <div className="mt-6 space-y-5 border-t border-[#e8e2da] pt-5">
                      {foodCategories.map((cat) => {
                        const catItems = foodItems.filter((f) => f.category_id === cat.id);
                        if (catItems.length === 0) return null;
                        return (
                          <div key={cat.id}>
                            <h4 className="mb-2.5 text-[13px] font-semibold uppercase tracking-wider text-[#606875]">
                              {cat.name}
                            </h4>
                            <div className="space-y-2">
                              {catItems.map((item) => {
                                const selected = store.foodItems.find((fi) => fi.id === item.id);
                                return (
                                  <div
                                    key={item.id}
                                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                                      selected
                                        ? 'border-[#9f2b4e] bg-white'
                                        : 'border-[#e8e2da] bg-white'
                                    }`}
                                  >
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span
                                          className={`h-2 w-2 rounded-full ${
                                            item.is_veg ? 'bg-[#3f7d5b]' : 'bg-[#b42318]'
                                          }`}
                                        />
                                        <span className="text-[14px] font-medium text-[#1f2430]">
                                          {item.name}
                                        </span>
                                      </div>
                                      <p className="text-[12px] text-[#606875]">
                                        ₹{Number(item.price_per_plate || 0).toLocaleString('en-IN')} / plate
                                      </p>
                                    </div>

                                    {selected ? (
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => updateDishQty(item.id, selected.quantity - 25)}
                                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e8e2da] cursor-pointer"
                                        >
                                          <Minus className="h-3 w-3" />
                                        </button>
                                        <input
                                          type="number"
                                          min={1}
                                          value={selected.quantity}
                                          onChange={(e) =>
                                            updateDishQty(item.id, parseInt(e.target.value) || 0)
                                          }
                                          className="tws-input h-8 w-16 text-center text-[13px]"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => updateDishQty(item.id, selected.quantity + 25)}
                                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e8e2da] cursor-pointer"
                                        >
                                          <Plus className="h-3 w-3" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => toggleDish(item)}
                                          className="ml-2 text-[12px] font-medium text-[#b42318] hover:underline cursor-pointer"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => toggleDish(item)}
                                        className="inline-flex h-8 items-center justify-center rounded-full border border-[#e8e2da] px-4 text-[12px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] cursor-pointer"
                                      >
                                        Add
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Decoration Packages */}
              <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f6e6e1] text-[#9f2b4e]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-sans text-[19px] font-semibold text-[#1f2430]">
                      Decoration packages (optional)
                    </h2>
                    <p className="text-[13px] text-[#606875]">
                      Select one floral &amp; stage styling theme for your celebration.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {decorationPackages.map((d) => {
                    const active = store.decorationPackageId === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => store.setDecorationPackageId(active ? null : d.id)}
                        className={`flex flex-col rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#9f2b4e] bg-[#f6e6e1]/50'
                            : 'border-[#e8e2da] hover:border-[#c9a66b]'
                        }`}
                      >
                        <div className="flex w-full items-start justify-between gap-2">
                          <h3 className="font-serif text-[22px] font-medium text-[#1f2430]">
                            {d.name}
                          </h3>
                          {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#9f2b4e]" />}
                        </div>
                        <p className="mt-1 text-[16px] font-semibold text-[#9f2b4e]">
                          ₹{Number(d.price || 0).toLocaleString('en-IN')}
                        </p>
                        {d.description && (
                          <p className="mt-2 text-[13px] text-[#606875] line-clamp-2">
                            {d.description}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Photography Packages */}
              <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f6e6e1] text-[#9f2b4e]">
                    <Camera className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-sans text-[19px] font-semibold text-[#1f2430]">
                      Photography packages (optional)
                    </h2>
                    <p className="text-[13px] text-[#606875]">
                      Add professional wedding coverage to preserve every memory.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {photographyPackages.map((p) => {
                    const active = store.photographyPackageId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => store.setPhotographyPackageId(active ? null : p.id)}
                        className={`flex flex-col rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#9f2b4e] bg-[#f6e6e1]/50'
                            : 'border-[#e8e2da] hover:border-[#c9a66b]'
                        }`}
                      >
                        <div className="flex w-full items-start justify-between gap-2">
                          <h3 className="font-serif text-[22px] font-medium text-[#1f2430]">
                            {p.name}
                          </h3>
                          {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#9f2b4e]" />}
                        </div>
                        <p className="mt-1 text-[16px] font-semibold text-[#9f2b4e]">
                          ₹{Number(p.price || 0).toLocaleString('en-IN')}
                        </p>
                        {p.description && (
                          <p className="mt-2 text-[13px] text-[#606875] line-clamp-2">
                            {p.description}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* STEP 3 — SUMMARY */}
          {currentStep === 3 && (
            <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-[28px] font-medium text-[#1f2430]">
                Celebration summary
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl border border-[#e8e2da] bg-[#faf7f2] p-5 text-[14px]">
                <div>
                  <p className="text-[12px] text-[#606875]">Venue</p>
                  <p className="font-semibold text-[#1f2430]">{selectedHall?.name || '—'}</p>
                </div>
                <div>
                  <p className="text-[12px] text-[#606875]">Event date</p>
                  <p className="font-semibold text-[#1f2430]">
                    {selectedDateISO
                      ? new Date(`${selectedDateISO}T00:00:00`).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-[#606875]">Guests &amp; Event type</p>
                  <p className="font-semibold text-[#1f2430]">
                    {store.guestCount} guests · {store.eventType}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-[#606875]">Primary contact</p>
                  <p className="font-semibold text-[#1f2430]">{store.customerName}</p>
                  <p className="text-[12px] text-[#606875]">
                    {store.customerEmail} · {store.customerPhone}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-[14px]">
                <div className="flex items-center justify-between border-b border-[#e8e2da] pb-2">
                  <span className="text-[#606875]">Catering selection</span>
                  <span className="font-medium text-[#1f2430]">
                    {store.foodItems.length > 0
                      ? `${store.foodItems.length} dishes (₹${foodAmount.toLocaleString('en-IN')})`
                      : 'None'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#e8e2da] pb-2">
                  <span className="text-[#606875]">Decoration</span>
                  <span className="font-medium text-[#1f2430]">
                    {selectedDeco
                      ? `${selectedDeco.name} (₹${decoAmount.toLocaleString('en-IN')})`
                      : 'None'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#e8e2da] pb-2">
                  <span className="text-[#606875]">Photography</span>
                  <span className="font-medium text-[#1f2430]">
                    {selectedPhoto
                      ? `${selectedPhoto.name} (₹${photoAmount.toLocaleString('en-IN')})`
                      : 'None'}
                  </span>
                </div>
                {store.specialRequests && (
                  <div className="pt-1">
                    <p className="text-[12px] text-[#606875]">Special requests</p>
                    <p className="mt-1 text-[14px] text-[#1f2430]">{store.specialRequests}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4 — PAYMENT */}
          {currentStep === 4 && (
            <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 sm:p-8 space-y-6">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf5ef] text-[#3f7d5b]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-[28px] font-medium text-[#1f2430]">
                    Secure advance payment
                  </h2>
                  <p className="mt-1 text-[14px] text-[#606875]">
                    Your booking is reserved once your {advancePercent}% advance payment is verified
                    by Razorpay.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e8cdc4] bg-[#f6e6e1]/60 p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[14px] font-medium text-[#1f2430]">
                    Advance payable now ({advancePercent}%)
                  </span>
                  <span className="font-serif text-[36px] font-semibold text-[#9f2b4e]">
                    ₹{advanceAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mt-2 text-[13px] text-[#606875]">
                  Remaining balance of ₹{(totalAmount - advanceAmount).toLocaleString('en-IN')} is
                  due prior to your event date.
                </p>
              </div>

              <div className="rounded-xl border border-[#e8e2da] bg-[#faf7f2] p-4 text-[13px] text-[#606875] space-y-1.5">
                <p className="font-medium text-[#1f2430]">Supported via Razorpay Checkout</p>
                <p>UPI, Credit/Debit Cards, Net Banking, and Wallets — verified server-side with HMAC signature verification.</p>
              </div>

              <div className="rounded-2xl border border-[#e8e2da] bg-[#faf7f2]/60 p-4">
                <p className="mb-2.5 text-[13px] font-medium text-[#1f2430]">
                  Complete security verification to confirm your booking
                </p>
                <HCaptchaWidget
                  onVerify={(tok) => setCaptchaToken(tok)}
                  onExpire={() => setCaptchaToken('')}
                  onError={() => {
                    setCaptchaToken('');
                    toast.error('CAPTCHA verification error. Please try again.');
                  }}
                  resetKey={captchaResetKey}
                />
              </div>

              <button
                type="button"
                onClick={handleConfirmAndPay}
                disabled={loading || !captchaToken}
                className="flex h-13 w-full items-center justify-center rounded-full bg-[#9f2b4e] px-8 text-[15px] font-medium text-white hover:bg-[#861f3e] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading
                  ? 'Creating secure order...'
                  : `Pay Advance (₹${advanceAmount.toLocaleString('en-IN')})`}
              </button>
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#e8e2da] bg-white px-6 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {currentStep < 4 && (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#9f2b4e] px-8 text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors cursor-pointer"
              >
                {currentStep === 1
                  ? 'Continue to services'
                  : currentStep === 2
                  ? 'Review summary'
                  : 'Continue to payment'}
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sticky Sidebar Summary */}
        <PriceBreakdown
          hall={selectedHall}
          foodAmount={foodAmount}
          foodCount={store.foodItems.length}
          decoration={selectedDeco}
          photography={selectedPhoto}
          eventDate={selectedDateISO || null}
          guestCount={store.guestCount}
          gstPercent={gstPercent}
          advancePercent={advancePercent}
        />
      </div>
    </div>
  );
}
