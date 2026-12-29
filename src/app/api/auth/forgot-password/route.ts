import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { verifyHCaptchaToken, extractClientIp } from '@/lib/hcaptcha';

const schema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  captchaToken: z.string().min(1, 'Please complete the CAPTCHA verification.'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid email address.' },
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
    const origin = new URL(request.url).origin;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || origin;

    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${siteUrl}/login`,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || 'Could not send reset email.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Forgot password API error:', err);
    return NextResponse.json({ error: 'Unable to send reset link right now.' }, { status: 500 });
  }
}
