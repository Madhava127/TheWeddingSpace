'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import DataTable from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function AdminHallsPage() {
  const [halls, setHalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('halls')
      .select('*')
      .order('created_at', { ascending: false });
    setHalls(data || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleActive(id: string, val: boolean) {
    const { error } = await supabase.from('halls').update({ is_active: val }).eq('id', id);
    if (error) toast.error(error.message);
    else {
      toast.success(val ? 'Hall published' : 'Hall hidden');
      load();
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const { error } = await supabase.from('halls').delete().eq('id', deleteId);
    if (error) toast.error(error.message);
    else {
      toast.success('Hall deleted');
      load();
    }
    setDeleteId(null);
  }

  const columns = [
    { key: 'name', label: 'Hall Name', render: (r: any) => <span className="font-semibold text-[#1f2430]">{r.name}</span> },
    { key: 'city', label: 'City' },
    { key: 'capacity_max', label: 'Capacity', render: (r: any) => `${r.capacity_min ?? 0}–${r.capacity_max ?? 0}` },
    { key: 'base_price', label: 'Base / day', render: (r: any) => <span className="font-semibold text-[#9f2b4e]">₹{Number(r.base_price || 0).toLocaleString('en-IN')}</span> },
    { key: 'price_per_plate_veg', label: 'Veg ₹', render: (r: any) => `₹${Number(r.price_per_plate_veg || 0).toLocaleString('en-IN')}` },
    { key: 'price_per_plate_nonveg', label: 'Non-Veg ₹', render: (r: any) => `₹${Number(r.price_per_plate_nonveg || 0).toLocaleString('en-IN')}` },
    {
      key: 'is_active',
      label: 'Status',
      render: (r: any) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleActive(r.id, !r.is_active);
          }}
          className="cursor-pointer"
        >
          <StatusBadge status={r.is_active ? 'active' : 'inactive'} label={r.is_active ? 'Active' : 'Hidden'} />
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r: any) => (
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/halls/${r.id}/edit`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e8e2da] text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e]"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteId(r.id)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e8e2da] text-[#b42318] hover:bg-[#fff0ed] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-[1280px]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
            Halls
          </h1>
          <p className="mt-1 text-[14px] text-[#606875]">
            Add, edit, publish, and manage wedding venues across your marketplace.
          </p>
        </div>
        <Link
          href="/admin/halls/new"
          className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-[#9f2b4e] px-5 text-[13px] font-medium text-white hover:bg-[#861f3e] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add hall
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={halls}
        searchKeys={['name', 'city']}
        loading={loading}
        emptyMessage="No halls added yet."
      />

      {deleteId && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2430]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[420px] rounded-2xl border border-[#e8e2da] bg-white p-6 shadow-2xl">
            <h2 className="font-serif text-[26px] font-medium text-[#1f2430]">Delete this hall?</h2>
            <p className="mt-2 text-[14px] text-[#606875]">
              This will permanently remove the hall listing from your database.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="h-10 rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#1f2430] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-10 rounded-full bg-[#b42318] px-5 text-[13px] font-medium text-white hover:opacity-90 cursor-pointer"
              >
                Delete hall
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
