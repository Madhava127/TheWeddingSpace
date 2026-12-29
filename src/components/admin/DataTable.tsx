'use client';

import { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown } from 'lucide-react';

type Column = {
  key: string;
  label: string;
  render?: (row: any) => React.ReactNode;
};

export default function DataTable({
  columns,
  data,
  searchKeys = [],
  onRowClick,
  emptyMessage = 'No records found.',
  loading,
}: {
  columns: Column[];
  data: any[];
  searchKeys?: string[];
  onRowClick?: (row: any) => void;
  emptyMessage?: string;
  loading?: boolean;
}) {
  const [q, setQ] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const filtered = useMemo(() => {
    let r = data;
    if (q && searchKeys.length) {
      const lq = q.toLowerCase();
      r = r.filter((row) =>
        searchKeys.some((k) => String(row[k] ?? '').toLowerCase().includes(lq))
      );
    }
    if (sortKey) {
      r = [...r].sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        if (av === bv) return 0;
        if (av == null) return 1;
        if (bv == null) return -1;
        return (av > bv ? 1 : -1) * (sortDir === 'asc' ? 1 : -1);
      });
    }
    return r;
  }, [data, q, sortKey, sortDir, searchKeys]);

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#606875]">
          {loading ? 'Loading records…' : `Showing ${filtered.length} ${filtered.length === 1 ? 'record' : 'records'}`}
        </p>
        {searchKeys.length > 0 && (
          <div className="relative w-full sm:w-[280px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#606875]" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search records..."
              className="tws-input h-10 w-full pl-9 pr-3 text-[13px]"
            />
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e8e2da] bg-white">
        <table className="w-full text-[13.5px]">
          <thead className="bg-[#faf7f2] border-b border-[#e8e2da]">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  onClick={() => {
                    if (!c.key || c.key === 'actions') return;
                    if (sortKey === c.key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortKey(c.key);
                      setSortDir('asc');
                    }
                  }}
                  className="px-5 py-3.5 text-left text-[12px] font-semibold uppercase tracking-[0.04em] text-[#606875] cursor-pointer select-none whitespace-nowrap"
                >
                  <span className="inline-flex items-center gap-1">
                    {c.label}
                    {sortKey === c.key &&
                      (sortDir === 'asc' ? (
                        <ChevronUp className="h-3.5 w-3.5 text-[#9f2b4e]" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-[#9f2b4e]" />
                      ))}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8e2da]/70">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={columns.length} className="px-5 py-4">
                    <div className="h-4 w-full animate-pulse rounded-md bg-[#f6e6e1]/70" />
                  </td>
                </tr>
              ))
            ) : current.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-14 text-center text-[14px] text-[#606875]"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              current.map((row, i) => (
                <tr
                  key={row.id || i}
                  onClick={() => onRowClick?.(row)}
                  className={`transition-colors ${
                    onRowClick ? 'cursor-pointer hover:bg-[#faf7f2]' : 'hover:bg-[#faf7f2]/60'
                  }`}
                >
                  {columns.map((c) => (
                    <td key={c.key} className="px-5 py-3.5 text-[#1f2430]">
                      {c.render ? c.render(row) : row[c.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="h-9 rounded-lg border border-[#e8e2da] bg-white px-3.5 text-[13px] font-medium text-[#1f2430] hover:bg-[#faf7f2] disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="inline-flex h-9 items-center rounded-lg bg-[#f6e6e1] px-3.5 text-[13px] font-semibold text-[#9f2b4e]">
            {page} / {pages}
          </span>
          <button
            type="button"
            disabled={page === pages}
            onClick={() => setPage(page + 1)}
            className="h-9 rounded-lg border border-[#e8e2da] bg-white px-3.5 text-[13px] font-medium text-[#1f2430] hover:bg-[#faf7f2] disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
