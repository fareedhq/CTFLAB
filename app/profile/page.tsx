import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DifficultyBadge } from '@/components/DifficultyBadge';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const [solves, allAchievements, userAchievements] = await Promise.all([
    prisma.solvedChallenge.findMany({
      where: { userId: user.id },
      include: {
        challenge: { include: { category: true } },
      },
      orderBy: { solvedAt: 'desc' },
    }),
    prisma.achievement.findMany(),
    prisma.userAchievement.findMany({
      where: { userId: user.id },
    }),
  ]);

  const unlockedMap = new Map(
    userAchievements.map((ua) => [ua.achievementId, ua.unlockedAt])
  );
  const totalXP = solves.reduce((sum, s) => sum + s.earnedPoints, 0);
  const level = Math.floor(totalXP / 250) + 1;

  return (
    <div>
      <section className="w-full bg-[#161616] text-[#f2f1eb]">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-6 py-12 sm:flex-row sm:items-end sm:px-10">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#888880]">
              [PROFILE · {user.role}]
            </p>
            <h1 className="mt-3 text-3xl font-normal uppercase tracking-[-0.02em]">
              {user.name}
            </h1>
            <p className="mt-1.5 font-mono text-xs text-[#a8a8a0]">
              {user.email} · Joined{' '}
              {new Date(user.createdAt).toLocaleDateString('id-ID')}
            </p>
          </div>

          <div className="flex gap-8 font-mono">
            <div>
              <p className="text-xl font-bold text-[#d4ff2b]">{totalXP}</p>
              <p className="text-[10px] text-[#888880]">TOTAL XP</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[#f2f1eb]">Lv.{level}</p>
              <p className="text-[10px] text-[#888880]">LEVEL</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[#f2f1eb]">{solves.length}</p>
              <p className="text-[10px] text-[#888880]">SOLVED</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-12 px-6 py-12 sm:px-10">

      <section className="grid grid-cols-1 gap-8 border-b border-[#d8d7ce] pb-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
            [ACHIEVEMENTS · {userAchievements.length}/{allAchievements.length}]
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {allAchievements.map((ach) => {
            const unlocked = unlockedMap.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`border-t p-4 ${
                  unlocked
                    ? 'border-[#141414] bg-[#faf9f5]'
                    : 'border-[#d8d7ce] opacity-50'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-[#141414]">
                    {ach.name}
                  </p>
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      unlocked
                        ? 'bg-[#d4ff2b] px-1.5 py-0.5 text-[#141414]'
                        : 'text-[#8a8a80]'
                    }`}
                  >
                    {unlocked ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#666660]">
                  {ach.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
            [SOLVE HISTORY]
          </p>
        </div>
        <div className="lg:col-span-8">
          {solves.length === 0 ? (
            <p className="text-xs text-[#666660]">
              Belum ada room selesai.{' '}
              <Link
                href="/challenges"
                className="font-semibold text-[#141414] underline"
              >
                Mulai latihan
              </Link>
            </p>
          ) : (
            <div className="divide-y divide-[#d8d7ce] border-y border-[#d8d7ce]">
              {solves.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs"
                >
                  <div>
                    <Link
                      href={`/challenges/${s.challenge.slug}`}
                      className="font-semibold text-[#141414] hover:underline"
                    >
                      {s.challenge.title}
                    </Link>
                    <p className="font-mono text-[11px] text-[#76766e]">
                      {s.challenge.category.name} ·{' '}
                      {new Date(s.solvedAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <DifficultyBadge difficulty={s.challenge.difficulty} />
                    <span className="font-mono font-bold text-[#141414]">
                      +{s.earnedPoints} XP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      </div>
    </div>
  );
}
