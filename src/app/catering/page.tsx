import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { CateringBrowser } from '@/components/catering/CateringBrowser';

export const metadata = {
  title: 'Catering Menus — TheWeddingSpace',
  description: 'Explore vegetarian and non-vegetarian wedding catering menus with transparent per-plate pricing.',
};

export default async function CateringPage() {
  const supabase = await createClient();
  const [{ data: cats }, { data: items }] = await Promise.all([
    supabase.from('food_categories').select('*').order('sort_order'),
    supabase.from('food_items').select('*').eq('is_active', true),
  ]);

  return (
    <div className="bg-[#faf7f2] min-h-[70vh]">
      <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-[120px] lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-[13px] text-[#606875]">
          <Link href="/" className="hover:text-[#9f2b4e]">Home</Link>
          <span>/</span>
          <span className="text-[#1f2430] font-medium">Catering</span>
        </nav>

        <div className="mb-14 grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="tws-eyebrow mb-3 text-[#9f2b4e]">Catering / Celebration Services</p>
            <h1 className="font-serif text-[40px] sm:text-[52px] font-medium leading-[1.1] text-[#1f2430]">
              A feast they will remember.
            </h1>
            <p className="mt-4 max-w-[540px] text-[16px] leading-[26px] text-[#606875]">
              Regional favourites, generous hospitality, and thoughtfully balanced menus. Build your
              wedding feast one memorable plate at a time.
            </p>
            <p className="mt-5 font-serif text-[22px] font-medium text-[#9f2b4e]">
              Clear veg &amp; non-veg selections. Customisable during booking.
            </p>
          </div>
          <div className="rounded-3xl border border-[#e8e2da] bg-gradient-to-br from-[#f6e6e1] to-[#faf7f2] p-8 sm:p-10">
            <p className="tws-eyebrow mb-2 text-[#856435]">Planning Tip</p>
            <p className="font-serif text-[26px] leading-[34px] text-[#1f2430]">
              “Do you need any menu customisation?”
            </p>
            <p className="mt-3 text-[14px] leading-[22px] text-[#606875]">
              During checkout, choose a complete menu or hand-pick individual starters, mains, and
              desserts tailored to your exact guest count.
            </p>
          </div>
        </div>

        <CateringBrowser categories={cats || []} items={items || []} />
      </div>
    </div>
  );
}
