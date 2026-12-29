'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('contact_enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    setEnquiries(data || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from('contact_enquiries').update({ status }).eq('id', id);
    if (error) toast.error(error.message);
    else {
      toast.success('Enquiry updated');
      load();
    }
  }

  return (
    <div className="space-y-6 max-w-[1280px]">
      <div>
        <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
          Enquiries
        </h1>
        <p className="mt-1 text-[14px] text-[#606875]">
          Messages submitted through the public Contact page.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e8e2da] bg-white">
        <table className="w-full text-[13.5px]">
          <thead className="bg-[#faf7f2] border-b border-[#e8e2da]">
            <tr>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                From
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Message
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Received
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8e2da]/70">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[#606875]">
                  Loading enquiries…
                </td>
              </tr>
            ) : enquiries.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-[#606875]">
                  No contact enquiries yet.
                </td>
              </tr>
            ) : (
              enquiries.map((e) => (
                <tr key={e.id} className="hover:bg-[#faf7f2]/60">
                  <td className="px-5 py-3.5 align-top">
                    <div className="font-semibold text-[#1f2430]">{e.name}</div>
                    <div className="text-[12px] text-[#606875]">{e.email}</div>
                    {e.phone && <div className="text-[12px] text-[#606875]">{e.phone}</div>}
                  </td>
                  <td className="px-5 py-3.5 max-w-[420px] text-[#1f2430] align-top">
                    {e.message || '—'}
                  </td>
                  <td className="px-5 py-3.5 text-[#606875] whitespace-nowrap align-top">
                    {e.created_at ? new Date(e.created_at).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="px-5 py-3.5 align-top">
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        status={e.status === 'resolved' ? 'completed' : 'new'}
                        label={e.status === 'resolved' ? 'Resolved' : 'New'}
                      />
                      <select
                        value={e.status || 'new'}
                        onChange={(ev) => updateStatus(e.id, ev.target.value)}
                        className="tws-input h-8 px-2 text-[12px]"
                      >
                        <option value="new">New</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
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
