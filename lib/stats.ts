import { prisma } from './prisma';

// Rank bertingkat ala TryHackMe, ditentukan oleh total XP.
export const RANKS = [
  { name: 'Neophyte', minXP: 0 },
  { name: 'Apprentice', minXP: 50 },
  { name: 'Pathfinder', minXP: 150 },
  { name: 'Seeker', minXP: 300 },
  { name: 'Visionary', minXP: 500 },
  { name: 'Voyager', minXP: 750 },
  { name: 'Adept', minXP: 1000 },
  { name: 'Hacker', minXP: 1400 },
  { name: 'Mage', minXP: 1900 },
  { name: 'Wizard', minXP: 2500 },
  { name: 'Master', minXP: 3200 },
  { name: 'Guru', minXP: 4000 },
  { name: 'Legend', minXP: 5000 },
] as const;

export function getRank(xp: number) {
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXP) index = i;
  }
  const current = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const progress = next
    ? Math.round(((xp - current.minXP) / (next.minXP - current.minXP)) * 100)
    : 100;
  return {
    level: index + 1,
    name: current.name,
    next: next?.name ?? null,
    nextXP: next?.minXP ?? null,
    progress,
  };
}

function dayKey(date: Date): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Hitung streak: jumlah hari berturut-turut (sampai hari ini/kemarin) dengan aktivitas benar. */
export function computeStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;
  const days = new Set(dates.map(dayKey));
  const cursor = new Date();
  // Jika belum ada aktivitas hari ini, streak tetap dihitung mulai kemarin.
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Aktivitas per hari untuk heatmap (n hari terakhir). */
export function activityByDay(dates: Date[], days = 84) {
  const counts = new Map<string, number>();
  for (const d of dates) counts.set(dayKey(d), (counts.get(dayKey(d)) ?? 0) + 1);
  const result: { date: string; count: number }[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() - (days - 1));
  for (let i = 0; i < days; i++) {
    result.push({
      date: cursor.toISOString().slice(0, 10),
      count: counts.get(dayKey(cursor)) ?? 0,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

export interface UserStats {
  xp: number;
  roomsCompleted: number;
  questionsAnswered: number;
  streak: number;
  rank: ReturnType<typeof getRank>;
  activityDates: Date[];
}

/** Statistik lengkap satu pengguna. XP = poin pertanyaan + poin room flag tunggal. */
export async function getUserStats(userId: string): Promise<UserStats> {
  const [questionSolves, roomSolves] = await Promise.all([
    prisma.questionSolve.findMany({
      where: { userId },
      select: { earnedPoints: true, solvedAt: true },
    }),
    prisma.solvedChallenge.findMany({
      where: { userId },
      select: { earnedPoints: true, solvedAt: true },
    }),
  ]);

  const xp =
    questionSolves.reduce((s, q) => s + q.earnedPoints, 0) +
    roomSolves.reduce((s, r) => s + r.earnedPoints, 0);
  const activityDates = [
    ...questionSolves.map((q) => q.solvedAt),
    ...roomSolves.map((r) => r.solvedAt),
  ];

  return {
    xp,
    roomsCompleted: roomSolves.length,
    questionsAnswered: questionSolves.length,
    streak: computeStreak(activityDates),
    rank: getRank(xp),
    activityDates,
  };
}

/** Peringkat semua peserta (role USER) untuk leaderboard. */
export async function getLeaderboard() {
  const users = await prisma.user.findMany({
    where: { role: 'USER' },
    select: {
      id: true,
      name: true,
      createdAt: true,
      solves: { select: { earnedPoints: true, solvedAt: true } },
      questionSolves: { select: { earnedPoints: true, solvedAt: true } },
      _count: { select: { achievements: true } },
    },
  });

  return users
    .map((u) => {
      const xp =
        u.solves.reduce((s, r) => s + r.earnedPoints, 0) +
        u.questionSolves.reduce((s, q) => s + q.earnedPoints, 0);
      const dates = [
        ...u.solves.map((s) => s.solvedAt),
        ...u.questionSolves.map((q) => q.solvedAt),
      ];
      const last = dates.length
        ? Math.max(...dates.map((d) => new Date(d).getTime()))
        : 0;
      return {
        id: u.id,
        name: u.name,
        xp,
        rank: getRank(xp),
        rooms: u.solves.length,
        badges: u._count.achievements,
        streak: computeStreak(dates),
        last,
      };
    })
    .filter((u) => u.xp > 0)
    .sort((a, b) => b.xp - a.xp || b.rooms - a.rooms || a.last - b.last);
}

/** Progress tiap room untuk seorang pengguna: { [challengeId]: { done, total } } */
export async function getRoomProgress(userId: string | null) {
  const rooms = await prisma.challenge.findMany({
    where: { isActive: true },
    select: {
      id: true,
      tasks: { select: { questions: { select: { id: true } } } },
    },
  });

  const solvedQuestions = userId
    ? new Set(
        (
          await prisma.questionSolve.findMany({
            where: { userId },
            select: { questionId: true },
          })
        ).map((q) => q.questionId)
      )
    : new Set<string>();
  const solvedRooms = userId
    ? new Set(
        (
          await prisma.solvedChallenge.findMany({
            where: { userId },
            select: { challengeId: true },
          })
        ).map((s) => s.challengeId)
      )
    : new Set<string>();

  const progress: Record<string, { done: number; total: number; pct: number; completed: boolean }> = {};
  for (const room of rooms) {
    const ids = room.tasks.flatMap((t) => t.questions.map((q) => q.id));
    const completed = solvedRooms.has(room.id);
    const total = ids.length || 1;
    const done = ids.length
      ? ids.filter((id) => solvedQuestions.has(id)).length
      : completed
        ? 1
        : 0;
    progress[room.id] = {
      done,
      total,
      pct: completed ? 100 : Math.round((done / total) * 100),
      completed,
    };
  }
  return progress;
}
