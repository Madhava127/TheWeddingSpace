'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export default function ContactPage() {
  const [settings, setSettings] = useState<any>({});
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [loading, setLoading] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  useEffect(() => {
    supabase
      .from('site_settings')
      .select('contact_email, contact_phone, address, instagram_url, facebook_url')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSettings(data);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('contact_enquiries').insert(form);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Thank you! We will get back to you shortly.');
      setForm({ name: '', email: '', phone: '', message: '' });
    }
    setLoading(false);
  }

  return (
    <div className="bg-[#faf7f2] min-h-[70vh]">
      <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-[120px] lg:py-16">
        <div className="mb-12 max-w-[600px]">
          <p className="tws-eyebrow mb-3 text-[#9f2b4e]">Contact</p>
          <h1 className="font-serif text-[40px] sm:text-[52px] font-medium leading-[1.1] text-[#1f2430]">
            We would love to hear from you.
          </h1>
          <p className="mt-4 text-[16px] leading-[26px] text-[#606875]">
            Questions about venue availability, custom menus, or an upcoming booking? Send us a
            note and our team will respond promptly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Form */}
          <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 sm:p-8">
            <h2 className="font-serif text-[28px] font-medium text-[#1f2430] mb-6">
              Send a message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Full name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="tws-input h-11 w-full px-3.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 90000 00000"
                    className="tws-input h-11 w-full px-3.5 text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="tws-input h-11 w-full px-3.5 text-[14px]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1f2430]">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your event date, expected guests, or questions..."
                  className="tws-input w-full p-3.5 text-[14px] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#9f2b4e] px-8 text-[14px] font-medium text-white hover:bg-[#861f3e] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {loading ? 'Sending...' : 'Send message'}
              </button>
            </form>
          </div>

          {/* Info Card */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#e8e2da] bg-white p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-[28px] font-medium text-[#1f2430]">
                Contact details
              </h2>

              <div className="space-y-5">
                {settings.contact_email && (
                  <div className="flex items-start gap-3">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f6e6e1] text-[#9f2b4e]">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#606875]">
                        Email
                      </p>
                      <a
                        href={`mailto:${settings.contact_email}`}
                        className="text-[14px] font-medium text-[#1f2430] hover:text-[#9f2b4e]"
                      >
                        {settings.contact_email}
                      </a>
                    </div>
                  </div>
                )}

                {settings.contact_phone && (
                  <div className="flex items-start gap-3">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f6e6e1] text-[#9f2b4e]">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#606875]">
                        Phone
                      </p>
                      <a
                        href={`tel:${settings.contact_phone}`}
                        className="text-[14px] font-medium text-[#1f2430] hover:text-[#9f2b4e]"
                      >
                        {settings.contact_phone}
                      </a>
                    </div>
                  </div>
                )}

                {settings.address && (
                  <div className="flex items-start gap-3">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f6e6e1] text-[#9f2b4e]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#606875]">
                        Address
                      </p>
                      <p className="text-[14px] leading-[22px] text-[#1f2430] whitespace-pre-line">
                        {settings.address}
                      </p>
                    </div>
                  </div>
                )}

                {!settings.contact_email && !settings.contact_phone && !settings.address && (
                  <p className="text-[14px] text-[#606875]">
                    Contact details can be configured inside the Admin Settings panel.
                  </p>
                )}
              </div>

              {(settings.instagram_url || settings.facebook_url) && (
                <div className="border-t border-[#e8e2da] pt-5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#606875] mb-3">
                    Follow us
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {settings.instagram_url && (
                      <a
                        href={settings.instagram_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center rounded-full border border-[#e8e2da] px-4 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e]"
                      >
                        Instagram
                      </a>
                    )}
                    {settings.facebook_url && (
                      <a
                        href={settings.facebook_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center rounded-full border border-[#e8e2da] px-4 text-[13px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e]"
                      >
                        Facebook
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
