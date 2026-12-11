import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Activity,
  BookOpen,
  Flag,
  LayoutDashboard,
  Shield,
  Users,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Avatar } from '@/components/Avatar';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/dashboard');

  const [
    userCount,
    challengeCount,
    activeChallengeCount,
    moduleCount,
    submissionCount,
    users,
    recentSubmissions,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.challenge.count(),
    prisma.challenge.count({ where: { isActive: true } }),
    prisma.learningModule.count(),
    prisma.submission.count(),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        solves: { select: { earnedPoints: true } },
      },
      take: 20,
    }),
    prisma.submission.findMany({
      orderBy: { submittedAt: 'desc' },
      take: 15,
      include: {
        user: { select: { name: true } },
        challenge: { select: { title: true } },
      },
    }),
  ]);

  const stats = [
    { label: 'Total Pengguna', value: userCount, icon: Users },
    {
      label: 'Room Aktif',
      value: `${activeChallengeCount}/${challengeCount}`,
      icon: Flag,
    },
    { label: 'Modul Materi', value: moduleCount, icon: BookOpen },
    { label: 'Total Submisi', value: submissionCount, icon: Activity },
  ];

  return (
    <div className="min-h-[calc(100vh-60px)] bg-canvas pb-12">
      {/* Admin Navy Header Bar */}
      <div className="border-b border-navy-light bg-navy text-white">
        <div className="thm-container pt-6">
          <div className="pb-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#88cc14]">
              <Shield className="h-3.5 w-3.5" />
              Administrator
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Admin Panel
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Ringkasan aktivitas platform, pengguna terdaftar, dan submisi flag
              terbaru.
            </p>
          </div>

          <nav className="flex gap-1 overflow-x-auto border-t border-white/10">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] border-[#88cc14] px-3.5 py-3 text-sm font-semibold text-white"
            >
              <LayoutDashboard className="h-4 w-4 text-[#88cc14]" />
              Ringkasan
            </Link>
            <Link
              href="/admin/challenges"
              className="inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] border-transparent px-3.5 py-3 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              <Flag className="h-4 w-4" />
              Kategori &amp; Room
            </Link>
            <Link
              href="/admin/content"
              className="inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] border-transparent px-3.5 py-3 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              <BookOpen className="h-4 w-4" />
              Materi
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="thm-container space-y-6 py-7">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="thm-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {item.label}
                  </p>
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-subtle text-navy">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 font-mono text-2xl font-bold text-ink sm:text-3xl">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Tables Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Registered Users */}
          <section className="thm-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-border bg-subtle px-5 py-3.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink">
                Pengguna Terdaftar
              </h2>
              <span className="rounded border border-border bg-white px-2 py-0.5 text-xs font-medium text-muted">
                {users.length} terbaru
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-subtle text-xs font-semibold uppercase tracking-wide text-muted">
                    <th className="px-5 py-2.5">Pengguna</th>
                    <th className="px-5 py-2.5">Role</th>
                    <th className="px-5 py-2.5 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u) => {
                    const xp = u.solves.reduce((s, i) => s + i.earnedPoints, 0);
                    return (
                      <tr
                        key={u.id}
                        className="transition hover:bg-subtle/70"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={u.name} size={32} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink">
                                {u.name}
                              </p>
                              <p className="truncate text-xs text-muted">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                              u.role === 'ADMIN'
                                ? 'border border-amber-200 bg-amber-50 text-amber-800'
                                : 'border border-border bg-subtle text-muted'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-bold text-thm-green-dark">
                          {xp} XP
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent Submissions */}
          <section className="thm-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-border bg-subtle px-5 py-3.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink">
                Submisi Terbaru
              </h2>
              <span className="rounded border border-border bg-white px-2 py-0.5 text-xs font-medium text-muted">
                {recentSubmissions.length} terakhir
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-subtle text-xs font-semibold uppercase tracking-wide text-muted">
                    <th className="px-5 py-2.5">Peserta &amp; Room</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentSubmissions.map((sub) => (
                    <tr
                      key={sub.id}
                      className="transition hover:bg-subtle/70"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium text-ink">
                          {sub.user.name}{' '}
                          <span className="text-faint">—</span>{' '}
                          <span className="text-body">
                            {sub.challenge.title}
                          </span>
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-muted">
                          {new Date(sub.submittedAt).toLocaleString('id-ID')}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                            sub.status === 'CORRECT'
                              ? 'border border-[#c6e595] bg-[#f4faeb] text-[#3a6b00]'
                              : 'border border-red-200 bg-red-50 text-red-700'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
