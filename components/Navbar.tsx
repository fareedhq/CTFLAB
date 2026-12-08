'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Fragment, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AuthUser } from '@/lib/auth';

export function Navbar({
  user,
  stats,
}: {
  user: AuthUser | null;
  stats?: { totalXP: number; solvedCount: number } | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navLinks = [
    ...(user ? [{ href: '/dashboard', label: 'Dashboard' }] : []),
    { href: '/challenges', label: 'Rooms' },
    { href: '/learn', label: 'Learn' },
    { href: '/leaderboard', label: 'Leaderboard' },
    ...(user?.role === 'ADMIN' ? [{ href: '/admin', label: 'Admin' }] : []),
  ];

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#2a2a28] bg-[#161616]/95 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-[1280px] grid-cols-2 items-center px-6 sm:px-10 md:grid-cols-12">
        {/* Left: Crisp Geometric Brand */}
        <div className="md:col-span-3">
          <Link
            href="/"
            className="inline-flex items-baseline gap-1 font-mono text-sm font-black uppercase tracking-[0.16em] text-[#f2f1eb] transition hover:text-[#d4ff2b]"
          >
            <span>CYBERLAB</span>
            <span className="text-[10px] text-[#d4ff2b]">®</span>
          </Link>
        </div>

        {/* Center: Dot-separated Architectural Monospace Links */}
        <nav className="hidden items-center justify-center gap-3.5 md:col-span-6 md:flex">
          {navLinks.map((item, idx) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Fragment key={item.href}>
                {idx > 0 && (
                  <span className="text-[10px] text-[#4a4a44]" aria-hidden="true">
                    ·
                  </span>
                )}
                <Link
                  href={item.href}
                  className={`font-mono text-[11px] uppercase tracking-[0.14em] transition ${
                    active
                      ? 'font-semibold text-[#d4ff2b] underline underline-offset-8'
                      : 'text-[#a8a8a0] hover:text-[#f2f1eb]'
                  }`}
                >
                  {item.label}
                </Link>
              </Fragment>
            );
          })}
        </nav>

        {/* Right: Cream Architectural CTA / User Pill */}
        <div className="hidden items-center justify-end gap-4 md:col-span-3 md:flex">
          {user ? (
            <>
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 border border-[#32322e] bg-[#1e1e1c] px-3 py-1.5 font-mono text-[11px] text-[#f2f1eb] transition hover:border-[#d4ff2b]"
              >
                <span className="max-w-[110px] truncate">{user.name}</span>
                {stats && (
                  <span className="text-[#d4ff2b]">{stats.totalXP} XP</span>
                )}
              </Link>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="font-mono text-[11px] uppercase tracking-wider text-[#888880] transition hover:text-[#f2f1eb] disabled:opacity-40"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#a8a8a0] transition hover:text-[#f2f1eb]"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="bg-[#f2f1eb] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#141414] transition hover:bg-[#d4ff2b]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="flex justify-end md:hidden">
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-1 text-[#f2f1eb]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#2a2a28] bg-[#141414] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="font-mono text-xs uppercase tracking-wider text-[#f2f1eb]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-[#2a2a28] pt-3">
              {user ? (
                <div className="flex items-center justify-between font-mono text-xs">
                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="text-[#d4ff2b]"
                  >
                    {user.name}
                  </Link>
                  <button onClick={handleLogout} className="text-[#888880]">
                    Keluar
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="font-mono text-xs uppercase text-[#a8a8a0]"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="bg-[#f2f1eb] px-4 py-1.5 font-mono text-xs font-bold uppercase text-[#141414]"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
