'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Swords,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { Logo } from './Logo';

interface NavUser {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

interface NavStats {
  xp: number;
  streak: number;
  rankName: string;
  level: number;
}

const LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/challenges', label: 'Practice', icon: Swords },
  { href: '/leaderboard', label: 'Compete', icon: Trophy },
];

export function Navbar({
  user,
  stats,
}: {
  user: NavUser | null;
  stats: NavStats | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const links =
    user?.role === 'ADMIN'
      ? [...LINKS, { href: '/admin', label: 'Admin', icon: Settings }]
      : LINKS;

  return (
    <header className="sticky top-0 z-50 border-b border-navy-light/60 bg-navy text-white shadow-sm">
      <div className="thm-container flex h-[60px] items-center gap-6">
        <Link href={user ? '/dashboard' : '/'} className="shrink-0">
          <Logo inverted />
        </Link>

        {/* Navigasi utama khas TryHackMe */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative flex items-center gap-1.5 rounded-md px-3 py-2 text-[13.5px] font-medium transition ${
                  active
                    ? 'text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <l.icon
                  className={`h-4 w-4 ${active ? 'text-[#88cc14]' : 'text-slate-400'}`}
                />
                {l.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[11px] h-[3px] rounded-t bg-[#88cc14]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Kanan: Search, Streak, Avatar Dropdown */}
        <div className="ml-auto hidden items-center gap-2.5 md:flex">
          <Link
            href="/challenges"
            title="Cari Room"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Search className="h-4 w-4" />
          </Link>

          {user ? (
            <>
              {stats && (
                <>
                  <Link
                    href="/profile"
                    title="Streak harian"
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-bold transition hover:bg-white/10 ${
                      stats.streak > 0 ? 'text-amber-400' : 'text-slate-400'
                    }`}
                  >
                    <Flame className="h-4 w-4" />
                    <span>{stats.streak}</span>
                  </Link>

                  <span className="hidden rounded bg-navy-dark px-2 py-1 font-mono text-xs font-semibold text-slate-200 lg:inline-block">
                    <span className="text-[#88cc14]">
                      [0x{stats.level.toString(16).toUpperCase()}]
                    </span>{' '}
                    {stats.rankName}
                  </span>
                </>
              )}

              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-1.5 rounded-md p-1 transition hover:bg-white/10"
                  aria-label="Menu akun"
                >
                  <Avatar name={user.name} size={32} />
                  <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-white text-ink shadow-xl">
                    <div className="border-b border-border bg-subtle px-4 py-3">
                      <p className="truncate text-sm font-bold text-ink">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      {stats && (
                        <p className="mt-1 font-mono text-xs font-semibold text-[#4f8a00]">
                          {stats.xp} XP · {stats.rankName}
                        </p>
                      )}
                    </div>
                    <div className="p-1.5 text-sm">
                      <Link
                        href="/profile"
                        className="flex items-center gap-2.5 rounded-md px-3 py-2 text-body hover:bg-subtle"
                      >
                        <User className="h-4 w-4 text-muted" /> Profil saya
                      </Link>
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2.5 rounded-md px-3 py-2 text-body hover:bg-subtle"
                      >
                        <LayoutDashboard className="h-4 w-4 text-muted" />{' '}
                        Dashboard
                      </Link>
                      {user.role === 'ADMIN' && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-body hover:bg-subtle"
                        >
                          <Settings className="h-4 w-4 text-muted" /> Panel
                          Admin
                        </Link>
                      )}
                      <div className="my-1 border-t border-border" />
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-thm-red hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" /> Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-[#88cc14] px-3.5 py-1.5 text-sm font-bold text-navy-dark transition hover:bg-[#97dc1e]"
              >
                Join for FREE
              </Link>
            </div>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="ml-auto rounded-md p-2 text-white md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-navy-light bg-navy-dark md:hidden">
          <div className="thm-container space-y-1 py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  isActive(l.href)
                    ? 'bg-white/10 text-[#88cc14]'
                    : 'text-slate-300'
                }`}
              >
                <l.icon className="h-4 w-4" /> {l.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-navy-light pt-3">
              {user ? (
                <div className="flex items-center justify-between px-3">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 text-sm text-white"
                  >
                    <Avatar name={user.name} size={28} /> {user.name}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-sm font-medium text-red-400"
                  >
                    Keluar
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 px-3">
                  <Link
                    href="/login"
                    className="flex-1 rounded-md border border-slate-500 py-2 text-center text-sm font-medium text-white"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    className="flex-1 rounded-md bg-[#88cc14] py-2 text-center text-sm font-bold text-navy-dark"
                  >
                    Join for FREE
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
