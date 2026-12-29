'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AvailabilityCalendar({
  selectedDate,
  onSelect,
  blockedDates = [],
}: {
  selectedDate: string | null;
  onSelect: (isoDate: string) => void;
  blockedDates?: string[];
}) {
  const initialDate = useMemo(() => {
    if (selectedDate) {
      const parsed = new Date(`${selectedDate}T00:00:00`);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }, [selectedDate]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const todayISO = toISODate(new Date());
  const blockedSet = useMemo(() => new Set(blockedDates.map((d) => d.slice(0, 10))), [blockedDates]);

  const days = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="rounded-xl border border-[#e8e2da] bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[14px] font-semibold text-[#1f2430]">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e8e2da] text-[#1f2430] hover:bg-[#faf7f2] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e8e2da] text-[#1f2430] hover:bg-[#faf7f2] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {WEEKDAYS.map((wd, i) => (
          <div key={i} className="text-[11px] font-medium text-[#606875] py-1">
            {wd}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((cell, idx) => {
          if (!cell.day || !cell.iso) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }
          const isPast = cell.iso < todayISO;
          const isBlocked = blockedSet.has(cell.iso);
          const isSelected = selectedDate === cell.iso;
          const disabled = isPast || isBlocked;

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(cell.iso!)}
              title={isBlocked ? 'Date unavailable' : isPast ? 'Past date' : `Select ${cell.iso}`}
              className={`h-9 w-full rounded-lg text-[13px] transition-colors ${
                isSelected
                  ? 'bg-[#9f2b4e] font-semibold text-white'
                  : isBlocked
                  ? 'bg-[#fff0ed] text-[#b42318] line-through cursor-not-allowed'
                  : isPast
                  ? 'text-[#6b7280]/40 cursor-not-allowed'
                  : 'text-[#1f2430] hover:bg-[#f6e6e1] hover:text-[#9f2b4e] cursor-pointer'
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#e8e2da] pt-3 text-[11px] text-[#606875]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-[#e8e2da] bg-white" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#fff0ed] border border-[#f6d0c9]" />
          Booked / Blocked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#9f2b4e]" />
          Selected
        </span>
      </div>
    </div>
  );
}
