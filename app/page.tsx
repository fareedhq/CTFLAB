import Link from 'next/link';
import { ArrowRight, CheckCircle2, Play, Trophy } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getLeaderboard, getRoomProgress } from '@/lib/stats';
import { RoomCard } from '@/components/RoomCard';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Avatar } from '@/components/Avatar';
import { DifficultyBadge } from '@/components/DifficultyBadge';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [user, paths, featuredRooms, leaderboard, totalRooms, totalUsers] =
    await Promise.all([
      getCurrentUser(),
      prisma.learningPath.findMany({
        orderBy: { order: 'asc' },
        include: {
          _count: { select: { rooms: true } },
        },
      }),
      prisma.challenge.findMany({
        where: { isActive: true },
        orderBy: [{ difficulty: 'asc' }, { createdAt: 'asc' }],
        take: 6,
        include: {
          category: true,
          _count: { select: { solves: true } },
        },
      }),
      getLeaderboard(),
      prisma.challenge.count({ where: { isActive: true } }),
      prisma.user.count(),
    ]);

  const progressMap = user ? await getRoomProgress(user.id) : {};
  const topFive = leaderboard.slice(0, 5);

  return (
    <div>
      {/* Hero Navy Solid khas TryHackMe (tanpa neon blur / grid palsu) */}
      <section className="bg-navy text-white">
        <div className="thm-container grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Belajar Cyber Security dengan praktik langsung.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              Latihan keamanan siber berbasis room dan learning path yang mudah
              diikuti pemula. Kerjakan task langkah demi langkah, gunakan
              terminal Linux di browser, dan kumpulkan XP.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-md bg-[#88cc14] px-5 py-2.5 text-sm font-bold text-navy-dark transition hover:bg-[#97dc1e]"
                  >
                    Buka Dashboard <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/challenges/tutorial"
                    className="inline-flex items-center gap-2 rounded-md border border-slate-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-light"
                  >
                    <Play className="h-4 w-4" /> Room Tutorial
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-md bg-[#88cc14] px-5 py-2.5 text-sm font-bold text-navy-dark transition hover:bg-[#97dc1e]"
                  >
                    Daftar Gratis <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/challenges/tutorial"
                    className="inline-flex items-center gap-2 rounded-md border border-slate-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-light"
                  >
                    <Play className="h-4 w-4" /> Coba Tutorial
                  </Link>
                </>
              )}
            </div>

            <div className="mt-7 flex flex-wrap gap-5 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#88cc14]" /> {totalRooms}{' '}
                Room Interaktif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#88cc14]" />{' '}
                {paths.length} Learning Path
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#88cc14]" /> {totalUsers}{' '}
                Peserta Terdaftar
              </span>
            </div>
          </div>

          {/* Contoh Tampilan Room & Terminal */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-slate-700 bg-[#111827] shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-700 bg-navy-dark px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-2 font-mono text-xs text-slate-400">
                  student@cyberlab-linux:~
                </span>
              </div>
              <div className="space-y-2 p-4 font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]">
                <div>
                  <span className="text-[#88cc14]">student@cyberlab:~$</span>{' '}
                  whoami
                </div>
                <div className="text-slate-400">student</div>
                <div>
                  <span className="text-[#88cc14]">student@cyberlab:~$</span> ls
                  -a
                </div>
                <div className="text-slate-400">
                  . .. .secret_flag notes/ readme.txt
                </div>
                <div>
                  <span className="text-[#88cc14]">student@cyberlab:~$</span>{' '}
                  cat .secret_flag
                </div>
                <div className="text-[#a3e635]">
                  CYBERLAB&#123;d0tf1l3s_4r3_h1dd3n&#125;
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Paths */}
      <section className="thm-container py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">Learning Paths</h2>
            <p className="mt-0.5 text-sm text-muted">
              Ikuti jalur belajar berurutan mulai dari dasar hingga praktik CTF.
            </p>
          </div>
          <Link
            href="/learn"
            className="text-sm font-semibold text-navy hover:underline"
          >
            Lihat semua path →
          </Link>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {paths.map((path) => (
            <Link
              key={path.id}
              href={`/learn#${path.slug}`}
              className="thm-card thm-card-hover flex flex-col p-5"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: path.color }}
                >
                  <CategoryIcon icon={path.icon} className="h-5 w-5" />
                </span>
                <DifficultyBadge difficulty={path.difficulty} />
              </div>
              <h3 className="mt-4 text-base font-bold text-ink">{path.title}</h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">
                {path.description}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-semibold">
                <span className="text-muted">{path._count.rooms} Room</span>
                <span className="text-[#4f8a00]">Mulai jalur →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Room Populer */}
      <section className="border-t border-border bg-white py-12">
        <div className="thm-container">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-ink">
                Room untuk Pemula
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Setiap room terdiri dari task singkat dan pertanyaan dengan
                petunjuk.
              </p>
            </div>
            <Link
              href="/challenges"
              className="text-sm font-semibold text-navy hover:underline"
            >
              Semua room →
            </Link>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredRooms.map((room) => (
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
                  progress: user ? (progressMap[room.id] ?? null) : null,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Leaderboard Ringkas */}
      <section className="thm-container py-12">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-xl font-bold text-ink">
              Papan Skor Peserta
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Setiap pertanyaan benar menambah XP dan menaikkan rank dari
              Neophyte hingga Legend.
            </p>
            <div className="mt-5 flex gap-2.5">
              <Link href="/leaderboard" className="btn-navy text-xs">
                <Trophy className="h-4 w-4" /> Buka Leaderboard
              </Link>
              {!user && (
                <Link href="/register" className="btn-primary text-xs">
                  Buat Akun
                </Link>
              )}
            </div>
          </div>

          <div className="thm-card overflow-hidden lg:col-span-7">
            {topFive.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-ink">
                  Belum ada peserta di papan skor
                </p>
                <p className="mt-1 text-xs text-muted">
                  Jadilah yang pertama mengumpulkan XP dengan menyelesaikan room
                  Tutorial.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {topFive.map((row, idx) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-4 px-5 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 font-mono text-xs font-bold text-muted">
                        #{idx + 1}
                      </span>
                      <Avatar name={row.name} size={32} />
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {row.name}
                        </p>
                        <p className="text-xs text-muted">
                          [0x{row.rank.level.toString(16).toUpperCase()}]{' '}
                          {row.rank.name} · {row.rooms} room
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#4f8a00]">
                      {row.xp} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
