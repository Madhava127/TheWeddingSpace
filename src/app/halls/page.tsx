import { createClient } from '@/lib/supabase/server';
import { HallsDirectory } from '@/components/halls/HallsDirectory';

export const metadata = {
  title: 'Wedding Halls — TheWeddingSpace',
  description: 'Browse verified wedding halls and marriage mandapams by location, capacity, amenities, and pricing.',
};

export default async function HallsPage(props: {
  searchParams: Promise<{ city?: string; guests?: string; date?: string }>;
}) {
  const searchParams = await props.searchParams;
  const supabase = await createClient();
  const { data: halls } = await supabase
    .from('halls')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  return (
    <div className="bg-[#faf7f2] min-h-[70vh]">
      <HallsDirectory
        halls={halls || []}
        initialCity={searchParams.city || ''}
        initialGuests={Number(searchParams.guests) || 0}
      />
    </div>
  );
}
