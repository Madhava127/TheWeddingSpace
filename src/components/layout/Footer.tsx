import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export async function Footer() {
  let contactEmail = 'hello@theweddingspace.com';
  let contactPhone = '+91 90000 00000';
  let address = 'Chittoor, Andhra Pradesh';
  let instagramUrl: string | null = null;
  let facebookUrl: string | null = null;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('site_settings')
      .select('contact_email, contact_phone, address, instagram_url, facebook_url')
      .eq('id', 1)
      .maybeSingle();

    if (data) {
      if (data.contact_email) contactEmail = data.contact_email;
      if (data.contact_phone) contactPhone = data.contact_phone;
      if (data.address) address = data.address;
      instagramUrl = data.instagram_url || null;
      facebookUrl = data.facebook_url || null;
    }
  } catch {
    // Graceful fallback if settings table is unavailable during build
  }

  return (
    <footer className="bg-[#1f2430] text-white no-print">
      <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-[120px] lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-block font-serif text-[28px] font-semibold leading-[36px] text-white"
            >
              TheWeddingSpace
            </Link>
            <p className="max-w-[260px] text-[14px] leading-[22px] text-white/80">
              Your premium destination for wedding venues, catering, decoration, and photography.
            </p>
            {(instagramUrl || facebookUrl) && (
              <div className="flex items-center gap-4 pt-1 text-[13px] text-white/70">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Instagram
                  </a>
                )}
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Facebook
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Explore */}
          <div className="space-y-2 lg:space-y-3">
            <h4 className="text-[14px] font-medium leading-[22px] text-white mb-2">
              Explore
            </h4>
            <ul className="flex flex-col text-[14px] leading-[22px] text-white/85">
              <li>
                <Link
                  href="/halls"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  Halls
                </Link>
              </li>
              <li>
                <Link
                  href="/catering"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  Catering
                </Link>
              </li>
              <li>
                <Link
                  href="/decoration"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  Decoration
                </Link>
              </li>
              <li>
                <Link
                  href="/photography"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  Photography
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-2 lg:space-y-3">
            <h4 className="text-[14px] font-medium leading-[22px] text-white mb-2">
              Company
            </h4>
            <ul className="flex flex-col text-[14px] leading-[22px] text-white/85">
              <li>
                <Link
                  href="/about"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  Terms
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-2 lg:space-y-3">
            <h4 className="text-[14px] font-medium leading-[22px] text-white mb-2">
              Contact
            </h4>
            <ul className="flex flex-col text-[14px] leading-[22px] text-white/85">
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors break-all"
                >
                  {contactEmail}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                  className="inline-flex min-h-[44px] lg:min-h-[32px] items-center hover:text-[#f6e6e1] transition-colors"
                >
                  {contactPhone}
                </a>
              </li>
              <li className="inline-flex min-h-[44px] lg:min-h-[32px] items-center text-white/80 whitespace-pre-line">
                {address}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] leading-[18px] text-white/70">
          <p>&copy; {new Date().getFullYear()} TheWeddingSpace. All rights reserved.</p>
          <p>TheWeddingSpace — Venues, catering, decoration &amp; photography.</p>
        </div>
      </div>
    </footer>
  );
}
