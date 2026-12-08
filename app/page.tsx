import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { RoomShowcase } from '@/components/RoomShowcase';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [user, categories, topUsers, totalChallenges, totalModules, totalUsers] =
    await Promise.all([
      getCurrentUser(),
      prisma.category.findMany({
        orderBy: { order: 'asc' },
        include: {
          challenges: {
            where: { isActive: true },
            orderBy: { points: 'asc' },
            select: {
              id: true,
              slug: true,
              title: true,
              difficulty: true,
              points: true,
              _count: { select: { solves: true } },
            },
          },
        },
      }),
      prisma.user.findMany({
        where: { role: 'USER' },
        select: {
          id: true,
          name: true,
          solves: { select: { earnedPoints: true } },
        },
      }),
      prisma.challenge.count({ where: { isActive: true } }),
      prisma.learningModule.count({ where: { isPublished: true } }),
      prisma.user.count(),
    ]);

  const showcaseCategories = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    order: cat.order,
    challenges: cat.challenges.map((ch) => ({
      id: ch.id,
      slug: ch.slug,
      title: ch.title,
      difficulty: ch.difficulty,
      points: ch.points,
      solveCount: ch._count.solves,
    })),
  }));

  const leaderboardPreview = topUsers
    .map((u) => ({
      id: u.id,
      name: u.name,
      xp: u.solves.reduce((sum, s) => sum + s.earnedPoints, 0),
      solved: u.solves.length,
    }))
    .sort((a, b) => b.xp - a.xp || b.solved - a.solved)
    .slice(0, 3);

  return (
    <div>
      {/* 1. Full-Bleed Edge-to-Edge Dark Charcoal Hero */}
      <section className="w-full bg-[#161616] text-[#f2f1eb]">
        <div className="mx-auto max-w-[1280px] px-6 py-16 sm:px-10 sm:py-24">
          <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-start">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9a9a90]">
                [PLATFORM PEMBELAJARAN KEAMANAN SIBER &amp; CTF]
              </p>
              <h1 className="mt-5 text-4xl font-medium leading-[1.04] tracking-[-0.035em] text-[#f2f1eb] sm:text-6xl lg:text-[64px]">
                Belajar keamanan siber lewat tantangan Capture The Flag.
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#b2b2a8] sm:text-base">
                Pahami dasar Web Security, Cryptography, Forensics, Linux, dan
                General Skills secara terarah. Baca materi singkatnya,
                selesaikan challenge, kirim flag, dan pantau perkembanganmu di
                papan peringkat.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href={user ? '/dashboard' : '/register'}
                  className="bg-[#d4ff2b] px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#141414] transition hover:bg-[#e1ff66]"
                >
                  {user ? 'Buka Dashboard' : 'Mulai Belajar Gratis'}
                </Link>
                <Link
                  href="/challenges"
                  className="border border-[#3d3d38] px-7 py-3.5 font-mono text-xs uppercase tracking-wider text-[#f2f1eb] transition hover:border-[#f2f1eb]"
                >
                  Lihat {totalChallenges} Room CTF
                </Link>
              </div>
            </div>

            <Link
              href="/challenges"
              className="avande-chamfer hidden h-36 w-36 shrink-0 flex-col justify-between bg-[#d4ff2b] p-4 text-[#141414] transition hover:bg-[#e1ff66] lg:flex"
            >
              <div className="flex items-start justify-between">
                <span className="h-1.5 w-1.5 bg-[#141414]" />
                <span className="text-right font-mono text-[10px] font-bold uppercase leading-tight">
                  {totalChallenges} ROOMS
                  <br />
                  TERSEDIA
                </span>
              </div>
              <span className="text-right font-mono text-xs font-bold tracking-widest">
                &gt;&gt;&gt;
              </span>
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 border-t border-[#2b2b28] pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                no: '01',
                title: `${totalModules} Modul Materi`,
                desc: 'Ringkasan konsep inti sebelum masuk ke latihan soal.',
              },
              {
                no: '02',
                title: `${totalChallenges} Room CTF`,
                desc: 'Tantangan Web, Crypto, Forensics, Linux, dan General Skills.',
              },
              {
                no: '03',
                title: 'Validasi Flag Server',
                desc: 'Flag dicek langsung di server lengkap dengan write-up pembahasan.',
              },
              {
                no: '04',
                title: `${totalUsers} Peserta Aktif`,
                desc: 'Kumpulkan poin XP, buka achievement, dan naik di leaderboard.',
              },
            ].map((item) => (
              <div key={item.no} className="space-y-2">
                <p className="font-mono text-[11px] text-[#d4ff2b]">
                  {item.no}
                </p>
                <h2 className="text-sm font-semibold text-[#f2f1eb]">
                  {item.title}
                </h2>
                <p className="text-xs leading-relaxed text-[#9a9a90]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. CTF Rooms Right After Hero (2-Column: Categories Left + Dark Room Panel Right) */}
      <section className="w-full bg-[#f2f1eb] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] space-y-8 px-6 sm:px-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#76766e]">
                [ROOM CTF AKTIF]
              </p>
              <h2 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-[#141414]">
                Pilih Kategori dan Mulai Latihan
              </h2>
            </div>
            <Link
              href="/challenges"
              className="font-mono text-xs font-semibold uppercase tracking-wider text-[#141414] underline underline-offset-4 hover:opacity-70"
            >
              Semua {totalChallenges} Room →
            </Link>
          </div>

          <RoomShowcase categories={showcaseCategories} />
        </div>
      </section>

      {/* 3. Full-Bleed Clean Leaderboard Strip (No Floating Box) */}
      <section className="w-full border-t border-[#d8d7ce] bg-[#e8e7df]">
        <div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10">
          <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#666660]">
                [LIVE LEADERBOARD]
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-tight text-[#141414]">
                Peringkat Teratas Saat Ini
              </h2>
            </div>
            <Link
              href="/leaderboard"
              className="font-mono text-xs font-bold uppercase tracking-wider text-[#141414] underline underline-offset-4 hover:opacity-70"
            >
              Lihat Papan Peringkat →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {leaderboardPreview.map((row, idx) => (
              <div
                key={row.id}
                className="flex items-center justify-between border-t-2 border-[#141414] bg-[#f2f1eb] px-5 py-5"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center font-mono text-xs font-bold ${
                      idx === 0
                        ? 'bg-[#d4ff2b] text-[#141414]'
                        : 'bg-[#161616] text-[#f2f1eb]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#141414]">
                      {row.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#76766e]">
                      {row.solved} room selesai
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#141414]">
                  {row.xp} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
