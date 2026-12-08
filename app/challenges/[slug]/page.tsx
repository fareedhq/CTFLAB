import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { FlagSubmitBox } from '@/components/FlagSubmitBox';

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
    },
  });

  if (!challenge || (!challenge.isActive && user?.role !== 'ADMIN')) {
    notFound();
  }

  const existingSolve = user
    ? await prisma.solvedChallenge.findUnique({
        where: {
          userId_challengeId: {
            userId: user.id,
            challengeId: challenge.id,
          },
        },
      })
    : null;

  const solved = Boolean(existingSolve);

  let hints: string[] = [];
  try {
    const parsed = JSON.parse(challenge.hints);
    if (Array.isArray(parsed)) hints = parsed.map(String);
  } catch {
    hints = [];
  }

  return (
    <div>
      {/* Full-bleed Dark Charcoal Room Banner */}
      <div className="w-full bg-[#161616] text-[#f2f1eb]">
        <div className="mx-auto max-w-[1280px] px-6 py-10 sm:px-10">
          <Link
            href="/challenges"
            className="font-mono text-xs text-[#888880] hover:text-[#f2f1eb]"
          >
            ← Back to CTF Rooms
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#888880]">
                [{challenge.category.name} · {challenge._count.solves} SOLVES]
              </p>
              <h1 className="mt-3 text-2xl font-medium tracking-tight sm:text-4xl">
                {challenge.title}
              </h1>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="bg-[#d4ff2b] px-3 py-1 font-bold text-[#141414]">
                +{challenge.points} XP
              </span>
              {solved && (
                <span className="border border-[#d4ff2b] px-3 py-1 text-[#d4ff2b]">
                  SOLVED
                </span>
              )}
            </div>
          </div>

          {(challenge.attachmentUrl || challenge.labUrl) && (
            <div className="mt-6 flex flex-wrap gap-3 border-t border-[#2b2b28] pt-6">
              {challenge.labUrl && (
                <a
                  href={challenge.labUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#f2f1eb] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#141414] transition hover:bg-[#d4ff2b]"
                >
                  Open Target Lab ↗
                </a>
              )}
              {challenge.attachmentUrl && (
                <a
                  href={challenge.attachmentUrl}
                  download
                  className="border border-[#454540] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#f2f1eb] transition hover:border-[#f2f1eb]"
                >
                  Download Task File ↓
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Split Content */}
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 py-12 sm:px-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
              [01 / BRIEFING]
            </p>
            <div className="mt-3 whitespace-pre-wrap border border-[#d8d7ce] bg-[#faf9f5] p-6 text-sm leading-relaxed text-[#222220]">
              {challenge.description}
            </div>
          </section>

          {hints.length > 0 && (
            <section>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#76766e]">
                [02 / HINTS]
              </p>
              <div className="mt-3 divide-y divide-[#d8d7ce] border-y border-[#d8d7ce]">
                {hints.map((hint, idx) => (
                  <details key={idx} className="py-3.5">
                    <summary className="cursor-pointer select-none font-mono text-xs font-semibold text-[#141414]">
                      Reveal Hint 0{idx + 1}
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-[#55554e]">
                      {hint}
                    </p>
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

        <aside className="lg:col-span-4">
          <div className="border-t border-[#141414] bg-[#e5e4dc] p-6">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#666660]">
              [ROOM SPEC]
            </p>
            <dl className="mt-4 divide-y divide-[#d0cfc5] text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#666660]">Category</dt>
                <dd className="font-medium text-[#141414]">
                  {challenge.category.name}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#666660]">Difficulty</dt>
                <dd>
                  <DifficultyBadge difficulty={challenge.difficulty} />
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#666660]">Points</dt>
                <dd className="font-mono font-semibold text-[#141414]">
                  {challenge.points} XP
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#666660]">Status</dt>
                <dd className="font-mono font-semibold text-[#141414]">
                  {solved ? 'COMPLETED' : 'OPEN'}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
