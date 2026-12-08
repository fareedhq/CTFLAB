import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DifficultyBadge } from '@/components/DifficultyBadge';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const [categories, activeChallenges, solves, recentSubmissions, badgesCount] =
    await Promise.all([
      prisma.category.findMany({
        orderBy: { order: 'asc' },
        include: {
          challenges: {
            where: { isActive: true },
            select: { id: true },
          },
        },
      }),
      prisma.challenge.findMany({
        where: { isActive: true },
        orderBy: [{ difficulty: 'asc' }, { points: 'asc' }],
        include: { category: true },
      }),
      prisma.solvedChallenge.findMany({
        where: { userId: user.id },
        select: { challengeId: true, earnedPoints: true },
      }),
      prisma.submission.findMany({
        where: { userId: user.id },
        include: { challenge: true },
        orderBy: { submittedAt: 'desc' },
        take: 6,
      }),
      prisma.userAchievement.count({ where: { userId: user.id } }),
    ]);

  const solvedSet = new Set(solves.map((s) => s.challengeId));
  const totalXP = solves.reduce((sum, s) => sum + s.earnedPoints, 0);
  const level = Math.floor(totalXP / 250) + 1;
  const totalRooms = activeChallenges.length;
  const pct = totalRooms > 0 ? Math.round((solves.length / totalRooms) * 100) : 0;

  const nextChallenges = activeChallenges
    .filter((c) => !solvedSet.has(c.id))
    .slice(0, 4);

  return (
    <div>
      {/* Full-bleed Dark Charcoal Profile Header */}
      <section className="w-full bg-[#161616] text-[#f2f1eb]">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-6 py-12 sm:flex-row sm:items-start sm:px-10">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#888880]">
              [DASHBOARD · LEVEL {level}]
            </p>
            <h1 className="mt-3 text-3xl font-normal uppercase tracking-[-0.02em] sm:text-4xl">
              {user.name}
            </h1>
            <p className="mt-2 font-mono text-xs text-[#a8a8a0]">
              {totalXP} XP · {solves.length}/{totalRooms} ROOMS ({pct}%) ·{' '}
              {badgesCount} BADGES
            </p>
          </div>

          <Link
            href="/challenges"
            className="avande-chamfer flex h-24 w-28 shrink-0 flex-col justify-between bg-[#d4ff2b] p-3.5 text-[#141414] transition hover:bg-[#e1ff66]"
          >
            <span className="text-right font-mono text-[10px] font-bold uppercase leading-tight">
              CONTINUE
              <br />
              ROOMS
            </span>
            <span className="text-right font-mono text-xs font-bold">
              &gt;&gt;&gt;
            </span>
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-12 px-6 py-12 sm:px-10">

      {/* Progress by Category */}
      <section className="grid grid-cols-1 gap-8 border-b border-[#d8d7ce] pb-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
            [01 / PROGRESS]
          </p>
          <h2 className="mt-2 text-xl font-medium text-[#141414]">
            Progres per Kategori
          </h2>
        </div>

        <div className="space-y-5 lg:col-span-8">
          {categories.map((cat) => {
            const total = cat.challenges.length;
            const done = cat.challenges.filter((c) => solvedSet.has(c.id)).length;
            const catPct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <Link
                key={cat.id}
                href={`/challenges?category=${cat.slug}`}
                className="group block"
              >
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-[#141414] group-hover:underline">
                    {cat.name}
                  </span>
                  <span className="font-mono text-[#666660]">
                    {done}/{total} · {catPct}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-[#deddd4]">
                  <div
                    className="h-full bg-[#141414] transition-all"
                    style={{ width: `${catPct}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Next Challenges & Activity */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
            [02 / RECOMMENDED ROOMS]
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {nextChallenges.length === 0 ? (
              <p className="text-sm text-[#55554e]">
                Semua room aktif telah diselesaikan.
              </p>
            ) : (
              nextChallenges.map((ch) => (
                <Link
                  key={ch.id}
                  href={`/challenges/${ch.slug}`}
                  className="group flex flex-col justify-between border-t border-[#141414] bg-[#faf9f5] p-5 transition hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#76766e]">
                      <span>{ch.category.name}</span>
                      <DifficultyBadge difficulty={ch.difficulty} />
                    </div>
                    <h3 className="mt-2.5 text-base font-medium text-[#141414] group-hover:underline">
                      {ch.title}
                    </h3>
                  </div>
                  <p className="mt-4 font-mono text-xs font-semibold text-[#141414]">
                    +{ch.points} XP →
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
            [03 / RECENT SUBMISSIONS]
          </p>
          <div className="divide-y divide-[#d8d7ce] border-y border-[#d8d7ce]">
            {recentSubmissions.length === 0 ? (
              <p className="py-6 text-xs text-[#76766e]">
                Belum ada submission.
              </p>
            ) : (
              recentSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <Link
                      href={`/challenges/${sub.challenge.slug}`}
                      className="font-medium text-[#141414] hover:underline"
                    >
                      {sub.challenge.title}
                    </Link>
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
              ))
            )}
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
