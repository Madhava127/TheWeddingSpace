'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import DataTable from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CreditCard, CheckCircle2, XCircle } from 'lucide-react';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  useEffect(() => {
    supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setPayments(data || []);
        setLoading(false);
      });
  }, []);

  const capturedTotal = payments
    .filter((p) => p.status === 'captured')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const failedCount = payments.filter((p) => p.status === 'failed').length;

  const columns = [
    {
      key: 'booking_id',
      label: 'Booking',
      render: (r: any) => (
        <span className="font-mono text-[12px] text-[#606875]">
          {String(r.booking_id || '').slice(0, 8)}…
        </span>
      ),
    },
    {
      key: 'razorpay_order_id',
      label: 'Order ID',
      render: (r: any) => (
        <span className="font-mono text-[12px] text-[#1f2430]">{r.razorpay_order_id || '—'}</span>
      ),
    },
    {
      key: 'razorpay_payment_id',
      label: 'Payment ID',
      render: (r: any) => (
        <span className="font-mono text-[12px] text-[#1f2430]">{r.razorpay_payment_id || '—'}</span>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (r: any) => (
        <span className="font-semibold text-[#9f2b4e]">
          ₹{Number(r.amount || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    { key: 'currency', label: 'Currency' },
    {
      key: 'status',
      label: 'Status',
      render: (r: any) => <StatusBadge status={r.status} />,
    },
    {
      key: 'created_at',
      label: 'Created',
      render: (r: any) =>
        r.created_at ? new Date(r.created_at).toLocaleString('en-IN') : '—',
    },
  ];

  return (
    <div className="space-y-6 max-w-[1280px]">
      <div>
        <h1 className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#1f2430]">
          Payments &amp; Invoices
        </h1>
        <p className="mt-1 text-[14px] text-[#606875]">
          Track Razorpay orders, verified captures, and failed attempts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e8e2da] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[#606875]">
            <span>Total transactions</span>
            <CreditCard className="h-4 w-4 text-[#9f2b4e]" />
          </div>
          <p className="mt-2.5 text-[28px] font-bold text-[#1f2430]">{payments.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e8e2da] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[#606875]">
            <span>Captured volume</span>
            <CheckCircle2 className="h-4 w-4 text-[#3f7d5b]" />
          </div>
          <p className="mt-2.5 text-[28px] font-bold text-[#3f7d5b]">
            ₹{capturedTotal.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e8e2da] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[#606875]">
            <span>Failed payments</span>
            <XCircle className="h-4 w-4 text-[#b42318]" />
          </div>
          <p className="mt-2.5 text-[28px] font-bold text-[#1f2430]">{failedCount}</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={payments}
        searchKeys={['razorpay_order_id', 'razorpay_payment_id', 'status']}
        loading={loading}
        emptyMessage="No payment records yet."
      />
    </div>
  );
}
