'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Building2,
  CalendarOff,
  UtensilsCrossed,
  Sparkles,
  Camera,
  Users,
  CreditCard,
  Mail,
  Settings,
  Menu,
  X,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const ADMIN_LINKS = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
  { name: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
  { name: 'Halls', href: '/admin/halls', icon: Building2 },
  { name: 'Availability', href: '/admin/availability', icon: CalendarOff },
  { name: 'Catering', href: '/admin/food', icon: UtensilsCrossed },
  { name: 'Decoration', href: '/admin/decoration', icon: Sparkles },
  { name: 'Photography', href: '/admin/photography', icon: Camera },
  { name: 'Customers', href: '/admin/customers', icon: Users },
  { name: 'Payments', href: '/admin/payments', icon: CreditCard },
  { name: 'Enquiries', href: '/admin/enquiries', icon: Mail },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string>('Admin account');
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }: { data: { user: { email?: string } | null } }) => {
      if (data.user?.email) setAdminEmail(data.user.email);
    });
  }, [supabase]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-[68px] items-center justify-between border-b border-[#e8e2da] px-5">
        <Link
          href="/admin"
          className="font-serif text-[22px] font-semibold tracking-[-0.01em] text-[#1f2430]"
        >
          TheWeddingSpace
        </Link>
        <Link
          href="/"
          title="Return to public site"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e8e2da] text-[#606875] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#606875]">
          Operations
        </p>
        <nav className="space-y-1">
          {ADMIN_LINKS.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] transition-colors ${
                  active
                    ? 'bg-[#f6e6e1] font-semibold text-[#9f2b4e]'
                    : 'font-medium text-[#1f2430]/80 hover:bg-[#faf7f2] hover:text-[#1f2430]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#9f2b4e]' : 'text-[#606875]'}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#e8e2da] p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-[13px] font-medium text-[#606875] hover:bg-[#fff0ed] hover:text-[#b42318] transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f5f6f8] text-[#1f2430]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col lg:border-r lg:border-[#e8e2da] lg:sticky lg:top-0 lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-[#1f2430]/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative h-full w-[264px] border-r border-[#e8e2da] bg-white shadow-2xl">
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e2da] bg-white text-[#1f2430] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-[#e8e2da] bg-white px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#e8e2da] text-[#1f2430] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-[13px] text-[#606875]">
              <Link href="/admin" className="hover:text-[#9f2b4e]">
                Admin
              </Link>
              <span>/</span>
              <span className="font-medium text-[#1f2430] capitalize">
                {pathname === '/admin'
                  ? 'Dashboard'
                  : pathname?.split('/')[2]?.replace(/-/g, ' ') || 'Overview'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="hidden sm:inline-flex h-9 items-center rounded-full border border-[#e8e2da] px-4 text-[12px] font-medium text-[#1f2430] hover:border-[#9f2b4e] hover:text-[#9f2b4e] transition-colors"
            >
              View live site
            </Link>
            <div className="text-right">
              <p className="text-[13px] font-semibold text-[#1f2430] leading-tight">Admin account</p>
              <p className="text-[11px] text-[#606875] max-w-[160px] truncate">{adminEmail}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 min-w-0">{children}</main>
      </div>
    </div>
  );
}
