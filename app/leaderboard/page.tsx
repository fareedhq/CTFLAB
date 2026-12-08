import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  const currentUser = await getCurrentUser();

  const users = await prisma.user.findMany({
    where: { role: 'USER' },
    select: {
      id: true,
      name: true,
      solves: {
        select: {
          earnedPoints: true,
          solvedAt: true,
        },
      },
      _count: {
        select: { achievements: true },
      },
    },
  });

  const ranked = users
    .map((u) => {
      const totalPoints = u.solves.reduce((sum, s) => sum + s.earnedPoints, 0);
      const lastSolve =
        u.solves.length > 0
          ? new Date(
              Math.max(...u.solves.map((s) => new Date(s.solvedAt).getTime()))
            )
          : null;
      return {
        id: u.id,
        name: u.name,
        totalPoints,
        level: Math.floor(totalPoints / 250) + 1,
        solveCount: u.solves.length,
        achievementCount: u._count.achievements,
        lastSolve,
      };
    })
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.solveCount !== a.solveCount) return b.solveCount - a.solveCount;
      if (a.lastSolve && b.lastSolve) {
        return a.lastSolve.getTime() - b.lastSolve.getTime();
      }
      return a.name.localeCompare(b.name);
    });

  return (
    <div>
      <div className="w-full bg-[#161616] text-[#f2f1eb]">
        <div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#888880]">
            [STANDINGS · LIVE]
          </p>
          <h1 className="mt-3 text-3xl font-normal uppercase tracking-[-0.03em] sm:text-5xl">
            LEADERBOARD
          </h1>
          <p className="mt-3 text-xs text-[#a8a8a0]">
            Peringkat peserta berdasarkan akumulasi poin XP.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10">
      <div className="overflow-x-auto border-t border-[#141414]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#d8d7ce] font-mono text-[11px] uppercase tracking-wider text-[#76766e]">
              <th className="py-3.5 pr-4 font-medium">Rank</th>
              <th className="py-3.5 pr-4 font-medium">Participant</th>
              <th className="py-3.5 pr-4 font-medium">Level</th>
              <th className="py-3.5 pr-4 font-medium">Rooms</th>
              <th className="py-3.5 pr-4 font-medium">Badges</th>
              <th className="py-3.5 text-right font-medium">Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#d8d7ce]">
            {ranked.map((row, idx) => {
              const isMe = currentUser?.id === row.id;
              return (
                <tr key={row.id} className={isMe ? 'bg-[#faf9f5]' : ''}>
                  <td className="py-4 pr-4 font-mono text-xs text-[#76766e]">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-4 pr-4 font-medium text-[#141414]">
                    {row.name}
                    {isMe && (
                      <span className="ml-2 bg-[#d4ff2b] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#141414]">
                        YOU
                      </span>
                    )}
                  </td>
                  <td className="py-4 pr-4 font-mono text-xs text-[#76766e]">
                    Lv.{row.level}
                  </td>
                  <td className="py-4 pr-4 font-mono text-xs text-[#141414]">
                    {row.solveCount}
                  </td>
                  <td className="py-4 pr-4 font-mono text-xs text-[#76766e]">
                    {row.achievementCount}
                  </td>
                  <td className="py-4 text-right font-mono font-semibold text-[#141414]">
                    {row.totalPoints} XP
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}
