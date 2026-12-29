import { createClient } from '@/lib/supabase/server';
import { BookingsManager } from '@/components/admin/BookingsManager';

export const metadata = {
  title: 'Manage Bookings — Admin — TheWeddingSpace',
};

export default async function AdminBookingsPage() {
  const supabase = await createClient();
  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, halls(name)')
    .order('created_at', { ascending: false });

  return <BookingsManager initialBookings={bookings || []} />;
}
