import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  Flame,
  Play,
  Trophy,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  activityByDay,
  getLeaderboard,
  getRoomProgress,
  getUserStats,
} from '@/lib/stats';
import { Avatar } from '@/components/Avatar';
import { RoomCard } from '@/components/RoomCard';
import { RoomBadge } from '@/components/RoomBadge';
import { CategoryIcon } from '@/components/CategoryIcon';

export const dynamic = 'force-dynamic';

const DAY_LABELS = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const [stats, progressMap, rooms, paths, leaderboard, unlockedBadges] =
    await Promise.all([
      getUserStats(user.id),
      getRoomProgress(user.id),
      prisma.challenge.findMany({
        where: { isActive: true },
        orderBy: [{ difficulty: 'asc' }, { createdAt: 'asc' }],
        include: {
          category: true,
          _count: { select: { solves: true } },
        },
      }),
      prisma.learningPath.findMany({
        orderBy: { order: 'asc' },
        include: {
          rooms: {
            orderBy: { order: 'asc' },
            include: {
              challenge: {
                include: { category: true },
              },
            },
          },
        },
      }),
      getLeaderboard(),
      prisma.userAchievement.findMany({
        where: { userId: user.id },
        include: { achievement: true },
        orderBy: { unlockedAt: 'desc' },
        take: 4,
      }),
    ]);

  const myRankPos = leaderboard.findIndex((u) => u.id === user.id) + 1;
  const last7Days = activityByDay(stats.activityDates, 7);

  // Tentukan path aktif (path pertama yang belum 100% selesai)
  const activePath =
    paths.find((p) =>
      p.rooms.some((r) => !progressMap[r.challengeId]?.completed)
    ) ?? paths[0];

  // Room yang sedang dikerjakan atau room berikutnya di activePath
  const inProgress = rooms.filter((r) => {
    const p = progressMap[r.id];
    return p && !p.completed && p.pct > 0;
  });

  const activePathNextRoom = activePath?.rooms.find(
    (r) => !progressMap[r.challengeId]?.completed
  )?.challenge;

  const continueRoom = inProgress[0] ?? activePathNextRoom ?? rooms[0];
  const continueProg = continueRoom ? progressMap[continueRoom.id] : null;

  const recommended = rooms
    .filter(
      (r) =>
        !progressMap[r.id]?.completed &&
        r.id !== continueRoom?.id
    )
    .slice(0, 6);

  const activePathDone = activePath
    ? activePath.rooms.filter((r) => progressMap[r.challengeId]?.completed)
        .length
    : 0;
  const activePathTotal = activePath?.rooms.length ?? 0;
  const activePathPct =
    activePathTotal > 0
      ? Math.round((activePathDone / activePathTotal) * 100)
      : 0;

  return (
    <div className="thm-container py-7">
      {/* Header halaman sederhana khas TryHackMe */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink sm:text-2xl">
            Halo, {user.name.split(' ')[0]}
          </h1>
          <p className="text-xs text-muted">
            Lanjutkan latihan harianmu untuk menjaga streak dan menaikkan rank.
          </p>
        </div>
        <Link href="/challenges" className="btn-secondary text-xs">
          Jelajahi Semua Room
        </Link>
      </div>

      {/* Layout 2 kolom asimetris khas tryhackme.com/dashboard */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* KOLOM KIRI (UTAMA) */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Kartu Continue Learning (Navy Banner + Roadmap Path) */}
          {continueRoom && (
            <section className="thm-card overflow-hidden">
              <div className="bg-navy p-5 text-white sm:p-6">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    <RoomBadge
                      categorySlug={continueRoom.category.slug}
                      size={52}
                    />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#88cc14]">
                        {inProgress.length > 0
                          ? 'Lanjutkan Belajar'
                          : 'Rekomendasi Berikutnya'}
                      </p>
                      <h2 className="mt-0.5 text-lg font-bold text-white sm:text-xl">
                        {continueRoom.title}
                      </h2>
                      <p className="mt-1 max-w-lg text-xs leading-relaxed text-slate-300">
                        {continueRoom.summary || continueRoom.description}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/challenges/${continueRoom.slug}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#88cc14] px-5 py-2.5 text-sm font-bold text-navy-dark transition hover:bg-[#97dc1e]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    {continueProg && continueProg.pct > 0
                      ? 'Lanjutkan'
                      : 'Mulai Room'}
                  </Link>
                </div>

                {/* Progress bar room aktif */}
                {continueProg && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>
                        {continueProg.done} dari {continueProg.total} pertanyaan
                        selesai
                      </span>
                      <span className="font-mono font-bold text-[#88cc14]">
                        {continueProg.pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-navy-dark">
                      <span
                        className="block h-full rounded-full bg-[#88cc14] transition-all"
                        style={{ width: `${continueProg.pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Strip jalur aktif di bawah banner */}
              {activePath && (
                <div className="bg-white px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="text-muted">Jalur aktif: </span>
                      <Link
                        href={`/learn#${activePath.slug}`}
                        className="font-bold text-ink hover:underline"
                      >
                        {activePath.title}
                      </Link>
                      <span className="ml-2 font-mono text-[11px] font-semibold text-[#4f8a00]">
                        {activePathDone}/{activePathTotal} room ({activePathPct}
                        %)
                      </span>
                    </div>
                    <Link
                      href={`/learn#${activePath.slug}`}
                      className="text-xs font-semibold text-navy hover:underline"
                    >
                      Lihat jalur →
                    </Link>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {activePath.rooms.slice(0, 6).map((pr) => {
                      const p = progressMap[pr.challengeId];
                      const done = Boolean(p?.completed);
                      const isCurrent = pr.challengeId === continueRoom.id;
                      return (
                        <Link
                          key={pr.id}
                          href={`/challenges/${pr.challenge.slug}`}
                          className={`flex items-center gap-2.5 rounded-md border px-3 py-2 text-xs transition ${
                            isCurrent
                              ? 'border-navy/40 bg-subtle font-semibold text-ink'
                              : 'border-border bg-white text-body hover:border-border-strong'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5ca100]" />
                          ) : (
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                isCurrent ? 'bg-navy' : 'bg-slate-300'
                              }`}
                            />
                          )}
                          <span className="truncate">{pr.challenge.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 2. Daftar Learning Paths */}
          <section className="thm-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="text-sm font-bold text-ink">Learning Paths</h2>
              <Link
                href="/learn"
                className="text-xs font-semibold text-navy hover:underline"
              >
                Semua path
              </Link>
            </div>
            <div className="divide-y divide-border">
              {paths.map((path) => {
                const total = path.rooms.length;
                const done = path.rooms.filter(
                  (r) => progressMap[r.challengeId]?.completed
                ).length;
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                return (
                  <Link
                    key={path.id}
                    href={`/learn#${path.slug}`}
                    className="flex flex-col gap-3 px-5 py-4 transition hover:bg-subtle sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: path.color }}
                      >
                        <CategoryIcon icon={path.icon} className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-ink">
                          {path.title}
                        </h3>
                        <p className="line-clamp-1 text-xs text-muted">
                          {path.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 sm:w-44">
                      <div className="flex-1">
                        <div className="flex justify-between text-[11px] text-muted">
                          <span>
                            {done}/{total} room
                          </span>
                          <span className="font-mono font-semibold text-ink">
                            {pct}%
                          </span>
                        </div>
                        <div className="progress-track mt-1 h-1.5">
                          <span style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-faint" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* 3. Room untuk Dikerjakan */}
          <section>
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">
                Room yang Bisa Kamu Coba
              </h2>
              <Link
                href="/challenges"
                className="text-xs font-semibold text-navy hover:underline"
              >
                Lihat semua ({rooms.length})
              </Link>
            </div>

            {recommended.length === 0 ? (
              <div className="thm-card p-6 text-center text-sm text-muted">
                Semua room aktif sudah kamu selesaikan.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {recommended.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={{
                      slug: room.slug,
                      title: room.title,
                      summary: room.summary || room.description,
                      difficulty: room.difficulty,
                      minutes: room.minutes,
                      category: {
                        name: room.category.name,
                        slug: room.category.slug,
                        icon: room.category.icon,
                      },
                      solveCount: room._count.solves,
                      progress: progressMap[room.id] ?? null,
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* KOLOM KANAN (SIDEBAR KONTEKSTUAL ALA TRYHACKME) */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Widget Profil + Daily Streak 7 Hari */}
          <section className="thm-card p-5">
            <div className="flex items-center gap-3">
              <Avatar name={user.name} size={46} />
              <div className="min-w-0 flex-1">
                <Link
                  href="/profile"
                  className="block truncate text-sm font-bold text-ink hover:underline"
                >
                  {user.name}
                </Link>
                <p className="font-mono text-xs text-muted">
                  <span className="font-bold text-[#4f8a00]">
                    [0x{stats.rank.level.toString(16).toUpperCase()}]
                  </span>{' '}
                  {stats.rank.name}
                </p>
              </div>
              <Link
                href="/leaderboard"
                className="rounded-md bg-subtle px-2.5 py-1 text-right font-mono text-xs font-bold text-navy hover:bg-slate-200/70"
              >
                {myRankPos > 0 ? `#${myRankPos}` : '—'}
              </Link>
            </div>

            {/* Progress Rank */}
            <div className="mt-4">
              <div className="flex justify-between text-[11px] text-muted">
                <span>Progres Rank</span>
                <span className="font-mono font-semibold text-ink">
                  {stats.rank.next
                    ? `${stats.xp}/${stats.rank.nextXP} XP`
                    : `${stats.xp} XP`}
                </span>
              </div>
              <div className="progress-track mt-1.5 h-2">
                <span style={{ width: `${stats.rank.progress}%` }} />
              </div>
              {stats.rank.next && (
                <p className="mt-1 text-[11px] text-muted">
                  Menuju rank <strong>{stats.rank.next}</strong>
                </p>
              )}
            </div>

            {/* Daily Streak 7-Hari ala TryHackMe */}
            <div className="mt-5 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame
                    className={`h-5 w-5 ${
                      stats.streak > 0 ? 'text-amber-500' : 'text-slate-300'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {stats.streak} Hari Streak
                    </p>
                    <p className="text-[11px] text-muted">
                      Jawab 1 soal tiap hari agar streak lanjut
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-7 gap-1.5 text-center">
                {last7Days.map((day, idx) => {
                  const dateObj = new Date(`${day.date}T00:00:00`);
                  const dayLetter = DAY_LABELS[dateObj.getDay()];
                  const active = day.count > 0;
                  const isToday = idx === last7Days.length - 1;
                  return (
                    <div key={day.date} className="flex flex-col items-center">
                      <span
                        title={`${day.date}: ${day.count} aktivitas`}
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                          active
                            ? 'bg-[#5ca100] text-white'
                            : isToday
                              ? 'border-2 border-dashed border-amber-400 bg-amber-50 text-amber-600'
                              : 'bg-slate-100 text-faint'
                        }`}
                      >
                        {active ? <Check className="h-3.5 w-3.5" /> : dayLetter}
                      </span>
                      <span className="mt-1 text-[10px] text-muted">
                        {isToday ? 'Hr ini' : dayLetter}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3 Angka Ringkas */}
            <div className="mt-5 grid grid-cols-3 divide-x divide-border border-t border-border pt-4 text-center">
              <div>
                <p className="font-mono text-base font-bold text-ink">
                  {stats.roomsCompleted}
                </p>
                <p className="text-[11px] text-muted">Rooms</p>
              </div>
              <div>
                <p className="font-mono text-base font-bold text-[#4f8a00]">
                  {stats.xp}
                </p>
                <p className="text-[11px] text-muted">Total XP</p>
              </div>
              <div>
                <p className="font-mono text-base font-bold text-ink">
                  {unlockedBadges.length}
                </p>
                <p className="text-[11px] text-muted">Badges</p>
              </div>
            </div>
          </section>

          {/* Mini Leaderboard */}
          <section className="thm-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <Trophy className="h-4 w-4 text-amber-500" /> Papan Skor
              </h2>
              <Link
                href="/leaderboard"
                className="text-xs font-semibold text-navy hover:underline"
              >
                Lihat semua
              </Link>
            </div>
            {leaderboard.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-muted">
                Belum ada peserta yang memperoleh XP. Selesaikan soal pertama
                untuk masuk papan skor.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {leaderboard.slice(0, 5).map((row, idx) => {
                  const isMe = row.id === user.id;
                  return (
                    <div
                      key={row.id}
                      className={`flex items-center justify-between gap-2.5 px-4 py-2.5 text-xs ${
                        isMe ? 'bg-[#f4faeb]' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="w-5 font-mono font-bold text-muted">
                          #{idx + 1}
                        </span>
                        <Avatar name={row.name} size={26} />
                        <span className="truncate font-semibold text-ink">
                          {row.name}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono font-bold text-[#4f8a00]">
                        {row.xp} XP
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Badges Terbaru */}
          <section className="thm-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <Award className="h-4 w-4 text-[#5ca100]" /> Badges Kamu
              </h2>
              <Link
                href="/profile"
                className="text-xs font-semibold text-navy hover:underline"
              >
                Semua
              </Link>
            </div>
            {unlockedBadges.length === 0 ? (
              <p className="mt-3 text-xs text-muted">
                Selesaikan pertanyaan pertama di room{' '}
                <Link
                  href="/challenges/tutorial"
                  className="font-semibold text-navy underline"
                >
                  Tutorial
                </Link>{' '}
                untuk membuka badge pertamamu.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {unlockedBadges.map((ub) => (
                  <span
                    key={ub.id}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-subtle px-2.5 py-1 text-xs font-semibold text-ink"
                  >
                    <CategoryIcon
                      icon={ub.achievement.icon}
                      className="h-3.5 w-3.5 text-[#5ca100]"
                    />
                    {ub.achievement.name}
                  </span>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
