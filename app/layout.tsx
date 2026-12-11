import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Logo } from '@/components/Logo';
import { getCurrentUser } from '@/lib/auth';
import { getUserStats } from '@/lib/stats';

export const metadata: Metadata = {
  title: 'CyberLab — Platform Latihan Cyber Security',
  description:
    'Belajar keamanan siber lewat latihan langsung: room berpanduan, terminal di browser, learning path, dan leaderboard.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  let navStats: {
    xp: number;
    streak: number;
    rankName: string;
    level: number;
  } | null = null;
  if (user) {
    const stats = await getUserStats(user.id);
    navStats = {
      xp: stats.xp,
      streak: stats.streak,
      rankName: stats.rank.name,
      level: stats.rank.level,
    };
  }

  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col bg-canvas text-ink">
        <Navbar
          user={
            user
              ? {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                }
              : null
          }
          stats={navStats}
        />
        <main className="flex-1">{children}</main>

        <footer className="border-t border-border bg-white text-muted">
          <div className="thm-container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Logo inverted={false} />
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted">
                Platform latihan keamanan siber berbasis room dan learning path.
                Kelompok 10 Dark Army — Politeknik Negeri Lhokseumawe.
              </p>
            </div>
            <FooterCol
              title="Learn"
              links={[
                ['/learn', 'Learning Paths'],
                ['/challenges', 'All Rooms'],
                ['/challenges/tutorial', 'Tutorial Room'],
              ]}
            />
            <FooterCol
              title="Compete"
              links={[
                ['/leaderboard', 'Leaderboard'],
                ['/profile', 'Profile & Badges'],
                ['/dashboard', 'Dashboard'],
              ]}
            />
            <FooterCol
              title="Account"
              links={[
                ['/login', 'Log in'],
                ['/register', 'Create Account'],
              ]}
            />
          </div>
          <div className="border-t border-border bg-subtle">
            <div className="thm-container flex flex-col justify-between gap-2 py-4 text-xs text-muted sm:flex-row">
              <p>© {new Date().getFullYear()} CyberLab. Edukasi keamanan siber.</p>
              <p>Gunakan ilmu keamanan siber secara etis dan bertanggung jawab.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: [string, string][];
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-ink">
        {title}
      </p>
      <ul className="mt-2.5 space-y-2 text-xs">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-muted transition hover:text-ink">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
