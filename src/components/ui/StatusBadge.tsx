import React from 'react';

type Tone = 'success' | 'warning' | 'error' | 'neutral' | 'brand';

const TONE_CLASSES: Record<Tone, string> = {
  success: 'bg-[#edf5ef] text-[#3f7d5b] border-[#d3e7d8]',
  warning: 'bg-[#fff4df] text-[#b7791f] border-[#f2deb6]',
  error: 'bg-[#fff0ed] text-[#b42318] border-[#f6d0c9]',
  neutral: 'bg-[#eef0f3] text-[#606875] border-[#dde2e8]',
  brand: 'bg-[#f6e6e1] text-[#9f2b4e] border-[#e8cdc4]',
};

const STATUS_MAP: Record<string, Tone> = {
  confirmed: 'success',
  completed: 'success',
  paid: 'success',
  captured: 'success',
  active: 'success',
  available: 'success',
  pending: 'warning',
  advance_paid: 'warning',
  created: 'warning',
  unpaid: 'neutral',
  inactive: 'neutral',
  new: 'brand',
  cancelled: 'error',
  failed: 'error',
  refunded: 'error',
  blocked: 'error',
};

export function StatusBadge({
  status,
  label,
  tone,
}: {
  status?: string | null;
  label?: string;
  tone?: Tone;
}) {
  const normalized = (status || '').toLowerCase();
  const resolvedTone = tone || STATUS_MAP[normalized] || 'neutral';
  const display =
    label || (status ? status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '—');

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-medium leading-[18px] whitespace-nowrap ${TONE_CLASSES[resolvedTone]}`}
    >
      {display}
    </span>
  );
}
