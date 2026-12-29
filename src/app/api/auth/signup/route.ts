import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { verifyHCaptchaToken, extractClientIp } from '@/lib/hcaptcha';

const schema = z.object({
  full_name: z.string().min(2, 'Please enter your full name.'),
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  captchaToken: z.string().min(1, 'Please complete the CAPTCHA verification.'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration details.' },
        { status: 400 }
      );
    }

    const captcha = await verifyHCaptchaToken(
      parsed.data.captchaToken,
      extractClientIp(request)
    );
    if (!captcha.ok) {
      return NextResponse.json({ error: captcha.error }, { status: captcha.status });
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.full_name.trim(),
        },
      },
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || 'Unable to create account.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      user: data.user ? { id: data.user.id, email: data.user.email } : null,
      needsEmailConfirmation: !data.session,
    });
  } catch (err) {
    console.error('Signup API error:', err);
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 });
  }
}
