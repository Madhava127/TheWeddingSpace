'use client';

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    hcaptcha?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark';
          size?: 'normal' | 'compact';
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
    onTwsHCaptchaLoad?: () => void;
  }
}

const SCRIPT_ID = 'tws-hcaptcha-script';

export function HCaptchaWidget({
  onVerify,
  onExpire,
  onError,
  resetKey = 0,
  theme = 'light',
}: {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
  resetKey?: number;
  theme?: 'light' | 'dark';
}) {
  const siteKey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY || '';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptError, setScriptError] = useState(false);

  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);
  const onErrorRef = useRef(onError);
  onVerifyRef.current = onVerify;
  onExpireRef.current = onExpire;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.hcaptcha) return;
      if (widgetIdRef.current !== null) return;
      try {
        widgetIdRef.current = window.hcaptcha.render(containerRef.current, {
          sitekey: siteKey,
          theme,
          callback: (token: string) => onVerifyRef.current(token),
          'expired-callback': () => onExpireRef.current?.(),
          'error-callback': () => onErrorRef.current?.(),
        });
      } catch {
        setScriptError(true);
      }
    };

    if (window.hcaptcha) {
      renderWidget();
      return () => {
        cancelled = true;
      };
    }

    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      const prevLoad = window.onTwsHCaptchaLoad;
      window.onTwsHCaptchaLoad = () => {
        prevLoad?.();
        renderWidget();
      };
      existing.addEventListener('load', renderWidget);
      return () => {
        cancelled = true;
        existing.removeEventListener('load', renderWidget);
      };
    }

    window.onTwsHCaptchaLoad = () => renderWidget();
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = 'https://js.hcaptcha.com/1/api.js?render=explicit&onload=onTwsHCaptchaLoad';
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      if (!cancelled) setScriptError(true);
    };
    document.head.appendChild(script);

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.hcaptcha) {
        try {
          window.hcaptcha.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, theme]);

  useEffect(() => {
    if (resetKey > 0 && widgetIdRef.current !== null && window.hcaptcha) {
      try {
        window.hcaptcha.reset(widgetIdRef.current);
      } catch {
        // ignore
      }
    }
  }, [resetKey]);

  if (!siteKey) {
    return (
      <div className="rounded-xl border border-[#f2deb6] bg-[#fff4df] px-4 py-3 text-[12.5px] text-[#856435]">
        Security verification (hCaptcha) is awaiting configuration. Add{' '}
        <code className="font-mono font-semibold">NEXT_PUBLIC_HCAPTCHA_SITE_KEY</code> to your
        environment variables.
      </div>
    );
  }

  if (scriptError) {
    return (
      <div className="rounded-xl border border-[#f6d0c9] bg-[#fff0ed] px-4 py-3 text-[12.5px] text-[#b42318]">
        Unable to load hCaptcha verification. Please check your connection or ad blocker and
        refresh.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <div ref={containerRef} className="min-h-[78px]" />
      <p className="text-[11px] text-[#606875]">Protected by hCaptcha security verification.</p>
    </div>
  );
}
