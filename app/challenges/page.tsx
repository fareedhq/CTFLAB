import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ChallengeFilterList } from '@/components/ChallengeFilterList';

export const dynamic = 'force-dynamic';

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();

  const [categories, rawChallenges, userSolves] = await Promise.all([
    prisma.category.findMany({
      orderBy: { order: 'asc' },
      select: { id: true, name: true, slug: true, icon: true },
    }),
    prisma.challenge.findMany({
      where: { isActive: true },
      orderBy: [{ category: { order: 'asc' } }, { points: 'asc' }],
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        difficulty: true,
        points: true,
        category: { select: { id: true, name: true, slug: true, icon: true } },
        _count: { select: { solves: true } },
      },
    }),
    user
      ? prisma.solvedChallenge.findMany({
          where: { userId: user.id },
          select: { challengeId: true },
        })
      : Promise.resolve([]),
  ]);

  const solvedSet = new Set(userSolves.map((s) => s.challengeId));

  const challenges = rawChallenges.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    difficulty: c.difficulty,
    points: c.points,
    solved: solvedSet.has(c.id),
    solveCount: c._count.solves,
    category: c.category,
  }));

  return (
    <div>
      <div className="w-full bg-[#161616] text-[#f2f1eb]">
        <div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#888880]">
            [PRACTICE · {challenges.length} ACTIVE ROOMS]
          </p>
          <h1 className="mt-3 text-3xl font-normal uppercase tracking-[-0.03em] sm:text-5xl">
            CTF ROOMS
          </h1>
          <p className="mt-3 max-w-xl text-xs text-[#a8a8a0]">
            Pilih tantangan dari 5 bidang dasar keamanan siber dan kirim flag
            berformat{' '}
            <code className="bg-[#242422] px-1.5 py-0.5 text-[#d4ff2b]">
              CYBERLAB&#123;...&#125;
            </code>
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10">
        <ChallengeFilterList
          challenges={challenges}
          categories={categories}
          initialCategory={params.category || 'all'}
        />
      </div>
    </div>
  );
}
