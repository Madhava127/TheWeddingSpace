'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import ImageUploader from '@/components/admin/ImageUploader';

const AMENITIES = [
  'AC',
  'Parking',
  'Bridal Room',
  'DJ',
  'Generator',
  'Kitchen',
  'Valet',
  'Wi-Fi',
  'Dining Hall',
  'Stage Lighting',
];

export default function HallForm({ initial }: { initial?: any }) {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
  const [form, setForm] = useState({
    name: initial?.name || '',
    slug: initial?.slug || '',
    description: initial?.description || '',
    address: initial?.address || '',
    city: initial?.city || '',
    state: initial?.state || '',
    pincode: initial?.pincode || '',
    capacity_min: initial?.capacity_min || 100,
    capacity_max: initial?.capacity_max || 500,
    base_price: initial?.base_price || 50000,
    price_per_plate_veg: initial?.price_per_plate_veg || 500,
    price_per_plate_nonveg: initial?.price_per_plate_nonveg || 700,
    advance_percent: initial?.advance_percent || 20,
    is_active: initial?.is_active ?? true,
  });
  const [amenities, setAmenities] = useState<string[]>(initial?.amenities || []);
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [saving, setSaving] = useState(false);

  function slugify(s: string) {
    return s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  function update(k: string, v: any) {
    setForm((f) => ({ ...f, [k]: v }));
    if (k === 'name' && !initial) setForm((f) => ({ ...f, slug: slugify(v) }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, amenities, images, cover_image: images[0] || null };
    const op = initial
      ? supabase.from('halls').update(payload).eq('id', initial.id)
      : supabase.from('halls').insert(payload);
    const { error } = await op;
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(initial ? 'Hall updated successfully' : 'Hall created successfully');
      router.push('/admin/halls');
      router.refresh();
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-[880px]">
      <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
        <h2 className="font-sans text-[17px] font-semibold text-[#1f2430]">Basic information</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Hall name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Sri Varasiddi Kalyana Mandapam"
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">URL slug</label>
            <input
              value={form.slug}
              onChange={(e) => update('slug', e.target.value)}
              placeholder="sri-varasiddi-kalyana-mandapam"
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Description</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Describe the hall ambience, dining space, stage setup, and highlights..."
            className="tws-input w-full p-3.5 text-[14px] resize-none"
          />
        </div>
        <label className="inline-flex items-center gap-2.5 text-[13.5px] font-medium text-[#1f2430] cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => update('is_active', e.target.checked)}
            className="h-4 w-4 accent-[#9f2b4e]"
          />
          Active and visible on public website
        </label>
      </div>

      <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
        <h2 className="font-sans text-[17px] font-semibold text-[#1f2430]">Location</h2>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Street address</label>
          <input
            value={form.address}
            onChange={(e) => update('address', e.target.value)}
            className="tws-input h-11 w-full px-3.5 text-[14px]"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">City</label>
            <input
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">State</label>
            <input
              value={form.state}
              onChange={(e) => update('state', e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Pincode</label>
            <input
              value={form.pincode}
              onChange={(e) => update('pincode', e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-4">
        <h2 className="font-sans text-[17px] font-semibold text-[#1f2430]">Capacity &amp; pricing</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Min guests</label>
            <input
              type="number"
              value={form.capacity_min}
              onChange={(e) => update('capacity_min', +e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Max guests</label>
            <input
              type="number"
              value={form.capacity_max}
              onChange={(e) => update('capacity_max', +e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Base rental (₹)</label>
            <input
              type="number"
              value={form.base_price}
              onChange={(e) => update('base_price', +e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Advance (%)</label>
            <input
              type="number"
              value={form.advance_percent}
              onChange={(e) => update('advance_percent', +e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Veg ₹ / plate</label>
            <input
              type="number"
              value={form.price_per_plate_veg}
              onChange={(e) => update('price_per_plate_veg', +e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">Non-Veg ₹ / plate</label>
            <input
              type="number"
              value={form.price_per_plate_nonveg}
              onChange={(e) => update('price_per_plate_nonveg', +e.target.value)}
              className="tws-input h-11 w-full px-3.5 text-[14px]"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-3">
        <h2 className="font-sans text-[17px] font-semibold text-[#1f2430]">Amenities</h2>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((a) => {
            const active = amenities.includes(a);
            return (
              <button
                type="button"
                key={a}
                onClick={() =>
                  setAmenities(active ? amenities.filter((x) => x !== a) : [...amenities, a])
                }
                className={`rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#9f2b4e] bg-[#f6e6e1] text-[#9f2b4e]'
                    : 'border-[#e8e2da] bg-white text-[#606875] hover:border-[#c9a66b]'
                }`}
              >
                {a}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 space-y-3">
        <h2 className="font-sans text-[17px] font-semibold text-[#1f2430]">Venue photos</h2>
        <p className="text-[12.5px] text-[#606875]">
          The first image is used as the cover photo across listing cards.
        </p>
        <ImageUploader bucket="hall-images" value={images} onChange={setImages} />
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push('/admin/halls')}
          className="h-11 rounded-full border border-[#e8e2da] bg-white px-6 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="h-11 rounded-full bg-[#9f2b4e] px-8 text-[14px] font-medium text-white hover:bg-[#861f3e] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? 'Saving...' : initial ? 'Update hall' : 'Create hall'}
        </button>
      </div>
    </form>
  );
}
