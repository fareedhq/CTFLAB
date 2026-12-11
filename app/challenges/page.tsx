import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getRoomProgress } from '@/lib/stats';
import { ChallengeFilterList } from '@/components/ChallengeFilterList';

export const dynamic = 'force-dynamic';

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, user, categories, challenges] = await Promise.all([
    searchParams,
    getCurrentUser(),
    prisma.category.findMany({
      orderBy: { order: 'asc' },
      select: { slug: true, name: true },
    }),
    prisma.challenge.findMany({
      where: { isActive: true },
      orderBy: [{ difficulty: 'asc' }, { createdAt: 'asc' }],
      include: {
        category: true,
        _count: { select: { solves: true } },
      },
    }),
  ]);

  const progressMap = user ? await getRoomProgress(user.id) : {};

  const rooms = challenges.map((ch) => ({
    slug: ch.slug,
    title: ch.title,
    summary: ch.summary || ch.description,
    difficulty: ch.difficulty,
    minutes: ch.minutes,
    category: {
      name: ch.category.name,
      slug: ch.category.slug,
      icon: ch.category.icon,
    },
    solveCount: ch._count.solves,
    progress: user ? (progressMap[ch.id] ?? null) : null,
  }));

  return (
    <div className="pb-16">
      <section className="bg-navy text-white">
        <div className="thm-container py-8">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Practice Rooms
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Pilih room latihan sesuai topik. Setiap room dilengkapi panduan
            singkat, pertanyaan, dan petunjuk.
          </p>
        </div>
      </section>

      <div className="thm-container mt-6">
        <ChallengeFilterList
          rooms={rooms}
          categories={categories}
          initialCategory={category || 'all'}
        />
      </div>
    </div>
  );
}
