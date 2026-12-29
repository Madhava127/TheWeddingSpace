'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { Trash2, Pencil, Plus, X, Clock, Check } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function AdminPhotographyPage() {
  const [pkgs, setPkgs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [featuresText, setFeaturesText] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('photography_packages')
      .select('*')
      .order('created_at', { ascending: false });
    setPkgs(data || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openEdit(p: any) {
    setEditing({ ...p });
    setIsNew(false);
    setFeaturesText((p.features || []).join('\n'));
  }

  function openNew() {
    setEditing({
      name: '',
      description: '',
      price: 0,
      duration_hours: 8,
      features: [],
      is_active: true,
    });
    setIsNew(true);
    setFeaturesText('');
  }

  async function save() {
    const payload = {
      ...editing,
      features: featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (isNew) {
      const { error } = await supabase.from('photography_packages').insert(payload);
      if (error) return toast.error(error.message);
      toast.success('Package created');
    } else {
      const { error } = await supabase.from('photography_packages').update(payload).eq('id', payload.id);
      if (error) return toast.error(error.message);
      toast.success('Package updated');
    }
    setEditing(null);
    setIsNew(false);
    load();
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const { error } = await supabase.from('photography_packages').delete().eq('id', deleteId);
    if (error) toast.error(error.message);
    else {
      toast.success('Package deleted');
      load();
    }
    setDeleteId(null);
  }

  return (
    <div className="space-y-6 max-w-[1280px]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
            Photography
          </h1>
          <p className="mt-1 text-[14px] text-[#606875]">
            Manage coverage packages, hours, and deliverables.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-[#9f2b4e] px-5 text-[13px] font-medium text-white hover:bg-[#861f3e] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add package
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl border border-[#e8e2da] bg-white" />
          ))}
        </div>
      ) : pkgs.length === 0 ? (
        <div className="rounded-2xl border border-[#e8e2da] bg-white p-14 text-center text-[#606875]">
          No photography packages yet. Click “Add package” to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {pkgs.map((p) => (
            <article key={p.id} className="flex flex-col rounded-2xl border border-[#e8e2da] bg-white p-6">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-serif text-[24px] font-medium text-[#1f2430] leading-tight">
                  {p.name}
                </h3>
                <StatusBadge
                  status={p.is_active ? 'active' : 'inactive'}
                  label={p.is_active ? 'Active' : 'Hidden'}
                />
              </div>
              {p.duration_hours && (
                <p className="mb-2 inline-flex items-center gap-1 text-[12px] text-[#606875]">
                  <Clock className="h-3.5 w-3.5 text-[#9f2b4e]" />
                  {p.duration_hours} hours coverage
                </p>
              )}
              <p className="text-[13.5px] text-[#606875] line-clamp-2 flex-1">{p.description}</p>
              {Array.isArray(p.features) && p.features.length > 0 && (
                <ul className="mt-4 space-y-1 text-[12.5px] text-[#1f2430]">
                  {p.features.slice(0, 3).map((f: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-[#3f7d5b]" />
                      <span className="truncate">{f}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-5 flex items-center justify-between border-t border-[#e8e2da] pt-4">
                <span className="text-[18px] font-semibold text-[#9f2b4e]">
                  ₹{Number(p.price || 0).toLocaleString('en-IN')}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e8e2da] text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(p.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e8e2da] text-[#b42318] hover:bg-[#fff0ed] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2430]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e8e2da] bg-white p-6 sm:p-8 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-[28px] font-medium text-[#1f2430]">
                {isNew ? 'Add photography package' : 'Edit photography package'}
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Price (₹)</label>
                  <input
                    type="number"
                    value={editing.price || 0}
                    onChange={(e) => setEditing({ ...editing, price: +e.target.value })}
                    className="tws-input h-11 w-full px-3.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Duration (hours)
                  </label>
                  <input
                    type="number"
                    value={editing.duration_hours || 0}
                    onChange={(e) => setEditing({ ...editing, duration_hours: +e.target.value })}
                    className="tws-input h-11 w-full px-3.5 text-[14px]"
                  />
                </div>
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
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                  Features (one per line)
                </label>
                <textarea
                  rows={4}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder={'2 photographers\nDrone shots\nFull-day coverage'}
                  className="tws-input w-full p-3.5 text-[14px] resize-none"
                />
              </div>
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
                onClick={save}
                className="h-10 rounded-full bg-[#9f2b4e] px-6 text-[13px] font-medium text-white hover:bg-[#861f3e] cursor-pointer"
              >
                Save package
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2430]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[420px] rounded-2xl border border-[#e8e2da] bg-white p-6 shadow-2xl">
            <h2 className="font-serif text-[26px] font-medium text-[#1f2430]">
              Delete photography package?
            </h2>
            <p className="mt-2 text-[14px] text-[#606875]">
              This action permanently removes the package from your catalog.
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
                Delete package
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
