import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Award, Calendar, CheckCircle2, Flame, Lock } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { activityByDay, getLeaderboard, getUserStats } from '@/lib/stats';
import { Avatar } from '@/components/Avatar';
import { CategoryIcon } from '@/components/CategoryIcon';
import { DifficultyBadge } from '@/components/DifficultyBadge';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const [stats, solves, allAchievements, unlocked, leaderboard] =
    await Promise.all([
      getUserStats(user.id),
      prisma.solvedChallenge.findMany({
        where: { userId: user.id },
        include: { challenge: { include: { category: true } } },
        orderBy: { solvedAt: 'desc' },
      }),
      prisma.achievement.findMany({ orderBy: { code: 'asc' } }),
      prisma.userAchievement.findMany({
        where: { userId: user.id },
        select: { achievementId: true, unlockedAt: true },
      }),
      getLeaderboard(),
    ]);

  const unlockedMap = new Map(
    unlocked.map((u) => [u.achievementId, u.unlockedAt])
  );
  const myRankPos = leaderboard.findIndex((u) => u.id === user.id) + 1;
  const heatmap = activityByDay(stats.activityDates, 84);

  function heatColor(count: number) {
    if (count === 0) return 'bg-slate-100 border-slate-200';
    if (count === 1) return 'bg-[#d9f2a8] border-[#c4e880]';
    if (count <= 3) return 'bg-[#9ad832] border-[#82c11a]';
    return 'bg-[#5ca100] border-[#4a8200]';
  }

  return (
    <div className="pb-16">
      {/* Banner Profil Navy khas TryHackMe */}
      <section className="bg-navy text-white">
        <div className="thm-container py-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar
                name={user.name}
                size={68}
                className="ring-2 ring-white/30"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-navy-dark px-2 py-0.5 font-mono text-xs font-bold text-[#88cc14]">
                    [0x{stats.rank.level.toString(16).toUpperCase()}]{' '}
                    {stats.rank.name}
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] text-slate-200">
                    {user.role}
                  </span>
                </div>
                <h1 className="mt-1.5 text-2xl font-bold text-white">
                  {user.name}
                </h1>
                <p className="text-xs text-slate-300">
                  {user.email} · Bergabung{' '}
                  {new Date(user.createdAt).toLocaleDateString('id-ID', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-navy-dark px-4 py-2.5">
                <p className="font-mono text-lg font-bold text-white">
                  {myRankPos > 0 ? `#${myRankPos}` : '—'}
                </p>
                <p className="text-[11px] text-slate-400">Rank</p>
              </div>
              <div className="rounded-lg bg-navy-dark px-4 py-2.5">
                <p className="font-mono text-lg font-bold text-[#88cc14]">
                  {stats.xp}
                </p>
                <p className="text-[11px] text-slate-400">XP</p>
              </div>
              <div className="rounded-lg bg-navy-dark px-4 py-2.5">
                <p className="inline-flex items-center justify-center gap-1 font-mono text-lg font-bold text-amber-400">
                  <Flame className="h-4 w-4" /> {stats.streak}
                </p>
                <p className="text-[11px] text-slate-400">Streak</p>
              </div>
            </div>
          </div>

          <div className="mt-5 max-w-lg">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Progres Rank</span>
              <span className="font-mono font-semibold text-[#88cc14]">
                {stats.rank.next
                  ? `${stats.xp}/${stats.rank.nextXP} XP ke ${stats.rank.next}`
                  : 'Rank Tertinggi'}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-navy-dark">
              <span
                className="block h-full rounded-full bg-[#88cc14]"
                style={{ width: `${stats.rank.progress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="thm-container mt-7 space-y-8">
        {/* Heatmap 12 Minggu */}
        <section className="thm-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Calendar className="h-4 w-4 text-navy" /> Aktivitas 12 Minggu
              Terakhir
            </h2>
            <p className="text-xs text-muted">
              {stats.questionsAnswered} soal terjawab · {stats.roomsCompleted}{' '}
              room selesai
            </p>
          </div>
          <div className="mt-4 overflow-x-auto pb-1">
            <div className="grid min-w-[540px] grid-flow-col grid-rows-7 gap-1.5">
              {heatmap.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count} aktivitas`}
                  className={`h-4 w-4 rounded-xs border ${heatColor(day.count)}`}
                />
              ))}
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-end gap-1.5 text-[11px] text-muted">
            <span>Sedikit</span>
            <span className="h-3 w-3 rounded-xs border border-slate-200 bg-slate-100" />
            <span className="h-3 w-3 rounded-xs border border-[#c4e880] bg-[#d9f2a8]" />
            <span className="h-3 w-3 rounded-xs border border-[#82c11a] bg-[#9ad832]" />
            <span className="h-3 w-3 rounded-xs border border-[#4a8200] bg-[#5ca100]" />
            <span>Aktif</span>
          </div>
        </section>

        {/* Badges */}
        <section>
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <Award className="h-5 w-5 text-[#5ca100]" /> Badges (
            {unlocked.length}/{allAchievements.length})
          </h2>
          <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {allAchievements.map((ach) => {
              const unlockedAt = unlockedMap.get(ach.id);
              const isUnlocked = Boolean(unlockedAt);
              return (
                <div
                  key={ach.id}
                  className={`thm-card flex items-start gap-3 p-4 ${
                    isUnlocked ? '' : 'opacity-60'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      isUnlocked
                        ? 'bg-[#f4faeb] text-[#5ca100]'
                        : 'bg-slate-100 text-faint'
                    }`}
                  >
                    {isUnlocked ? (
                      <CategoryIcon icon={ach.icon} className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-sm font-bold text-ink">
                        {ach.name}
                      </h3>
                      {isUnlocked && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5ca100]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {ach.description}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-faint">
                      {isUnlocked && unlockedAt
                        ? `Terbuka ${new Date(unlockedAt).toLocaleDateString('id-ID')}`
                        : ach.requirement}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Room Selesai */}
        <section>
          <h2 className="text-base font-bold text-ink">
            Room Selesai ({solves.length})
          </h2>
          {solves.length === 0 ? (
            <div className="thm-card mt-3.5 p-7 text-center">
              <p className="text-sm text-muted">
                Belum ada room yang diselesaikan. Mulai dari room Tutorial.
              </p>
              <Link
                href="/challenges/tutorial"
                className="btn-primary mt-3 text-xs"
              >
                Buka Room Tutorial
              </Link>
            </div>
          ) : (
            <div className="thm-card mt-3.5 divide-y divide-border overflow-hidden">
              {solves.map((s) => (
                <Link
                  key={s.id}
                  href={`/challenges/${s.challenge.slug}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-subtle"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-[#5ca100]" />
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {s.challenge.title}
                      </p>
                      <p className="text-xs text-muted">
                        {s.challenge.category.name} · Selesai{' '}
                        {new Date(s.solvedAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <DifficultyBadge difficulty={s.challenge.difficulty} />
                    <span className="font-mono text-xs font-bold text-[#4f8a00]">
                      +{s.challenge.points} XP
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
