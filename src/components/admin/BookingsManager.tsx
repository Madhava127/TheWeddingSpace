'use client';

import { useMemo, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { Search, Download, X } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';

export function BookingsManager({ initialBookings }: { initialBookings: any[] }) {
  const [bookings, setBookings] = useState<any[]>(initialBookings);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<any | null>(null);
  const [updating, setUpdating] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (lq) {
        const hay = `${b.id || ''} ${b.customer_name || ''} ${b.customer_email || ''} ${b.customer_phone || ''} ${b.halls?.name || ''}`.toLowerCase();
        if (!hay.includes(lq)) return false;
      }
      return true;
    });
  }, [bookings, q, statusFilter]);

  const updateStatus = async (id: string, patch: { status?: string; payment_status?: string }) => {
    setUpdating(true);
    const { error } = await supabase.from('bookings').update(patch).eq('id', id);
    if (error) {
      toast.error(error.message);
    } else {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
      setSelected((prev: any) => (prev && prev.id === id ? { ...prev, ...patch } : prev));
      toast.success('Booking updated');
    }
    setUpdating(false);
  };

  const exportCSV = () => {
    const header = ['Booking ID', 'Customer', 'Phone', 'Email', 'Hall', 'Event Date', 'Guests', 'Total', 'Status', 'Payment'];
    const rows = filtered.map((b) => [
      b.id,
      b.customer_name || '',
      b.customer_phone || '',
      b.customer_email || '',
      b.halls?.name || '',
      b.event_date || '',
      b.guest_count || '',
      b.total_amount || 0,
      b.status || '',
      b.payment_status || '',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tws-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 max-w-[1280px]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
            Bookings
          </h1>
          <p className="mt-1 text-[14px] text-[#606875]">
            Manage reservations, payment statuses, and celebration details.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCSV}
          className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-[#e8e2da] bg-white px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 rounded-2xl border border-[#e8e2da] bg-white p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#606875]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by customer, phone, hall, or booking ID..."
            className="tws-input h-10 w-full pl-9 pr-3 text-[13.5px]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-9 rounded-full px-3.5 text-[12px] font-medium capitalize transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#f6e6e1] text-[#9f2b4e]'
                  : 'bg-[#faf7f2] text-[#606875] hover:text-[#1f2430]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#e8e2da] bg-white">
        <table className="w-full text-[13.5px]">
          <thead className="bg-[#faf7f2] border-b border-[#e8e2da]">
            <tr>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Booking ID
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Customer
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Hall
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Event / Guests
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Total
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Status
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Payment
              </th>
              <th className="px-5 py-3.5 text-right text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8e2da]/70">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center text-[#606875]">
                  No bookings match your current filters.
                </td>
              </tr>
            ) : (
              filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#faf7f2]/60 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-[12px] text-[#606875]">
                    {String(b.id).slice(0, 8)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-[#1f2430]">{b.customer_name || '—'}</div>
                    <div className="text-[12px] text-[#606875]">{b.customer_phone || b.customer_email || ''}</div>
                  </td>
                  <td className="px-5 py-3.5 text-[#1f2430]">{b.halls?.name || '—'}</td>
                  <td className="px-5 py-3.5 text-[#606875]">
                    {b.event_date
                      ? new Date(`${b.event_date}T00:00:00`).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '—'}
                    {b.guest_count ? ` · ${b.guest_count}` : ''}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#1f2430]">
                    ₹{Number(b.total_amount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={b.payment_status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(b)}
                      className="text-[13px] font-medium text-[#9f2b4e] hover:underline cursor-pointer"
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[12px] text-[#606875]">
        Showing {filtered.length} of {bookings.length} total bookings.
      </p>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2430]/50 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-[620px] max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e8e2da] bg-white p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#e8e2da] pb-4">
              <div>
                <p className="tws-eyebrow text-[#606875]">Booking Detail</p>
                <h2 className="font-serif text-[28px] font-medium text-[#1f2430]">
                  {selected.halls?.name || 'Reservation'}
                </h2>
                <p className="mt-1 font-mono text-[12px] text-[#606875]">{selected.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e2da] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 text-[13px]">
              <div>
                <p className="text-[#606875]">Customer</p>
                <p className="font-semibold text-[#1f2430]">{selected.customer_name || '—'}</p>
                <p className="text-[12px] text-[#606875]">{selected.customer_email}</p>
                <p className="text-[12px] text-[#606875]">{selected.customer_phone}</p>
              </div>
              <div>
                <p className="text-[#606875]">Event</p>
                <p className="font-semibold text-[#1f2430]">
                  {selected.event_date
                    ? new Date(`${selected.event_date}T00:00:00`).toLocaleDateString('en-IN')
                    : '—'}
                </p>
                <p className="text-[12px] text-[#606875]">
                  {selected.event_type || 'Wedding'} · {selected.guest_count || '—'} guests
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[#e8e2da] bg-[#faf7f2] p-4 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#606875]">Hall</span>
                <span>₹{Number(selected.hall_amount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#606875]">Food</span>
                <span>₹{Number(selected.food_amount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#606875]">Decoration</span>
                <span>₹{Number(selected.decoration_amount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#606875]">Photography</span>
                <span>₹{Number(selected.photography_amount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-[#e8e2da] pt-2">
                <span className="text-[#606875]">GST</span>
                <span>₹{Number(selected.gst_amount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-[#e8e2da] pt-2 text-[15px] font-semibold">
                <span>Total</span>
                <span className="text-[#9f2b4e]">
                  ₹{Number(selected.total_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-[12px] text-[#606875]">
                <span>Advance</span>
                <span>₹{Number(selected.advance_amount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[12px] text-[#606875]">
                <span>Balance</span>
                <span>₹{Number(selected.balance_amount || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {selected.razorpay_payment_id && (
              <p className="mt-4 text-[12px] text-[#606875]">
                Razorpay Payment:{' '}
                <span className="font-mono text-[#1f2430]">{selected.razorpay_payment_id}</span>
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#e8e2da] pt-5">
              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-[#606875]">
                  Booking status
                </label>
                <select
                  disabled={updating}
                  value={selected.status || 'pending'}
                  onChange={(e) => updateStatus(selected.id, { status: e.target.value })}
                  className="tws-input h-10 w-full px-3 text-[13px]"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-[#606875]">
                  Payment status
                </label>
                <select
                  disabled={updating}
                  value={selected.payment_status || 'unpaid'}
                  onChange={(e) => updateStatus(selected.id, { payment_status: e.target.value })}
                  className="tws-input h-10 w-full px-3 text-[13px]"
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="advance_paid">Advance Paid</option>
                  <option value="paid">Paid</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
