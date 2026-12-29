import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { RevenueChart } from '@/components/admin/RevenueChart';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CalendarCheck, TrendingUp, Building2, Wallet } from 'lucide-react';

export const metadata = {
  title: 'Admin Dashboard — TheWeddingSpace',
};

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [
    { count: bookingsCount },
    { count: hallsCount },
    { data: allBookings },
  ] = await Promise.all([
    supabase.from('bookings').select('*', { count: 'exact', head: true }),
    supabase.from('halls').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase
      .from('bookings')
      .select('id, customer_name, event_date, guest_count, total_amount, advance_amount, balance_amount, status, payment_status, created_at, halls(name)')
      .order('created_at', { ascending: false }),
  ]);

  const bookings = allBookings || [];
  const confirmedBookings = bookings.filter((b: any) =>
    ['confirmed', 'completed'].includes(b.status)
  );
  const totalRevenue = confirmedBookings.reduce(
    (acc: number, curr: any) => acc + Number(curr.total_amount || 0),
    0
  );
  const pendingBalance = bookings
    .filter((b: any) => b.status !== 'cancelled' && b.payment_status !== 'paid')
    .reduce((acc: number, curr: any) => acc + Number(curr.balance_amount || 0), 0);

  // Build monthly revenue trend from real bookings
  const monthMap = new Map<string, number>();
  bookings.forEach((b: any) => {
    if (b.status === 'cancelled') return;
    const d = b.event_date ? new Date(`${b.event_date}T00:00:00`) : new Date(b.created_at);
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    monthMap.set(label, (monthMap.get(label) || 0) + Number(b.total_amount || 0));
  });
  const chartData = Array.from(monthMap.entries())
    .slice(-6)
    .map(([month, revenue]) => ({ month, revenue }));

  const todayISO = new Date().toISOString().split('T')[0];
  const upcomingEvents = bookings
    .filter((b: any) => b.status !== 'cancelled' && String(b.event_date || '') >= todayISO)
    .slice(0, 4);
  const recentBookings = bookings.slice(0, 6);

  return (
    <div className="space-y-6 max-w-[1280px]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
            Dashboard
          </h1>
          <p className="mt-1 text-[14px] text-[#606875]">
            A clear view of your celebrations, bookings, and business performance.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/halls/new"
            className="inline-flex h-10 items-center justify-center rounded-full border border-[#e8e2da] bg-white px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
          >
            Add hall
          </Link>
          <Link
            href="/admin/bookings"
            className="inline-flex h-10 items-center justify-center rounded-full bg-[#9f2b4e] px-5 text-[13px] font-medium text-white hover:bg-[#861f3e] transition-colors"
          >
            Manage bookings
          </Link>
        </div>
      </div>

      {/* KPI Row (Figma 19:3751) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#e8e2da] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[#606875]">
            <span>Bookings</span>
            <CalendarCheck className="h-4 w-4 text-[#9f2b4e]" />
          </div>
          <p className="mt-3 text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
            {bookingsCount || 0}
          </p>
          <p className="mt-1 text-[12px] text-[#606875]">
            {confirmedBookings.length} confirmed or completed
          </p>
        </div>

        <div className="rounded-2xl border border-[#e8e2da] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[#606875]">
            <span>Confirmed revenue</span>
            <TrendingUp className="h-4 w-4 text-[#3f7d5b]" />
          </div>
          <p className="mt-3 text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[12px] text-[#3f7d5b]">Across confirmed events</p>
        </div>

        <div className="rounded-2xl border border-[#e8e2da] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[#606875]">
            <span>Pending balances</span>
            <Wallet className="h-4 w-4 text-[#b7791f]" />
          </div>
          <p className="mt-3 text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
            ₹{pendingBalance.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[12px] text-[#606875]">Awaiting final settlement</p>
        </div>

        <div className="rounded-2xl border border-[#e8e2da] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[#606875]">
            <span>Active halls</span>
            <Building2 className="h-4 w-4 text-[#9f2b4e]" />
          </div>
          <p className="mt-3 text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
            {hallsCount || 0}
          </p>
          <p className="mt-1 text-[12px] text-[#606875]">Published on marketplace</p>
        </div>
      </div>

      {/* Revenue Overview Chart */}
      <section className="rounded-2xl border border-[#e8e2da] bg-white p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[19px] font-semibold text-[#1f2430]">Revenue overview</h2>
          <span className="text-[12px] text-[#606875]">Based on live bookings</span>
        </div>
        <RevenueChart data={chartData} />
      </section>

      {/* Upcoming Events */}
      <section className="rounded-2xl border border-[#e8e2da] bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[19px] font-semibold text-[#1f2430]">Upcoming events</h2>
          <Link href="/admin/bookings" className="text-[13px] font-medium text-[#9f2b4e] hover:underline">
            View all
          </Link>
        </div>
        {upcomingEvents.length === 0 ? (
          <p className="py-6 text-[13.5px] text-[#606875]">No upcoming events scheduled yet.</p>
        ) : (
          <div className="divide-y divide-[#e8e2da]/70">
            {upcomingEvents.map((ev: any) => (
              <div key={ev.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                <div className="flex items-center gap-4">
                  <span className="w-[62px] text-[12px] font-semibold uppercase text-[#9f2b4e]">
                    {ev.event_date
                      ? new Date(`${ev.event_date}T00:00:00`).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })
                      : 'TBD'}
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#1f2430]">
                      {ev.customer_name || 'Guest'}
                    </p>
                    <p className="text-[12px] text-[#606875]">
                      {ev.halls?.name || 'Venue'} · {ev.guest_count || '—'} guests
                    </p>
                  </div>
                </div>
                <StatusBadge status={ev.status} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Bookings */}
      <section className="space-y-3">
        <h2 className="text-[19px] font-semibold text-[#1f2430]">Recent bookings</h2>
        <div className="overflow-x-auto rounded-2xl border border-[#e8e2da] bg-white">
          <table className="w-full text-[13.5px]">
            <thead className="bg-[#faf7f2] border-b border-[#e8e2da]">
              <tr>
                <th className="px-5 py-3 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                  Booking ID
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                  Customer
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                  Event date
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                  Guests
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                  Total
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e2da]/70">
              {recentBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#606875]">
                    No bookings recorded yet.
                  </td>
                </tr>
              ) : (
                recentBookings.map((b: any) => (
                  <tr key={b.id} className="hover:bg-[#faf7f2]/60">
                    <td className="px-5 py-3.5 font-mono text-[12px] text-[#606875]">
                      {String(b.id).slice(0, 8)}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#1f2430]">
                      {b.customer_name || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-[#606875]">
                      {b.event_date
                        ? new Date(`${b.event_date}T00:00:00`).toLocaleDateString('en-IN')
                        : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-[#606875]">{b.guest_count || '—'}</td>
                    <td className="px-5 py-3.5 font-medium text-[#3f7d5b]">
                      ₹{Number(b.total_amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
