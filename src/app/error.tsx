'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#faf7f2] px-5 py-20">
      <div className="max-w-[520px] rounded-3xl border border-[#e8e2da] bg-white p-10 text-center">
        <p className="tws-eyebrow mb-3 text-[#b42318]">Something went wrong</p>
        <h1 className="font-serif text-[40px] font-medium leading-[1.12] text-[#1f2430]">
          We hit a brief pause.
        </h1>
        <p className="mt-4 text-[15px] leading-[24px] text-[#606875]">
          Please try again, or return to the homepage to continue planning.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#9f2b4e] px-7 text-[14px] font-medium text-white hover:bg-[#861f3e] cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[#e8e2da] px-6 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e]"
          >
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
