'use client';

import { Printer } from 'lucide-react';

export function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#e8e2da] bg-white px-7 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors cursor-pointer"
    >
      <Printer className="h-4 w-4" />
      Print Receipt
    </button>
  );
}
