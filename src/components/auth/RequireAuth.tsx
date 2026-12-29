'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        const redirect = pathname + window.location.search;
        router.replace('/login?redirect=' + encodeURIComponent(redirect));
      } else {
        setReady(true);
      }
    });
  }, [pathname, router, supabase]);

  if (!ready) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#faf7f2] px-5">
        <div className="rounded-2xl border border-[#e8e2da] bg-white px-10 py-8 text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#f6e6e1] border-t-[#9f2b4e]" />
          <p className="text-[14px] text-[#606875]">Checking your account session…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
