import Link from 'next/link';
import { Award, Flame, Medal, Trophy } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getLeaderboard } from '@/lib/stats';
import { Avatar } from '@/components/Avatar';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  const [currentUser, ranked] = await Promise.all([
    getCurrentUser(),
    getLeaderboard(),
  ]);

  const topThree = ranked.slice(0, 3);
  const podiumMeta = [
    { accent: 'border-t-amber-400', medal: 'text-amber-500', label: '#1' },
    { accent: 'border-t-slate-400', medal: 'text-slate-500', label: '#2' },
    { accent: 'border-t-orange-400', medal: 'text-orange-500', label: '#3' },
  ];

  return (
    <div className="pb-16">
      <section className="bg-navy text-white">
        <div className="thm-container py-8">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Leaderboard
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Peringkat peserta berdasarkan total XP, jumlah room selesai, dan
            waktu penyelesaian.
          </p>
        </div>
      </section>

      <div className="thm-container mt-7 space-y-6">
        {ranked.length === 0 ? (
          <div className="thm-card p-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-subtle text-faint">
              <Trophy className="h-6 w-6" />
            </span>
            <h2 className="mt-3 text-base font-bold text-ink">
              Belum ada skor di leaderboard
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-muted">
              Papan skor akan terisi otomatis setelah peserta menjawab
              pertanyaan dan mengumpulkan XP dari room.
            </p>
            <Link
              href="/challenges/tutorial"
              className="btn-primary mt-4 text-xs"
            >
              Mulai dari Room Tutorial
            </Link>
          </div>
        ) : (
          <>
        {topThree.length > 0 && (
          <div className="grid gap-4 md:grid-cols-3">
            {topThree.map((row, idx) => {
              const meta = podiumMeta[idx];
              const isMe = currentUser?.id === row.id;
              return (
                <div
                  key={row.id}
                  className={`thm-card border-t-4 p-5 ${meta.accent}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-sm font-bold ${meta.medal}`}
                    >
                      <Medal className="h-4 w-4" /> Peringkat {meta.label}
                    </span>
                    {isMe && (
                      <span className="rounded bg-[#f4faeb] px-2 py-0.5 text-[11px] font-bold text-[#3a6b00]">
                        KAMU
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <Avatar name={row.name} size={46} />
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-ink">
                        {row.name}
                      </h2>
                      <p className="font-mono text-xs text-muted">
                        [0x{row.rank.level.toString(16).toUpperCase()}]{' '}
                        {row.rank.name}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="font-mono text-base font-bold text-[#4f8a00]">
                      {row.xp} XP
                    </span>
                    <div className="flex items-center gap-3 text-muted">
                      <span>{row.rooms} room</span>
                      <span className="inline-flex items-center gap-1 text-amber-600">
                        <Flame className="h-3.5 w-3.5" /> {row.streak}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Award className="h-3.5 w-3.5 text-[#5ca100]" />{' '}
                        {row.badges}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="thm-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-subtle text-xs font-semibold uppercase tracking-wider text-muted">
                  <th className="px-5 py-3">Rank</th>
                  <th className="px-5 py-3">Peserta</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Streak</th>
                  <th className="px-5 py-3">Rooms</th>
                  <th className="px-5 py-3">Badges</th>
                  <th className="px-5 py-3 text-right">Total XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ranked.map((row, idx) => {
                  const isMe = currentUser?.id === row.id;
                  return (
                    <tr
                      key={row.id}
                      className={`transition hover:bg-subtle ${
                        isMe ? 'bg-[#f4faeb]/70' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono text-sm font-bold text-muted">
                        #{idx + 1}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={row.name} size={30} />
                          <span className="font-semibold text-ink">
                            {row.name}
                          </span>
                          {isMe && (
                            <span className="rounded bg-[#5ca100] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              KAMU
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-body">
                        <span className="font-bold text-[#4f8a00]">
                          [0x{row.rank.level.toString(16).toUpperCase()}]
                        </span>{' '}
                        {row.rank.name}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 font-mono text-xs font-semibold ${
                            row.streak > 0 ? 'text-amber-600' : 'text-faint'
                          }`}
                        >
                          <Flame className="h-3.5 w-3.5" /> {row.streak}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-ink">
                        {row.rooms}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-muted">
                        {row.badges}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-[#4f8a00]">
                        {row.xp} XP
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
