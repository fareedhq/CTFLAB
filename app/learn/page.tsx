import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function LearnPage() {
  const categories = await prisma.category.findMany({
    orderBy: { order: 'asc' },
    include: {
      modules: {
        where: { isPublished: true },
        orderBy: { order: 'asc' },
      },
      _count: {
        select: { challenges: { where: { isActive: true } } },
      },
    },
  });

  return (
    <div>
      <div className="w-full bg-[#161616] text-[#f2f1eb]">
        <div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#888880]">
            [CURRICULUM · 05 DISCIPLINES]
          </p>
          <h1 className="mt-3 text-3xl font-normal uppercase tracking-[-0.03em] sm:text-5xl">
            LEARNING MODULES
          </h1>
          <p className="mt-3 max-w-xl text-xs text-[#a8a8a0]">
            Pelajari konsep dasar tiap kategori sebelum menyelesaikan room
            Capture The Flag.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] space-y-12 px-6 py-12 sm:px-10">
        {categories.map((cat, idx) => (
          <section
            key={cat.id}
            className="grid grid-cols-1 gap-8 border-b border-[#d8d7ce] pb-12 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] text-[#76766e]">
                0{idx + 1}
              </p>
              <h2 className="mt-1 text-xl font-medium text-[#141414]">
                {cat.name}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#666660]">
                {cat.description}
              </p>
              <Link
                href={`/challenges?category=${cat.slug}`}
                className="mt-4 inline-block border-b border-[#141414] pb-0.5 font-mono text-xs text-[#141414]"
              >
                {cat._count.challenges} related rooms →
              </Link>
            </div>

            <div className="divide-y divide-[#d8d7ce] border-y border-[#d8d7ce] lg:col-span-8">
              {cat.modules.map((mod) => (
                <details key={mod.id} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4">
                    <div>
                      <h3 className="text-[15px] font-medium text-[#141414] group-hover:underline">
                        {mod.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#666660]">
                        {mod.summary}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[#76766e]">
                      Read +
                    </span>
                  </summary>
                  <div className="mt-4 whitespace-pre-wrap border border-[#d8d7ce] bg-[#faf9f5] p-5 text-xs leading-relaxed text-[#222220]">
                    {mod.content}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
