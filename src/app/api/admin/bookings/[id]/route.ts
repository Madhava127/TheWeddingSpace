import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

const idSchema = z.string().uuid('Invalid booking ID.');
const bodySchema = z
  .object({
    reason: z.string().max(500).optional(),
  })
  .optional();

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Authenticate caller on the server
    const userSupabase = await createClient();
    const {
      data: { user },
    } = await userSupabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    // 2. Verify administrator role on the server
    const { data: profile, error: profileError } = await userSupabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || profile?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Only administrators can delete bookings.' },
        { status: 403 }
      );
    }

    // 3. Validate booking ID & optional reason
    const { id } = await context.params;
    const parsedId = idSchema.safeParse(id);
    if (!parsedId.success) {
      return NextResponse.json({ error: 'Invalid booking ID format.' }, { status: 400 });
    }

    let reason = 'Marked as fake or suspicious by admin';
    try {
      const raw = await request.json();
      const parsedBody = bodySchema.safeParse(raw);
      if (parsedBody.success && parsedBody.data?.reason?.trim()) {
        reason = parsedBody.data.reason.trim();
      }
    } catch {
      // No JSON body provided; use default reason
    }

    const admin = createAdminClient();

    // 4. Fetch existing booking & associated payments count
    const { data: booking, error: fetchError } = await admin
      .from('bookings')
      .select('*')
      .eq('id', parsedId.data)
      .maybeSingle();

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
    }

    const { count: paymentsCount } = await admin
      .from('payments')
      .select('id', { count: 'exact', head: true })
      .eq('booking_id', parsedId.data);

    const hasPayments = (paymentsCount || 0) > 0;

    // 5. Preferred path: Soft delete (preserves ALL payments, audit history & user account)
    const { error: softDeleteError } = await admin
      .from('bookings')
      .update({
        deleted_at: new Date().toISOString(),
        deleted_by: user.id,
        deletion_reason: reason,
      })
      .eq('id', parsedId.data);

    if (!softDeleteError) {
      // Best-effort audit log insert (if migration table exists)
      await admin.from('booking_deletion_audit').insert({
        booking_id: booking.id,
        deleted_by: user.id,
        reason,
        customer_email: booking.customer_email,
        customer_name: booking.customer_name,
        total_amount: booking.total_amount,
        status_at_deletion: booking.status,
        payment_status_at_deletion: booking.payment_status,
        had_payments: hasPayments,
        booking_snapshot: booking,
      });

      return NextResponse.json({
        success: true,
        mode: 'soft_delete',
        paymentsPreserved: paymentsCount || 0,
        message: hasPayments
          ? 'Booking removed from active listings. Associated payment records and user account were preserved.'
          : 'Fake/suspicious booking deleted and archived in the audit log.',
      });
    }

    // 6. Fallback when migration 0003_booking_soft_delete.sql is not yet applied
    const missingColumn =
      softDeleteError.code === '42703' ||
      softDeleteError.code === 'PGRST204' ||
      String(softDeleteError.message || '').includes('deleted_at');

    if (!missingColumn) {
      return NextResponse.json({ error: softDeleteError.message }, { status: 500 });
    }

    // CRITICAL SAFETY: payments.booking_id has ON DELETE CASCADE in 0001_init.sql.
    // Refuse hard-deleting any booking with payment records so financial audit trail is NEVER wiped!
    if (hasPayments) {
      return NextResponse.json(
        {
          error:
            'This booking has associated payment records. To safely remove it without deleting financial records (ON DELETE CASCADE), apply supabase/migrations/0003_booking_soft_delete.sql first.',
          requiresMigration: true,
          paymentsCount,
        },
        { status: 409 }
      );
    }

    // Safe hard delete ONLY when zero payment records exist (user account untouched)
    await admin.from('booking_food_items').delete().eq('booking_id', parsedId.data);
    const { error: deleteError } = await admin
      .from('bookings')
      .delete()
      .eq('id', parsedId.data);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      mode: 'hard_no_payments',
      paymentsPreserved: 0,
      message: 'Unpaid booking permanently removed. User account was not affected.',
    });
  } catch (err) {
    console.error('Admin delete booking error:', err);
    return NextResponse.json({ error: 'Failed to delete booking.' }, { status: 500 });
  }
}
