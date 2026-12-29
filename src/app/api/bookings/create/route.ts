import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyHCaptchaToken, extractClientIp } from '@/lib/hcaptcha';

const bookingSchema = z.object({
  hall_id: z.string().uuid('Please select a valid venue.'),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid event date.'),
  event_type: z.string().min(1).max(80).default('Wedding'),
  guest_count: z.number().int().min(1).max(50000),
  decoration_package_id: z.string().uuid().nullable().optional(),
  photography_package_id: z.string().uuid().nullable().optional(),
  food_items: z
    .array(
      z.object({
        id: z.string().uuid(),
        quantity: z.number().int().min(1).max(50000),
      })
    )
    .default([]),
  customer_name: z.string().min(2, 'Please enter your full name.').max(120),
  customer_email: z.string().email('Please enter a valid email address.'),
  customer_phone: z.string().min(7, 'Please enter a valid phone number.').max(25),
  special_requests: z.string().max(1000).optional().default(''),
  captchaToken: z.string().min(1, 'Please complete the CAPTCHA verification.'),
});

export async function POST(request: Request) {
  try {
    // 1. Verify authenticated user session
    const userSupabase = await createClient();
    const {
      data: { user },
    } = await userSupabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Please sign in before creating a booking.' },
        { status: 401 }
      );
    }

    // 2. Validate payload
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid booking details.' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // 3. Verify hCaptcha server-side (cannot be bypassed)
    const captcha = await verifyHCaptchaToken(
      input.captchaToken,
      extractClientIp(request)
    );
    if (!captcha.ok) {
      return NextResponse.json({ error: captcha.error }, { status: captcha.status });
    }

    // 4. Authoritative server-side availability & price calculations
    const admin = createAdminClient();

    const { data: hall, error: hallError } = await admin
      .from('halls')
      .select('id, name, base_price, capacity_min, capacity_max, advance_percent, is_active')
      .eq('id', input.hall_id)
      .single();

    if (hallError || !hall || !hall.is_active) {
      return NextResponse.json({ error: 'Selected venue is not available.' }, { status: 404 });
    }

    if (
      (hall.capacity_min && input.guest_count < hall.capacity_min) ||
      (hall.capacity_max && input.guest_count > hall.capacity_max)
    ) {
      return NextResponse.json(
        {
          error: `Guest count must be between ${hall.capacity_min} and ${hall.capacity_max}.`,
        },
        { status: 400 }
      );
    }

    // Check blocked dates
    const { data: blocked } = await admin
      .from('hall_blocked_dates')
      .select('id')
      .eq('hall_id', input.hall_id)
      .eq('blocked_date', input.event_date)
      .maybeSingle();

    if (blocked) {
      return NextResponse.json(
        { error: 'The selected date is unavailable for this venue. Please pick another date.' },
        { status: 409 }
      );
    }

    // Settings
    const { data: settings } = await admin
      .from('site_settings')
      .select('gst_percent, default_advance_percent')
      .eq('id', 1)
      .maybeSingle();

    // Hall base price
    const hallAmount = Number(hall.base_price || 0);

    // Decoration package
    let decoAmount = 0;
    if (input.decoration_package_id) {
      const { data: deco } = await admin
        .from('decoration_packages')
        .select('price, is_active')
        .eq('id', input.decoration_package_id)
        .single();
      if (!deco || !deco.is_active) {
        return NextResponse.json({ error: 'Selected decoration package is invalid.' }, { status: 400 });
      }
      decoAmount = Number(deco.price || 0);
    }

    // Photography package
    let photoAmount = 0;
    if (input.photography_package_id) {
      const { data: photo } = await admin
        .from('photography_packages')
        .select('price, is_active')
        .eq('id', input.photography_package_id)
        .single();
      if (!photo || !photo.is_active) {
        return NextResponse.json({ error: 'Selected photography package is invalid.' }, { status: 400 });
      }
      photoAmount = Number(photo.price || 0);
    }

    // Food items
    let foodAmount = 0;
    const foodInserts: Array<{
      food_item_id: string;
      quantity: number;
      unit_price: number;
      line_total: number;
    }> = [];

    if (input.food_items.length > 0) {
      const ids = input.food_items.map((fi) => fi.id);
      const { data: dbFoods } = await admin
        .from('food_items')
        .select('id, price_per_plate, is_active')
        .in('id', ids)
        .eq('is_active', true);

      const foodMap = new Map<string, number>();
      (dbFoods || []).forEach((f: any) => foodMap.set(f.id, Number(f.price_per_plate || 0)));

      for (const fi of input.food_items) {
        if (!foodMap.has(fi.id)) continue;
        const unitPrice = foodMap.get(fi.id)!;
        const lineTotal = unitPrice * fi.quantity;
        foodAmount += lineTotal;
        foodInserts.push({
          food_item_id: fi.id,
          quantity: fi.quantity,
          unit_price: unitPrice,
          line_total: lineTotal,
        });
      }
    }

    const subtotal = hallAmount + foodAmount + decoAmount + photoAmount;
    const gstPercent = Number(settings?.gst_percent ?? 18);
    const gstAmount = (subtotal * gstPercent) / 100;
    const totalAmount = subtotal + gstAmount;
    const advancePercent = Number(hall.advance_percent ?? settings?.default_advance_percent ?? 20);
    const advanceAmount = (totalAmount * advancePercent) / 100;
    const balanceAmount = totalAmount - advanceAmount;

    // 5. Insert booking
    const { data: booking, error: bookingError } = await admin
      .from('bookings')
      .insert({
        user_id: user.id,
        hall_id: input.hall_id,
        event_date: input.event_date,
        event_type: input.event_type,
        guest_count: input.guest_count,
        decoration_package_id: input.decoration_package_id || null,
        photography_package_id: input.photography_package_id || null,
        hall_amount: hallAmount,
        food_amount: foodAmount,
        decoration_amount: decoAmount,
        photography_amount: photoAmount,
        subtotal,
        gst_amount: gstAmount,
        total_amount: totalAmount,
        advance_amount: advanceAmount,
        balance_amount: balanceAmount,
        status: 'pending',
        payment_status: 'unpaid',
        customer_name: input.customer_name.trim(),
        customer_email: input.customer_email.trim(),
        customer_phone: input.customer_phone.trim(),
        special_requests: input.special_requests?.trim() || null,
      })
      .select()
      .single();

    if (bookingError || !booking) {
      console.error('Booking insert error:', bookingError);
      return NextResponse.json(
        { error: bookingError?.message || 'Could not create booking.' },
        { status: 500 }
      );
    }

    // 6. Insert booking food items
    if (foodInserts.length > 0) {
      const { error: foodError } = await admin
        .from('booking_food_items')
        .insert(foodInserts.map((fi) => ({ ...fi, booking_id: booking.id })));

      if (foodError) {
        console.error('Booking food items insert error:', foodError);
      }
    }

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    console.error('Create booking API error:', err);
    return NextResponse.json({ error: 'Failed to create booking.' }, { status: 500 });
  }
}
