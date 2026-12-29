'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';

export function RevenueChart({ data }: { data: Array<{ month: string; revenue: number }> }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-[13px] text-[#606875]">
        No revenue data recorded yet.
      </div>
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#606875', fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#606875', fontSize: 11 }}
            tickFormatter={(v) => `₹${v >= 100000 ? `${(v / 100000).toFixed(1)}L` : v}`}
          />
          <Tooltip
            cursor={{ fill: '#faf7f2' }}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e8e2da',
              backgroundColor: '#ffffff',
              fontSize: '12px',
            }}
            formatter={(val: any) => [`₹${Number(val || 0).toLocaleString('en-IN')}`, 'Revenue']}
          />
          <Bar dataKey="revenue" radius={[8, 8, 4, 4]} maxBarSize={60}>
            {data.map((_, idx) => (
              <Cell
                key={idx}
                fill={idx === data.length - 1 ? '#9f2b4e' : '#f6e6e1'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
