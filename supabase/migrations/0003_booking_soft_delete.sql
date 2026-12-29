-- 0003_booking_soft_delete.sql
-- Non-destructive migration enabling soft deletion & audit logging for fake/suspicious bookings.
-- Preserves all payment transaction records and user accounts.

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS deleted_by UUID NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS deletion_reason TEXT NULL;

CREATE INDEX IF NOT EXISTS idx_bookings_deleted_at ON bookings(deleted_at);

CREATE TABLE IF NOT EXISTS booking_deletion_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NULL,
  deleted_by UUID NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  reason TEXT,
  customer_email TEXT,
  customer_name TEXT,
  total_amount NUMERIC(12,2),
  status_at_deletion TEXT,
  payment_status_at_deletion TEXT,
  had_payments BOOLEAN DEFAULT FALSE,
  booking_snapshot JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE booking_deletion_audit ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin full access booking_deletion_audit" ON booking_deletion_audit;
CREATE POLICY "Admin full access booking_deletion_audit"
  ON booking_deletion_audit
  FOR ALL
  USING (public.is_admin());
