import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = {
  title: 'CyberLab — Capture The Flag & Cybersecurity Training',
  description:
    'Platform pembelajaran keamanan siber berbasis materi terstruktur, room Capture The Flag, validasi flag server-side, dan leaderboard.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  let userStats: { totalXP: number; solvedCount: number } | null = null;
  if (user) {
    const solves = await prisma.solvedChallenge.findMany({
      where: { userId: user.id },
      select: { earnedPoints: true },
    });
    userStats = {
      totalXP: solves.reduce((sum, s) => sum + s.earnedPoints, 0),
      solvedCount: solves.length,
    };
  }

  return (
    <html lang="id" id="top">
      <body className="min-h-screen bg-[#f2f1eb] text-[#141414] selection:bg-[#d4ff2b] selection:text-[#141414]">
        <Navbar user={user} stats={userStats} />
        <main className="min-h-[calc(100vh-10rem)] w-full">{children}</main>

        {/* Full-bleed Monumental Footer */}
        <footer className="border-t border-[#d8d7ce] bg-[#f2f1eb]">
          <div className="mx-auto max-w-[1280px] px-6 pt-14 pb-8 sm:px-10">
            <div className="grid grid-cols-2 gap-8 pb-12 text-xs sm:grid-cols-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
                  Platform
                </p>
                <ul className="mt-3 space-y-1.5 font-medium text-[#141414]">
                  <li>
                    <Link href="/" className="hover:underline">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link href="/challenges" className="hover:underline">
                      CTF Rooms
                    </Link>
                  </li>
                  <li>
                    <Link href="/learn" className="hover:underline">
                      Learning Modules
                    </Link>
                  </li>
                  <li>
                    <Link href="/leaderboard" className="hover:underline">
                      Leaderboard
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
                  Disciplines
                </p>
                <ul className="mt-3 space-y-1.5 font-medium text-[#141414]">
                  <li>
                    <Link
                      href="/challenges?category=web-security"
                      className="hover:underline"
                    >
                      Web Security
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/challenges?category=cryptography"
                      className="hover:underline"
                    >
                      Cryptography
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/challenges?category=forensics"
                      className="hover:underline"
                    >
                      Forensics
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/challenges?category=linux"
                      className="hover:underline"
                    >
                      Linux &amp; General
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
                  Account
                </p>
                <ul className="mt-3 space-y-1.5 font-medium text-[#141414]">
                  <li>
                    <Link href="/dashboard" className="hover:underline">
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/profile" className="hover:underline">
                      Profile &amp; Badges
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="hover:underline">
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="hover:underline">
                      Create Account
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
                  Workshop Project
                </p>
                <p className="mt-3 font-medium leading-relaxed text-[#141414]">
                  Kelompok 10 (Dark Army)
                  <br />
                  Teknik Informatika
                  <br />
                  Politeknik Negeri Lhokseumawe
                </p>
              </div>
            </div>

            <div className="select-none py-6">
              <svg
                viewBox="0 0 1200 155"
                className="h-auto w-full fill-[#111111]"
                role="img"
                aria-label="CYBERLAB"
              >
                <text
                  x="0"
                  y="132"
                  textLength="1140"
                  lengthAdjust="spacingAndGlyphs"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                  fontSize="158"
                  fontWeight="900"
                  letterSpacing="-8"
                >
                  CYBERLAB
                </text>
                <text
                  x="1152"
                  y="54"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                  fontSize="44"
                  fontWeight="700"
                >
                  ®
                </text>
              </svg>
            </div>

            <div className="mt-4 flex flex-col items-start justify-between gap-4 border-t border-[#d8d7ce] pt-6 text-[11px] text-[#76766e] sm:flex-row sm:items-center">
              <p>
                © 2026 CyberLab · Platform Pembelajaran Keamanan Siber &amp;
                Capture The Flag
              </p>
              <a
                href="#top"
                className="bg-[#141414] px-5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#f2f1eb] transition hover:bg-[#333333]"
              >
                Back to Top
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
