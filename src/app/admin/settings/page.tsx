'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const [form, setForm] = useState<any>({
    gst_percent: 18,
    default_advance_percent: 20,
    contact_email: '',
    contact_phone: '',
    address: '',
    instagram_url: '',
    facebook_url: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  useEffect(() => {
    supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setForm(data);
        setLoading(false);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('site_settings').update(form).eq('id', 1);
    if (error) toast.error(error.message);
    else toast.success('Settings saved successfully');
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="max-w-[760px] space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#e8e2da]" />
        <div className="h-72 animate-pulse rounded-2xl bg-white border border-[#e8e2da]" />
      </div>
    );
  }

  return (
    <div className="max-w-[760px] space-y-6">
      <div>
        <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
          Settings
        </h1>
        <p className="mt-1 text-[14px] text-[#606875]">
          Configure global GST, default advance percentage, and public contact details.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
          <h2 className="font-sans text-[17px] font-semibold text-[#1f2430]">Tax &amp; booking rules</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">GST %</label>
              <input
                type="number"
                step="0.01"
                value={form.gst_percent ?? 18}
                onChange={(e) => setForm({ ...form, gst_percent: +e.target.value })}
                className="tws-input h-11 w-full px-3.5 text-[14px]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                Default advance %
              </label>
              <input
                type="number"
                step="0.01"
                value={form.default_advance_percent ?? 20}
                onChange={(e) => setForm({ ...form, default_advance_percent: +e.target.value })}
                className="tws-input h-11 w-full px-3.5 text-[14px]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
          <h2 className="font-sans text-[17px] font-semibold text-[#1f2430]">Contact details</h2>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
              Contact email
            </label>
            <input
              type="email"
              value={form.contact_email || ''}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
              Contact phone
            </label>
            <input
              value={form.contact_phone || ''}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Address</label>
            <textarea
              rows={2}
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="tws-input w-full p-3.5 text-[14px] resize-none"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
          <h2 className="font-sans text-[17px] font-semibold text-[#1f2430]">Social links</h2>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
              Instagram URL
            </label>
            <input
              value={form.instagram_url || ''}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              placeholder="https://instagram.com/..."
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
              Facebook URL
            </label>
            <input
              value={form.facebook_url || ''}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              placeholder="https://facebook.com/..."
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="h-11 rounded-full bg-[#9f2b4e] px-8 text-[14px] font-medium text-white hover:bg-[#861f3e] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
