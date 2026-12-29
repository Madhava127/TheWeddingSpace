'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Menu, X, User, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';

const NAV_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'Halls', href: '/halls' },
  { name: 'Catering', href: '/catering' },
  { name: 'Decoration', href: '/decoration' },
  { name: 'Photography', href: '/photography' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();
        setIsAdmin(profile?.role === 'admin');
      } else {
        setIsAdmin(false);
      }
    };
    fetchUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        setIsAdmin(false);
      } else {
        supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .maybeSingle()
          .then(({ data }: { data: { role?: string } | null }) => setIsAdmin(data?.role === 'admin'));
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMenuOpen(false);
    window.location.href = '/';
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full bg-[#ffffff]/95 backdrop-blur-md border-b border-[#e8e2da] transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_4px_20px_rgba(31,36,48,0.05)]' : ''
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 lg:px-[64px]">
          <Link
            href="/"
            className="font-serif text-[26px] lg:text-[28px] font-semibold tracking-[-0.01em] text-[#1f2430] whitespace-nowrap hover:text-[#9f2b4e] transition-colors"
          >
            TheWeddingSpace
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[14px] leading-[22px] transition-colors whitespace-nowrap relative py-1 ${
                  isActive(link.href)
                    ? 'font-medium text-[#9f2b4e]'
                    : 'font-normal text-[#1f2430] hover:text-[#9f2b4e]'
                }`}
              >
                {link.name}
                {isActive(link.href) && (
                  <span className="absolute inset-x-0 -bottom-[2px] h-[1.5px] rounded-full bg-[#9f2b4e]" />
                )}
              </Link>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e8e2da] px-4 text-[14px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium text-[#1f2430] hover:bg-[#faf7f2] transition-colors"
                >
                  <User className="h-4 w-4" />
                  Account
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e8e2da] px-4 text-[14px] font-medium text-[#606875] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-full px-4 text-[14px] font-medium text-[#1f2430] hover:text-[#9f2b4e] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[#9f2b4e] px-5 text-[14px] font-medium text-white hover:bg-[#861f3e] transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full border border-[#e8e2da] bg-white text-[#1f2430] hover:bg-[#faf7f2] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Overlay (Figma 37:14544) */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="absolute inset-0 bg-[#1f2430]/40 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute right-0 top-0 flex h-full w-full max-w-[390px] flex-col bg-[#faf7f2] shadow-2xl">
            <div className="flex h-[72px] items-center justify-between border-b border-[#e8e2da] bg-white px-5">
              <span className="font-serif text-[24px] font-semibold text-[#1f2430]">
                TheWeddingSpace
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e8e2da] text-[#1f2430] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6">
              <p className="tws-eyebrow mb-3 px-2">Explore</p>
              <nav className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 text-[16px] transition-colors ${
                      isActive(link.href)
                        ? 'bg-[#f6e6e1] font-medium text-[#9f2b4e]'
                        : 'text-[#1f2430] hover:bg-white'
                    }`}
                  >
                    <span>{link.name}</span>
                    {isActive(link.href) && (
                      <span className="h-2 w-2 rounded-full bg-[#9f2b4e]" />
                    )}
                  </Link>
                ))}
              </nav>

              <div className="my-6 h-px bg-[#e8e2da]" />

              <p className="tws-eyebrow mb-3 px-2">Account</p>
              <div className="flex flex-col gap-3">
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#9f2b4e] px-5 text-[15px] font-medium text-white"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      My Bookings & Account
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#e8e2da] bg-white px-5 text-[15px] font-medium text-[#1f2430]"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#e8e2da] bg-white px-5 text-[15px] font-medium text-[#606875] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/signup"
                      className="flex min-h-[48px] items-center justify-center rounded-full bg-[#9f2b4e] px-5 text-[15px] font-medium text-white"
                    >
                      Sign Up
                    </Link>
                    <Link
                      href="/login"
                      className="flex min-h-[48px] items-center justify-center rounded-full border border-[#e8e2da] bg-white px-5 text-[15px] font-medium text-[#1f2430]"
                    >
                      Login
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="border-t border-[#e8e2da] bg-white px-5 py-4 text-[12px] text-[#606875]">
              Thoughtful venues and services for your beautiful beginning.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
