'use client';

import { useMemo, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { Search, Download, X, Trash2, AlertTriangle, RefreshCw } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';

function getSuspiciousFlags(booking: any, allBookings: any[]): string[] {
  const flags: string[] = [];
  const phoneDigits = String(booking.customer_phone || '').replace(/\D/g, '');
  if (booking.customer_phone && phoneDigits.length < 10) {
    flags.push('Short phone');
  }
  const email = String(booking.customer_email || '').toLowerCase();
  if (/test|fake|spam|asdf|qwerty|example\.com/.test(email)) {
    flags.push('Test/spam email');
  }
  if (booking.status === 'pending' && booking.payment_status === 'unpaid' && booking.created_at) {
    const ageHours = (Date.now() - new Date(booking.created_at).getTime()) / (1000 * 60 * 60);
    if (ageHours >= 24) {
      flags.push('Unpaid 24h+');
    }
  }
  const dupCount = allBookings.filter(
    (b) =>
      !b.deleted_at &&
      b.id !== booking.id &&
      b.hall_id === booking.hall_id &&
      b.event_date === booking.event_date &&
      b.customer_email === booking.customer_email
  ).length;
  if (dupCount > 0) {
    flags.push('Duplicate');
  }
  return flags;
}

export function BookingsManager({ initialBookings }: { initialBookings: any[] }) {
  const [bookings, setBookings] = useState<any[]>(initialBookings);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showDeleted, setShowDeleted] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  const deletedCount = useMemo(
    () => bookings.filter((b) => Boolean(b.deleted_at)).length,
    [bookings]
  );

  const activeBookings = useMemo(
    () => bookings.filter((b) => !b.deleted_at),
    [bookings]
  );

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    const source = showDeleted ? bookings.filter((b) => Boolean(b.deleted_at)) : activeBookings;

    return source.filter((b) => {
      if (!showDeleted && statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (lq) {
        const hay = `${b.id || ''} ${b.customer_name || ''} ${b.customer_email || ''} ${b.customer_phone || ''} ${b.halls?.name || ''}`.toLowerCase();
        if (!hay.includes(lq)) return false;
      }
      return true;
    });
  }, [bookings, activeBookings, showDeleted, q, statusFilter]);

  const refreshBookings = async () => {
    setRefreshing(true);
    const { data, error } = await supabase
      .from('bookings')
      .select('*, halls(name)')
      .order('created_at', { ascending: false });
    if (error) {
      toast.error(error.message || 'Could not refresh bookings.');
    } else if (data) {
      setBookings(data);
    }
    setRefreshing(false);
  };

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

  const confirmDeleteBooking = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/bookings/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: deleteReason.trim() || 'Marked as fake or suspicious by admin',
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to delete booking.');
      } else {
        toast.success(data.message || 'Booking deleted.');
        setDeleteTarget(null);
        setDeleteReason('');
        if (selected?.id === deleteTarget.id) setSelected(null);
        await refreshBookings();
      }
    } catch {
      toast.error('Network error while deleting booking.');
    } finally {
      setDeleting(false);
    }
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
            Manage reservations, payment statuses, and safely remove fake or suspicious bookings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={refreshBookings}
            disabled={refreshing}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#e8e2da] bg-white px-4 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-[#e8e2da] bg-white px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 rounded-2xl border border-[#e8e2da] bg-white p-4">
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
              onClick={() => {
                setShowDeleted(false);
                setStatusFilter(st);
              }}
              className={`h-9 rounded-full px-3.5 text-[12px] font-medium capitalize transition-colors cursor-pointer ${
                !showDeleted && statusFilter === st
                  ? 'bg-[#f6e6e1] text-[#9f2b4e]'
                  : 'bg-[#faf7f2] text-[#606875] hover:text-[#1f2430]'
              }`}
            >
              {st}
            </button>
          ))}
          {deletedCount > 0 && (
            <button
              type="button"
              onClick={() => setShowDeleted((v) => !v)}
              className={`h-9 rounded-full px-3.5 text-[12px] font-medium transition-colors cursor-pointer ${
                showDeleted
                  ? 'bg-[#fff0ed] text-[#b42318] border border-[#f6d0c9]'
                  : 'bg-[#faf7f2] text-[#606875] hover:text-[#b42318]'
              }`}
            >
              Deleted ({deletedCount})
            </button>
          )}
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
                  {showDeleted
                    ? 'No deleted bookings in the archive.'
                    : 'No bookings match your current filters.'}
                </td>
              </tr>
            ) : (
              filtered.map((b) => {
                const flags = !showDeleted ? getSuspiciousFlags(b, activeBookings) : [];
                return (
                  <tr key={b.id} className="hover:bg-[#faf7f2]/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-mono text-[12px] text-[#606875]">
                        {String(b.id).slice(0, 8)}
                      </div>
                      {flags.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {flags.map((flag) => (
                            <span
                              key={flag}
                              className="inline-flex items-center gap-1 rounded-full border border-[#f2deb6] bg-[#fff4df] px-2 py-0.5 text-[10px] font-medium text-[#b7791f]"
                            >
                              <AlertTriangle className="h-2.5 w-2.5" />
                              {flag}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#1f2430]">{b.customer_name || '—'}</div>
                      <div className="text-[12px] text-[#606875]">
                        {b.customer_phone || b.customer_email || ''}
                      </div>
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
                      <StatusBadge
                        status={b.deleted_at ? 'cancelled' : b.status}
                        label={b.deleted_at ? 'Deleted' : undefined}
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={b.payment_status} />
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelected(b)}
                          className="text-[13px] font-medium text-[#9f2b4e] hover:underline cursor-pointer"
                        >
                          View details
                        </button>
                        {!b.deleted_at && (
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget(b);
                              setDeleteReason('');
                            }}
                            title="Delete fake or suspicious booking"
                            aria-label={`Delete booking ${b.id}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e8e2da] text-[#b42318] hover:bg-[#fff0ed] hover:border-[#f6d0c9] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[12px] text-[#606875]">
        Showing {filtered.length} of {showDeleted ? deletedCount : activeBookings.length}{' '}
        {showDeleted ? 'deleted' : 'active'} bookings. Yellow indicators highlight records that may warrant review.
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

            {selected.deleted_at && (
              <div className="mt-4 rounded-xl border border-[#f6d0c9] bg-[#fff0ed] p-3.5 text-[13px] text-[#b42318]">
                <strong>Deleted booking:</strong> Removed on{' '}
                {new Date(selected.deleted_at).toLocaleString('en-IN')}.
                {selected.deletion_reason ? ` Reason: ${selected.deletion_reason}` : ''}
              </div>
            )}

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

            {!selected.deleted_at && (
              <>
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

                <div className="mt-6 flex justify-end border-t border-[#e8e2da] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteTarget(selected);
                      setDeleteReason('');
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[#f6d0c9] bg-[#fff0ed] px-5 text-[13px] font-medium text-[#b42318] hover:bg-[#fee4e0] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete booking
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete Booking Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#1f2430]/60 p-4 backdrop-blur-xs"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-[500px] rounded-3xl border border-[#e8e2da] bg-white p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff0ed] text-[#b42318]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-[26px] font-medium text-[#1f2430]">
                  Delete this booking?
                </h2>
                <p className="mt-1 text-[13.5px] text-[#606875]">
                  The customer&apos;s account will <strong>not</strong> be deleted, and no automatic Razorpay refund will be issued.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[#e8e2da] bg-[#faf7f2] p-4 space-y-1.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#606875]">Booking ID</span>
                <span className="font-mono text-[12px] text-[#1f2430]">
                  {String(deleteTarget.id).slice(0, 12)}…
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#606875]">Customer</span>
                <span className="font-medium text-[#1f2430]">
                  {deleteTarget.customer_name || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#606875]">Venue</span>
                <span className="font-medium text-[#1f2430]">
                  {deleteTarget.halls?.name || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#606875]">Event date</span>
                <span className="text-[#1f2430]">
                  {deleteTarget.event_date
                    ? new Date(`${deleteTarget.event_date}T00:00:00`).toLocaleDateString('en-IN')
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#606875]">Total</span>
                <span className="font-semibold text-[#9f2b4e]">
                  ₹{Number(deleteTarget.total_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-[#606875]">Status / Payment</span>
                <div className="flex gap-1.5">
                  <StatusBadge status={deleteTarget.status} />
                  <StatusBadge status={deleteTarget.payment_status} />
                </div>
              </div>
            </div>

            {deleteTarget.payment_status !== 'unpaid' && (
              <div className="mt-4 rounded-xl border border-[#f2deb6] bg-[#fff4df] p-3 text-[12.5px] text-[#856435]">
                This booking has a non-unpaid status. Soft deletion preserves associated payment transaction records (requires{' '}
                <code className="font-mono">0003_booking_soft_delete.sql</code>).
              </div>
            )}

            <div className="mt-4">
              <label className="mb-1.5 block text-[12.5px] font-medium text-[#1f2430]">
                Reason for deletion (optional)
              </label>
              <input
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="e.g. Spam submission / Duplicate test booking"
                className="tws-input h-10 w-full px-3.5 text-[13px]"
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="h-10 rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] disabled:opacity-60 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteBooking}
                className="h-10 rounded-full bg-[#b42318] px-6 text-[13px] font-medium text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
