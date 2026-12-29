import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#faf7f2] px-5 py-20">
      <div className="max-w-[520px] rounded-3xl border border-[#e8e2da] bg-white p-10 text-center">
        <p className="tws-eyebrow mb-3 text-[#9f2b4e]">404 · Page not found</p>
        <h1 className="font-serif text-[44px] font-medium leading-[1.1] text-[#1f2430]">
          We couldn’t find that page.
        </h1>
        <p className="mt-4 text-[15px] leading-[24px] text-[#606875]">
          The page you’re looking for may have moved or no longer exists. Explore our venues to
          continue planning your celebration.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#9f2b4e] px-7 text-[14px] font-medium text-white hover:bg-[#861f3e]"
          >
            Return home
          </Link>
          <Link
            href="/halls"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[#e8e2da] px-6 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e]"
          >
            Browse halls
          </Link>
        </div>
      </div>
    </div>
  );
}
