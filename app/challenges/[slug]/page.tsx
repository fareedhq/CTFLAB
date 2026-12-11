import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Download, ExternalLink, Lightbulb } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { FlagSubmitBox } from '@/components/FlagSubmitBox';
import { RoomClient } from '@/components/RoomClient';
import { RoomBadge } from '@/components/RoomBadge';

export const dynamic = 'force-dynamic';

export default async function ChallengeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const challenge = await prisma.challenge.findUnique({
    where: { slug },
    include: {
      category: true,
      _count: { select: { solves: true } },
      tasks: {
        orderBy: { order: 'asc' },
        include: {
          questions: { orderBy: { order: 'asc' } },
        },
      },
    },
  });

  if (!challenge || (!challenge.isActive && user?.role !== 'ADMIN')) {
    notFound();
  }

  const [existingSolve, userQuestionSolves] = await Promise.all([
    user
      ? prisma.solvedChallenge.findUnique({
          where: {
            userId_challengeId: {
              userId: user.id,
              challengeId: challenge.id,
            },
          },
        })
      : null,
    user && challenge.tasks.length > 0
      ? prisma.questionSolve.findMany({
          where: {
            userId: user.id,
            question: { task: { challengeId: challenge.id } },
          },
          select: { questionId: true },
        })
      : [],
  ]);

  const solved = Boolean(existingSolve);

  if (challenge.tasks.length > 0) {
    const solvedQSet = new Set(userQuestionSolves.map((q) => q.questionId));
    return (
      <RoomClient
        isLoggedIn={Boolean(user)}
        initiallyCompleted={solved}
        room={{
          slug: challenge.slug,
          title: challenge.title,
          summary: challenge.summary,
          description: challenge.description,
          difficulty: challenge.difficulty,
          minutes: challenge.minutes,
          points: challenge.points,
          labUrl: challenge.labUrl,
          attachmentUrl: challenge.attachmentUrl,
          machine: challenge.machine,
          writeup: challenge.writeup,
          solveCount: challenge._count.solves,
          category: {
            name: challenge.category.name,
            slug: challenge.category.slug,
            icon: challenge.category.icon,
          },
          tasks: challenge.tasks.map((t) => ({
            id: t.id,
            order: t.order,
            title: t.title,
            content: t.content,
            questions: t.questions.map((q) => ({
              id: q.id,
              order: q.order,
              prompt: q.prompt,
              hasAnswer: Boolean(q.answerHash),
              answerFormat: q.answerFormat,
              hint: q.hint,
              points: q.points,
              solved: solvedQSet.has(q.id),
            })),
          })),
        }}
      />
    );
  }

  // Fallback untuk challenge flag tunggal (dibuat dari panel admin)
  let hints: string[] = [];
  try {
    const parsed = JSON.parse(challenge.hints);
    if (Array.isArray(parsed)) hints = parsed.map(String);
  } catch {
    hints = [];
  }

  return (
    <div className="pb-16">
      <div className="bg-navy text-white">
        <div className="thm-container py-7">
          <Link href="/challenges" className="text-xs text-slate-400 hover:text-white">
            ← Kembali ke daftar room
          </Link>
          <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <RoomBadge categorySlug={challenge.category.slug} size={56} />
              <div>
                <h1 className="text-2xl font-bold text-white sm:text-3xl">
                  {challenge.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                  <DifficultyBadge difficulty={challenge.difficulty} onDark />
                  <span>{challenge.category.name}</span>
                  <span className="font-mono font-semibold text-[#88cc14]">
                    +{challenge.points} XP
                  </span>
                  {solved && (
                    <span className="rounded bg-[#5ca100]/25 px-2 py-0.5 font-semibold text-[#a3e635]">
                      Selesai
                    </span>
                  )}
                </div>
              </div>
            </div>

            {(challenge.labUrl || challenge.attachmentUrl) && (
              <div className="flex flex-wrap gap-2">
                {challenge.labUrl && (
                  <a
                    href={challenge.labUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#88cc14] px-4 py-2 text-sm font-bold text-navy-dark hover:bg-[#97dc1e]"
                  >
                    <ExternalLink className="h-4 w-4" /> Buka Target Lab
                  </a>
                )}
                {challenge.attachmentUrl && (
                  <a
                    href={challenge.attachmentUrl}
                    download
                    className="inline-flex items-center gap-2 rounded-md border border-slate-500 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-light"
                  >
                    <Download className="h-4 w-4" /> Download File
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="thm-container mt-6 max-w-[920px] space-y-4">
        <section className="thm-card border-l-4 border-l-navy p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-thm-red">
            Briefing
          </p>
          <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-body">
            {challenge.description}
          </div>
        </section>

        {hints.length > 0 && (
          <section className="thm-card p-5">
            <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-700">
              <Lightbulb className="h-4 w-4 text-amber-500" /> Petunjuk (Hints)
            </h2>
            <div className="mt-3 space-y-2">
              {hints.map((hint, idx) => (
                <details
                  key={idx}
                  className="rounded-md border border-border bg-subtle px-4 py-2.5"
                >
                  <summary className="cursor-pointer text-sm font-semibold text-ink">
                    Lihat Hint #{idx + 1}
                  </summary>
                  <p className="mt-2 text-sm text-body">{hint}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <FlagSubmitBox
          slug={challenge.slug}
          isLoggedIn={Boolean(user)}
          initiallySolved={solved}
          initialWriteup={challenge.writeup}
        />
      </div>
    </div>
  );
}
