import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import HallForm from '@/components/admin/HallForm';

export default async function EditHallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('halls').select('*').eq('id', id).single();
  if (!data) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/halls" className="text-[13px] font-medium text-[#9f2b4e] hover:underline">
          ← Back to halls
        </Link>
        <h1 className="mt-2 font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
          Edit hall
        </h1>
        <p className="mt-1 text-[14px] text-[#606875]">{data.name}</p>
      </div>
      <HallForm initial={data} />
    </div>
  );
}
