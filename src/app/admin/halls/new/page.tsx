import Link from 'next/link';
import HallForm from '@/components/admin/HallForm';

export default function NewHallPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/halls" className="text-[13px] font-medium text-[#9f2b4e] hover:underline">
          ← Back to halls
        </Link>
        <h1 className="mt-2 font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
          Add new hall
        </h1>
        <p className="mt-1 text-[14px] text-[#606875]">
          Fill in venue details, pricing, amenities, and cover photos.
        </p>
      </div>
      <HallForm />
    </div>
  );
}
