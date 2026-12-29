'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Users, X, Printer, Heart, Trash2 } from 'lucide-react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/ui/StatusBadge';

const SAVED_KEY = 'tws_saved_halls';

export function CustomerAccount({
  userEmail,
  initialProfile,
  bookings,
  allHalls,
}: {
  userEmail: string;
  initialProfile: any;
  bookings: any[];
  allHalls: any[];
}) {
  const [tab, setTab] = useState<'bookings' | 'profile' | 'saved'>('bookings');
  const [bookingFilter, setBookingFilter] = useState<'upcoming' | 'past'>('upcoming');
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  // Profile state
  const [fullName, setFullName] = useState(initialProfile?.full_name || '');
  const [phone, setPhone] = useState(initialProfile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Saved venues state (localStorage backed; no schema change)
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      if (Array.isArray(ids)) setSavedIds(ids);
    } catch {
      setSavedIds([]);
    }
  }, []);

  const removeSaved = (id: string) => {
    const next = savedIds.filter((s) => s !== id);
    setSavedIds(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      toast.success('Removed from saved venues');
    } catch {
      // ignore
    }
  };

  const savedHalls = allHalls.filter((h) => savedIds.includes(h.id));

  const todayISO = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings.filter(
    (b) =>
      b.status !== 'cancelled' &&
      b.status !== 'completed' &&
      String(b.event_date || '') >= todayISO
  );
  const pastBookings = bookings.filter((b) => !upcomingBookings.includes(b));
  const shownBookings = bookingFilter === 'upcoming' ? upcomingBookings : pastBookings;

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!initialProfile?.id) return;
    setSavingProfile(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, phone })
      .eq('id', initialProfile.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Profile updated');
    }
    setSavingProfile(false);
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10 lg:py-14">
      <p className="tws-eyebrow mb-3 text-[#606875]">Your Account</p>

      {/* Primary Account Tabs (Figma 19:3194) */}
      <div className="mb-10 grid grid-cols-3 gap-2 rounded-2xl border border-[#e8e2da] bg-white p-1.5">
        {(
          [
            { id: 'bookings', label: 'Bookings' },
            { id: 'profile', label: 'Profile' },
            { id: 'saved', label: `Saved (${savedHalls.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`h-11 rounded-xl text-[14px] font-medium transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-[#f6e6e1] text-[#9f2b4e]'
                : 'text-[#606875] hover:bg-[#faf7f2] hover:text-[#1f2430]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* BOOKINGS TAB */}
      {tab === 'bookings' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-[40px] sm:text-[48px] font-medium leading-[1.1] text-[#1f2430]">
                My bookings
              </h1>
              <p className="mt-2 text-[15px] text-[#606875]">
                Your dates, your plans, and every next step, together.
              </p>
            </div>
            <Link
              href="/book"
              className="inline-flex h-11 w-fit items-center justify-center rounded-full bg-[#9f2b4e] px-6 text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors"
            >
              Plan new event
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#e8e2da] bg-white p-1">
            <button
              type="button"
              onClick={() => setBookingFilter('upcoming')}
              className={`h-10 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                bookingFilter === 'upcoming'
                  ? 'bg-[#f6e6e1] text-[#9f2b4e]'
                  : 'text-[#606875] hover:text-[#1f2430]'
              }`}
            >
              Upcoming ({upcomingBookings.length})
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('past')}
              className={`h-10 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                bookingFilter === 'past'
                  ? 'bg-[#f6e6e1] text-[#9f2b4e]'
                  : 'text-[#606875] hover:text-[#1f2430]'
              }`}
            >
              Past ({pastBookings.length})
            </button>
          </div>

          {shownBookings.length === 0 ? (
            <div className="rounded-2xl border border-[#e8e2da] bg-white p-12 text-center">
              <h3 className="font-serif text-[28px] font-medium text-[#1f2430]">
                {bookingFilter === 'upcoming'
                  ? 'No upcoming bookings yet'
                  : 'No past bookings yet'}
              </h3>
              <p className="mx-auto mt-2 max-w-[400px] text-[14px] text-[#606875]">
                Explore our curated wedding halls and services to reserve your celebration date.
              </p>
              <Link
                href="/halls"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#9f2b4e] px-7 text-[14px] font-medium text-white hover:bg-[#861f3e]"
              >
                Explore Venues
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {shownBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#e8e2da] bg-white"
                >
                  {booking.halls?.cover_image && (
                    <div className="relative h-48 w-full overflow-hidden bg-[#f6e6e1]/40">
                      <Image
                        src={booking.halls.cover_image}
                        alt={booking.halls?.name || 'Venue'}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <StatusBadge status={booking.status} />
                      <StatusBadge status={booking.payment_status} />
                    </div>
                    <h3 className="font-serif text-[26px] font-medium leading-[32px] text-[#1f2430]">
                      {booking.halls?.name || 'Wedding Venue'}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#606875]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#9f2b4e]" />
                        {booking.event_date
                          ? new Date(`${booking.event_date}T00:00:00`).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : '—'}
                      </span>
                      {booking.halls?.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#9f2b4e]" />
                          {booking.halls.city}
                        </span>
                      )}
                      {booking.guest_count && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#9f2b4e]" />
                          {booking.guest_count} guests
                        </span>
                      )}
                    </div>

                    <div className="mt-4 rounded-xl bg-[#faf7f2] border border-[#e8e2da] p-3.5 text-[13px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#606875]">Total amount</span>
                        <span className="font-semibold text-[#9f2b4e]">
                          ₹{Number(booking.total_amount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[12px] text-[#606875]">
                        <span>Advance required</span>
                        <span>₹{Number(booking.advance_amount || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      className="mt-5 flex h-11 w-full items-center justify-center rounded-full bg-[#9f2b4e] text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors cursor-pointer"
                    >
                      View booking details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PROFILE TAB */}
      {tab === 'profile' && (
        <div className="max-w-[640px]">
          <h1 className="font-serif text-[40px] font-medium text-[#1f2430]">Profile</h1>
          <p className="mt-2 text-[15px] text-[#606875] mb-8">
            Keep your contact information up to date for seamless booking coordination.
          </p>

          <form
            onSubmit={saveProfile}
            className="rounded-2xl border border-[#e8e2da] bg-white p-6 sm:p-8 space-y-5"
          >
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Email address</label>
              <input
                type="email"
                value={userEmail}
                disabled
                className="tws-input h-11 w-full px-3.5 text-[14px] bg-[#eef0f3] text-[#606875] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Full name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="tws-input h-11 w-full px-3.5 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Phone number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 90000 00000"
                className="tws-input h-11 w-full px-3.5 text-[14px]"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#9f2b4e] px-7 text-[14px] font-medium text-white hover:bg-[#861f3e] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingProfile ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </div>
      )}

      {/* SAVED TAB */}
      {tab === 'saved' && (
        <div>
          <h1 className="font-serif text-[40px] font-medium text-[#1f2430]">Saved venues</h1>
          <p className="mt-2 text-[15px] text-[#606875] mb-8">
            Venues you shortlisted while exploring. Saved locally in your browser.
          </p>

          {savedHalls.length === 0 ? (
            <div className="rounded-2xl border border-[#e8e2da] bg-white p-12 text-center">
              <Heart className="mx-auto mb-4 h-9 w-9 text-[#c9a66b]" />
              <h3 className="font-serif text-[26px] font-medium text-[#1f2430]">
                No saved venues yet
              </h3>
              <p className="mt-2 text-[14px] text-[#606875]">
                Tap the heart icon on any venue card to shortlist it here.
              </p>
              <Link
                href="/halls"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#9f2b4e] px-7 text-[14px] font-medium text-white hover:bg-[#861f3e]"
              >
                Browse halls
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {savedHalls.map((h) => (
                <div
                  key={h.id}
                  className="overflow-hidden rounded-2xl border border-[#e8e2da] bg-white flex flex-col"
                >
                  {h.cover_image && (
                    <div className="relative h-44 w-full bg-[#f6e6e1]/40">
                      <Image
                        src={h.cover_image}
                        alt={h.name}
                        fill
                        sizes="33vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-serif text-[24px] font-medium text-[#1f2430]">{h.name}</h3>
                    <p className="text-[13px] text-[#606875] mt-1">{h.city}</p>
                    <p className="mt-3 text-[18px] font-semibold text-[#9f2b4e]">
                      ₹{Number(h.base_price || 0).toLocaleString('en-IN')}{' '}
                      <span className="text-[12px] font-normal text-[#606875]">/ day</span>
                    </p>
                    <div className="mt-auto pt-4 flex items-center gap-2">
                      <Link
                        href={`/book?hall=${h.id}`}
                        className="flex h-10 flex-1 items-center justify-center rounded-full bg-[#9f2b4e] text-[13px] font-medium text-white hover:bg-[#861f3e]"
                      >
                        Book Now
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeSaved(h.id)}
                        aria-label="Remove saved venue"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e2da] text-[#606875] hover:border-[#b42318] hover:text-[#b42318] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1f2430]/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full max-w-[600px] max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e8e2da] bg-white p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#e8e2da] pb-4">
              <div>
                <p className="tws-eyebrow text-[#606875]">Booking Detail</p>
                <h2 className="font-serif text-[28px] font-medium text-[#1f2430]">
                  {selectedBooking.halls?.name || 'Wedding Booking'}
                </h2>
                <p className="mt-1 font-mono text-[12px] text-[#606875]">
                  ID: {selectedBooking.id}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close detail"
                onClick={() => setSelectedBooking(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e2da] text-[#1f2430] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <StatusBadge status={selectedBooking.status} />
              <StatusBadge status={selectedBooking.payment_status} />
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 text-[13px]">
              <div>
                <dt className="text-[#606875]">Event date</dt>
                <dd className="mt-0.5 font-medium text-[#1f2430]">
                  {selectedBooking.event_date
                    ? new Date(`${selectedBooking.event_date}T00:00:00`).toLocaleDateString('en-IN')
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#606875]">Event type</dt>
                <dd className="mt-0.5 font-medium text-[#1f2430]">
                  {selectedBooking.event_type || 'Wedding'}
                </dd>
              </div>
              <div>
                <dt className="text-[#606875]">Guests</dt>
                <dd className="mt-0.5 font-medium text-[#1f2430]">
                  {selectedBooking.guest_count || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#606875]">Contact</dt>
                <dd className="mt-0.5 font-medium text-[#1f2430]">
                  {selectedBooking.customer_name || '—'}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-2 rounded-2xl border border-[#e8e2da] bg-[#faf7f2] p-5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#606875]">Venue rental</span>
                <span className="font-medium text-[#1f2430]">
                  ₹{Number(selectedBooking.hall_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              {Number(selectedBooking.food_amount || 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#606875]">Catering</span>
                  <span className="font-medium text-[#1f2430]">
                    ₹{Number(selectedBooking.food_amount).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              {Number(selectedBooking.decoration_amount || 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#606875]">Decoration</span>
                  <span className="font-medium text-[#1f2430]">
                    ₹{Number(selectedBooking.decoration_amount).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              {Number(selectedBooking.photography_amount || 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#606875]">Photography</span>
                  <span className="font-medium text-[#1f2430]">
                    ₹{Number(selectedBooking.photography_amount).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#e8e2da] pt-2">
                <span className="text-[#606875]">GST</span>
                <span className="font-medium text-[#1f2430]">
                  ₹{Number(selectedBooking.gst_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#e8e2da] pt-2 text-[15px] font-semibold">
                <span className="text-[#1f2430]">Total</span>
                <span className="text-[#9f2b4e]">
                  ₹{Number(selectedBooking.total_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-[12px] text-[#606875]">
                <span>Advance</span>
                <span>₹{Number(selectedBooking.advance_amount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[12px] text-[#606875]">
                <span>Balance</span>
                <span>₹{Number(selectedBooking.balance_amount || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {selectedBooking.razorpay_payment_id && (
              <p className="mt-4 text-[12px] text-[#606875]">
                Razorpay Payment ID:{' '}
                <span className="font-mono text-[#1f2430]">
                  {selectedBooking.razorpay_payment_id}
                </span>
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print summary
              </button>
              <Link
                href="/contact"
                className="inline-flex h-10 items-center rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#606875] hover:border-[#9f2b4e] hover:text-[#9f2b4e]"
              >
                Need changes or cancellation?
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
