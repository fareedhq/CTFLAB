import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

  return (
    <div>
      <div className="w-full bg-[#161616] text-[#f2f1eb]">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-6 py-12 sm:flex-row sm:items-end sm:px-10">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#888880]">
              [ADMINISTRATOR]
            </p>
            <h1 className="mt-3 text-3xl font-normal uppercase tracking-[-0.02em]">
              ADMIN PANEL
            </h1>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/challenges"
              className="bg-[#d4ff2b] px-4 py-2 font-mono text-xs font-bold uppercase text-[#141414]"
            >
              Kelola Challenge
            </Link>
            <Link
              href="/admin/content"
              className="border border-[#454540] px-4 py-2 font-mono text-xs uppercase text-[#f2f1eb] hover:border-[#f2f1eb]"
            >
              Kelola Materi
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] space-y-10 px-6 py-12 sm:px-10">

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Users', value: userCount },
          { label: 'Active Rooms', value: `${activeChallengeCount}/${challengeCount}` },
          { label: 'Modules', value: moduleCount },
          { label: 'Submissions', value: submissionCount },
        ].map((item) => (
          <div
            key={item.label}
            className="border-t border-[#141414] bg-[#faf9f5] p-5"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#76766e]">
              {item.label}
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-[#141414]">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <section>
          <p className="mb-4 font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
            [REGISTERED USERS]
          </p>
          <div className="divide-y divide-[#d8d7ce] border-y border-[#d8d7ce]">
            {users.map((u) => {
              const xp = u.solves.reduce((s, i) => s + i.earnedPoints, 0);
              return (
                <div
                  key={u.id}
                  className="flex items-center justify-between py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#141414]">{u.name}</p>
                    <p className="text-[#76766e]">{u.email}</p>
                  </div>
                  <div className="text-right font-mono">
                    <p className="font-bold text-[#141414]">{xp} XP</p>
                    <p className="text-[10px] text-[#76766e]">{u.role}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <p className="mb-4 font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
            [RECENT SUBMISSIONS]
          </p>
          <div className="divide-y divide-[#d8d7ce] border-y border-[#d8d7ce]">
            {recentSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between py-3 text-xs"
              >
                <div>
                  <p className="font-medium text-[#141414]">
                    {sub.user.name} — {sub.challenge.title}
                  </p>
                  <p className="font-mono text-[10px] text-[#76766e]">
                    {new Date(sub.submittedAt).toLocaleString('id-ID')}
                  </p>
                </div>
                <span
                  className={`font-mono text-[10px] font-bold ${
                    sub.status === 'CORRECT'
                      ? 'bg-[#d4ff2b] px-2 py-0.5 text-[#141414]'
                      : 'text-rose-600'
                  }`}
                >
                  {sub.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
      </div>
    </div>
  );
}
