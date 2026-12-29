// Server-only hCaptcha verification helper.
// NEVER import this file in client components.

export type HCaptchaVerifyResult =
  | { ok: true }
  | { ok: false; error: string; status: number };

const HCAPTCHA_VERIFY_URL = 'https://api.hcaptcha.com/siteverify';

function mapErrorCode(codes?: string[]): string {
  if (!codes || codes.length === 0) {
    return 'CAPTCHA verification failed. Please complete the challenge again.';
  }
  if (codes.includes('timeout-or-duplicate')) {
    return 'CAPTCHA expired or was already used. Please verify again.';
  }
  if (codes.includes('missing-input-response')) {
    return 'Please complete the CAPTCHA verification before continuing.';
  }
  if (codes.includes('invalid-input-response')) {
    return 'Invalid CAPTCHA response. Please try again.';
  }
  if (codes.includes('invalid-input-secret') || codes.includes('missing-input-secret')) {
    return 'CAPTCHA server configuration error. Please contact support.';
  }
  return 'CAPTCHA verification failed. Please try again.';
}

export async function verifyHCaptchaToken(
  token: string | null | undefined,
  remoteIp?: string | null
): Promise<HCaptchaVerifyResult> {
  const secret = process.env.HCAPTCHA_SECRET_KEY;

  // Fail closed: never bypass server-side verification
  if (!secret || !secret.trim()) {
    console.error('[hCaptcha] HCAPTCHA_SECRET_KEY is not configured on the server.');
    return {
      ok: false,
      error: 'Security verification is temporarily unavailable (HCAPTCHA_SECRET_KEY missing).',
      status: 503,
    };
  }

  if (!token || typeof token !== 'string' || !token.trim()) {
    return {
      ok: false,
      error: 'Please complete the CAPTCHA verification before submitting.',
      status: 400,
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.set('secret', secret.trim());
    formData.set('response', token.trim());
    if (process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY) {
      formData.set('sitekey', process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY.trim());
    }
    if (remoteIp) {
      formData.set('remoteip', remoteIp);
    }

    const res = await fetch(HCAPTCHA_VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
      cache: 'no-store',
    });

    if (!res.ok) {
      return {
        ok: false,
        error: 'Could not reach verification service. Please try again.',
        status: 502,
      };
    }

    const data = (await res.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };

    if (!data.success) {
      return {
        ok: false,
        error: mapErrorCode(data['error-codes']),
        status: 400,
      };
    }

    return { ok: true };
  } catch (err) {
    console.error('[hCaptcha] verification error:', err);
    return {
      ok: false,
      error: 'Security verification failed. Please try again.',
      status: 502,
    };
  }
}

export function extractClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim() || null;
  return request.headers.get('x-real-ip');
}
