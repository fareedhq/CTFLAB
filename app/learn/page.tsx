import Link from 'next/link';
import { BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getRoomProgress } from '@/lib/stats';
import { CategoryIcon } from '@/components/CategoryIcon';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { Markdown } from '@/components/Markdown';

export const dynamic = 'force-dynamic';

export default async function LearnPage() {
  const [user, paths, categories] = await Promise.all([
    getCurrentUser(),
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
    prisma.category.findMany({
      orderBy: { order: 'asc' },
      include: {
        modules: {
          where: { isPublished: true },
          orderBy: { order: 'asc' },
        },
      },
    }),
  ]);

  const progressMap = user ? await getRoomProgress(user.id) : {};
  const categoriesWithModules = categories.filter((c) => c.modules.length > 0);

  return (
    <div className="pb-16">
      <section className="bg-navy text-white">
        <div className="thm-container py-8">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Learning Paths
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Jalur belajar terstruktur yang merangkai room dari pengenalan dasar
            hingga latihan keamanan web, Linux, kriptografi, dan forensik.
          </p>
        </div>
      </section>

      <div className="thm-container mt-7 space-y-8">
        {paths.map((path) => {
          const total = path.rooms.length;
          const done = path.rooms.filter(
            (r) => progressMap[r.challengeId]?.completed
          ).length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const nextRoom =
            path.rooms.find((r) => !progressMap[r.challengeId]?.completed) ??
            path.rooms[0];

          return (
            <section
              key={path.id}
              id={path.slug}
              className="thm-card overflow-hidden"
            >
              {/* Header Path */}
              <div className="border-b border-border bg-subtle p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-4">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: path.color }}
                    >
                      <CategoryIcon icon={path.icon} className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-bold text-ink">
                          {path.title}
                        </h2>
                        <DifficultyBadge difficulty={path.difficulty} />
                        <span className="text-xs text-muted">
                          {total} Room
                        </span>
                      </div>
                      <p className="mt-1 max-w-2xl text-sm text-body">
                        {path.description}
                      </p>
                    </div>
                  </div>

                  {nextRoom && (
                    <Link
                      href={`/challenges/${nextRoom.challenge.slug}`}
                      className="btn-primary shrink-0"
                    >
                      {done > 0 && done < total
                        ? 'Lanjutkan Path'
                        : done === total && total > 0
                          ? 'Ulangi Path'
                          : 'Mulai Path'}
                    </Link>
                  )}
                </div>

                {user && (
                  <div className="mt-4 flex items-center gap-3">
                    <div className="progress-track h-2 flex-1">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#4f8a00]">
                      {done}/{total} ({pct}%)
                    </span>
                  </div>
                )}
              </div>

              {/* Urutan Room di dalam Path */}
              <div className="divide-y divide-border">
                {path.rooms.map((pr, idx) => {
                  const ch = pr.challenge;
                  const prog = progressMap[ch.id];
                  const completed = Boolean(prog?.completed);

                  return (
                    <Link
                      key={pr.id}
                      href={`/challenges/${ch.slug}`}
                      className="group flex flex-col justify-between gap-2.5 px-5 py-3.5 transition hover:bg-subtle sm:flex-row sm:items-center sm:px-6"
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            completed
                              ? 'bg-[#5ca100] text-white'
                              : 'border border-border-strong bg-white text-muted'
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            idx + 1
                          )}
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-ink transition group-hover:text-[#4f8a00]">
                            {ch.title}
                          </h3>
                          <p className="text-xs text-muted">
                            {ch.summary || ch.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 pl-10 sm:pl-0">
                        <span className="inline-flex items-center gap-1 text-xs text-muted">
                          <Clock className="h-3.5 w-3.5 text-faint" />{' '}
                          {ch.minutes} min
                        </span>
                        <DifficultyBadge difficulty={ch.difficulty} />
                        {user && prog && prog.pct > 0 && !completed && (
                          <span className="font-mono text-xs font-semibold text-[#4f8a00]">
                            {prog.pct}%
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Referensi Materi Singkat */}
        {categoriesWithModules.length > 0 && (
          <section className="pt-4">
            <div className="mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-navy" />
              <h2 className="text-lg font-bold text-ink">
                Materi Ringkas &amp; Catatan
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {categoriesWithModules.map((cat) => (
                <div key={cat.id} className="thm-card p-5">
                  <div className="flex items-center gap-2.5 border-b border-border pb-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-navy text-white">
                      <CategoryIcon icon={cat.icon} className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{cat.name}</h3>
                      <p className="text-xs text-muted">
                        {cat.modules.length} modul bacaan
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2">
                    {cat.modules.map((mod) => (
                      <details
                        key={mod.id}
                        className="rounded-md border border-border bg-subtle px-3.5 py-2.5"
                      >
                        <summary className="flex cursor-pointer items-center justify-between gap-2 text-sm font-semibold text-ink">
                          <span>{mod.title}</span>
                          <span className="text-xs text-[#4f8a00]">Baca</span>
                        </summary>
                        <div className="mt-3 border-t border-border pt-3">
                          <Markdown content={mod.content} />
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
