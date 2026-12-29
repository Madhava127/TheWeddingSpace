import { createClient } from '@/lib/supabase/server';
import { StatusBadge } from '@/components/ui/StatusBadge';

export const metadata = {
  title: 'Customers — Admin — TheWeddingSpace',
};

export default async function AdminCustomersPage() {
  const supabase = await createClient();
  const [{ data: profiles }, { data: bookings }] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('bookings').select('user_id, total_amount'),
  ]);

  const stats = new Map<string, { count: number; total: number }>();
  (bookings || []).forEach((b: any) => {
    if (!b.user_id) return;
    const prev = stats.get(b.user_id) || { count: 0, total: 0 };
    stats.set(b.user_id, {
      count: prev.count + 1,
      total: prev.total + Number(b.total_amount || 0),
    });
  });

  const rows = profiles || [];

  return (
    <div className="space-y-6 max-w-[1280px]">
      <div>
        <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
          Customers
        </h1>
        <p className="mt-1 text-[14px] text-[#606875]">
          Registered customer accounts and booking activity overview.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e8e2da] bg-white">
        <table className="w-full text-[13.5px]">
          <thead className="bg-[#faf7f2] border-b border-[#e8e2da]">
            <tr>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Customer
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Phone
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Role
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Bookings
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Total Value
              </th>
              <th className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-wider text-[#606875]">
                Joined
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8e2da]/70">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-[#606875]">
                  No registered profiles found.
                </td>
              </tr>
            ) : (
              rows.map((p: any) => {
                const st = stats.get(p.id) || { count: 0, total: 0 };
                return (
                  <tr key={p.id} className="hover:bg-[#faf7f2]/60">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#1f2430]">{p.full_name || '—'}</div>
                      <div className="text-[12px] text-[#606875]">{p.email || ''}</div>
                    </td>
                    <td className="px-5 py-3.5 text-[#606875]">{p.phone || '—'}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        tone={p.role === 'admin' ? 'brand' : 'neutral'}
                        label={p.role === 'admin' ? 'Admin' : 'Customer'}
                      />
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#1f2430]">{st.count}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#9f2b4e]">
                      ₹{st.total.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3.5 text-[#606875]">
                      {p.created_at ? new Date(p.created_at).toLocaleDateString('en-IN') : '—'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
