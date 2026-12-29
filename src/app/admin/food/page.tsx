'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { Trash2, Pencil, Plus, X } from 'lucide-react';
import DataTable from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function AdminFoodPage() {
  const [items, setItems] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  async function load() {
    setLoading(true);
    const [{ data: i }, { data: c }] = await Promise.all([
      supabase.from('food_items').select('*').order('created_at', { ascending: false }),
      supabase.from('food_categories').select('*').order('sort_order'),
    ]);
    setItems(i || []);
    setCats(c || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save(form: any) {
    if (isNew) {
      const { error } = await supabase.from('food_items').insert(form);
      if (error) return toast.error(error.message);
      toast.success('Menu item created');
    } else {
      const { error } = await supabase.from('food_items').update(form).eq('id', form.id);
      if (error) return toast.error(error.message);
      toast.success('Menu item updated');
    }
    setEditing(null);
    setIsNew(false);
    load();
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const { error } = await supabase.from('food_items').delete().eq('id', deleteId);
    if (error) toast.error(error.message);
    else {
      toast.success('Item deleted');
      load();
    }
    setDeleteId(null);
  }

  const columns = [
    { key: 'name', label: 'Dish name', render: (r: any) => <span className="font-semibold text-[#1f2430]">{r.name}</span> },
    {
      key: 'category_id',
      label: 'Category',
      render: (r: any) => cats.find((c) => c.id === r.category_id)?.name || '—',
    },
    { key: 'cuisine', label: 'Cuisine' },
    {
      key: 'is_veg',
      label: 'Type',
      render: (r: any) => (
        <StatusBadge
          tone={r.is_veg ? 'success' : 'error'}
          label={r.is_veg ? 'Veg' : 'Non-Veg'}
        />
      ),
    },
    {
      key: 'price_per_plate',
      label: '₹ / plate',
      render: (r: any) => (
        <span className="font-semibold text-[#9f2b4e]">
          ₹{Number(r.price_per_plate || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (r: any) => (
        <StatusBadge
          status={r.is_active ? 'active' : 'inactive'}
          label={r.is_active ? 'Active' : 'Hidden'}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r: any) => (
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditing(r);
              setIsNew(false);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e8e2da] text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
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
            Food &amp; Catering
          </h1>
          <p className="mt-1 text-[14px] text-[#606875]">
            Manage vegetarian and non-vegetarian dishes, categories, and per-plate rates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing({
              name: '',
              cuisine: '',
              price_per_plate: 0,
              description: '',
              is_veg: true,
              category_id: cats[0]?.id || '',
              is_active: true,
            });
            setIsNew(true);
          }}
          className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-[#9f2b4e] px-5 text-[13px] font-medium text-white hover:bg-[#861f3e] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add menu item
        </button>
      </div>

      <DataTable
        columns={columns}
        data={items}
        searchKeys={['name', 'cuisine']}
        loading={loading}
        emptyMessage="No menu items yet."
      />

      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2430]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e8e2da] bg-white p-6 sm:p-8 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-[28px] font-medium text-[#1f2430]">
                {isNew ? 'Add menu item' : 'Edit menu item'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setIsNew(false);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e2da] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Name</label>
                <input
                  value={editing.name || ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="tws-input h-11 w-full px-3.5 text-[14px]"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Category</label>
                  <select
                    value={editing.category_id || ''}
                    onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}
                    className="tws-input h-11 w-full px-3 text-[14px]"
                  >
                    <option value="">— None —</option>
                    {cats.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Price / plate (₹)
                  </label>
                  <input
                    type="number"
                    value={editing.price_per_plate || 0}
                    onChange={(e) => setEditing({ ...editing, price_per_plate: +e.target.value })}
                    className="tws-input h-11 w-full px-3.5 text-[14px]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Cuisine</label>
                <input
                  value={editing.cuisine || ''}
                  onChange={(e) => setEditing({ ...editing, cuisine: e.target.value })}
                  className="tws-input h-11 w-full px-3.5 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Description</label>
                <textarea
                  rows={3}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="tws-input w-full p-3.5 text-[14px] resize-none"
                />
              </div>
              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#1f2430] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_veg)}
                    onChange={(e) => setEditing({ ...editing, is_veg: e.target.checked })}
                    className="h-4 w-4 accent-[#3f7d5b]"
                  />
                  Vegetarian
                </label>
                <label className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#1f2430] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_active)}
                    onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                    className="h-4 w-4 accent-[#9f2b4e]"
                  />
                  Active
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setIsNew(false);
                }}
                className="h-10 rounded-full border border-[#e8e2da] px-5 text-[13px] font-medium text-[#1f2430] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => save(editing)}
                className="h-10 rounded-full bg-[#9f2b4e] px-6 text-[13px] font-medium text-white hover:bg-[#861f3e] cursor-pointer"
              >
                Save item
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2430]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[420px] rounded-2xl border border-[#e8e2da] bg-white p-6 shadow-2xl">
            <h2 className="font-serif text-[26px] font-medium text-[#1f2430]">Delete menu item?</h2>
            <p className="mt-2 text-[14px] text-[#606875]">
              This dish will be removed from the catering catalog.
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
                className="h-10 rounded-full bg-[#b42318] px-5 text-[13px] font-medium text-white cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
