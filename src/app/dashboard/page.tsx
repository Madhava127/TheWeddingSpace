import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { CustomerAccount } from '@/components/dashboard/CustomerAccount';

export const metadata = {
  title: 'My Account & Bookings — TheWeddingSpace',
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const [{ data: bookings }, { data: profile }, { data: halls }] = await Promise.all([
    supabase
      .from('bookings')
      .select('*, halls(name, city, cover_image)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase.from('halls').select('id, name, city, base_price, cover_image').eq('is_active', true),
  ]);

  return (
    <div className="bg-[#faf7f2] min-h-[75vh]">
      <CustomerAccount
        userEmail={user.email || ''}
        initialProfile={profile || { id: user.id, full_name: '', phone: '' }}
        bookings={(bookings || []).filter((b: any) => !b.deleted_at)}
        allHalls={halls || []}
      />
    </div>
  );
}
