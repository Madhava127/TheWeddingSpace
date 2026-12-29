'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { CalendarOff, Trash2, Plus } from 'lucide-react';

export default function AdminAvailabilityPage() {
  const [halls, setHalls] = useState<any[]>([]);
  const [blocked, setBlocked] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hallId, setHallId] = useState('');
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  async function load() {
    setLoading(true);
    const [{ data: h }, { data: b }] = await Promise.all([
      supabase.from('halls').select('id, name, city').order('name'),
      supabase.from('hall_blocked_dates').select('*, halls(name)').order('blocked_date', { ascending: true }),
    ]);
    setHalls(h || []);
    if (!hallId && h && h[0]) setHallId(h[0].id);
    setBlocked(b || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!hallId || !date) return toast.error('Select a hall and date');
    setSaving(true);
    const { error } = await supabase.from('hall_blocked_dates').insert({
      hall_id: hallId,
      blocked_date: date,
      reason: reason.trim() || 'Blocked by admin',
    });
    if (error) toast.error(error.message);
    else {
      toast.success('Date blocked');
      setDate('');
      setReason('');
      load();
    }
    setSaving(false);
  }

  async function handleUnblock(id: string) {
    const { error } = await supabase.from('hall_blocked_dates').delete().eq('id', id);
    if (error) toast.error(error.message);
    else {
      toast.success('Date unblocked');
      load();
    }
  }

  return (
    <div className="space-y-6 max-w-[1040px]">
      <div>
        <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
          Availability
        </h1>
        <p className="mt-1 text-[14px] text-[#606875]">
          Block or unblock maintenance and offline-booked dates for any hall.
        </p>
      </div>

      <form
        onSubmit={handleBlock}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-[#e8e2da] bg-white p-6 md:grid-cols-[1.2fr_1fr_1.2fr_auto] md:items-end"
      >
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Venue</label>
          <select
            value={hallId}
            onChange={(e) => setHallId(e.target.value)}
            className="tws-input h-11 w-full px-3 text-[14px]"
          >
            {halls.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Date</label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="tws-input h-11 w-full px-3 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Reason</label>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Offline booking / Maintenance"
            className="tws-input h-11 w-full px-3.5 text-[14px]"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#9f2b4e] px-6 text-[13px] font-medium text-white hover:bg-[#861f3e] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Block date
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#e8e2da] bg-white">
        <table className="w-full text-[13.5px]">
          <thead className="bg-[#faf7f2] border-b border-[#e8e2da]">
            <tr>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Venue
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Blocked date
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Reason
              </th>
              <th className="px-5 py-3.5 text-right text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8e2da]/70">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[#606875]">
                  Loading blocked dates…
                </td>
              </tr>
            ) : blocked.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-[#606875]">
                  <CalendarOff className="mx-auto mb-2 h-6 w-6 text-[#606875]/60" />
                  No blocked dates configured.
                </td>
              </tr>
            ) : (
              blocked.map((b) => (
                <tr key={b.id} className="hover:bg-[#faf7f2]/60">
                  <td className="px-5 py-3.5 font-medium text-[#1f2430]">
                    {b.halls?.name || 'Venue'}
                  </td>
                  <td className="px-5 py-3.5 text-[#9f2b4e] font-medium">
                    {new Date(`${b.blocked_date}T00:00:00`).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-5 py-3.5 text-[#606875]">{b.reason || '—'}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleUnblock(b.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e8e2da] text-[#b42318] hover:bg-[#fff0ed] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
