import Link from 'next/link';
import { CheckCircle2, Clock } from 'lucide-react';
import { DifficultyBadge } from './DifficultyBadge';
import { RoomBadge } from './RoomBadge';

export interface RoomCardData {
  slug: string;
  title: string;
  summary: string;
  difficulty: string;
  minutes: number;
  category: { name: string; slug: string; icon: string };
  solveCount?: number;
  progress?: { pct: number; completed: boolean } | null;
}

/**
 * Kartu room bergaya TryHackMe:
 * strip header navy tipis + emblem persegi menumpuk di garis batas + body putih bersih.
 */
export function RoomCard({
  room,
  compact = false,
}: {
  room: RoomCardData;
  compact?: boolean;
}) {
  const pct = room.progress?.pct ?? 0;
  const completed = room.progress?.completed ?? false;

  return (
    <Link
      href={`/challenges/${room.slug}`}
      className="thm-card thm-card-hover group flex flex-col overflow-hidden"
    >
      {/* Strip header navy khas TryHackMe */}
      <div className="relative h-14 bg-navy px-4 pt-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-slate-300">
            {room.category.name}
          </span>
          {completed ? (
            <span className="inline-flex items-center gap-1 rounded bg-[#5ca100]/25 px-1.5 py-0.5 font-semibold text-[#a3e635]">
              <CheckCircle2 className="h-3 w-3" /> Selesai
            </span>
          ) : (
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-medium text-slate-200">
              Walkthrough
            </span>
          )}
        </div>
      </div>

      {/* Body putih + emblem menumpuk di batas header */}
      <div className="relative flex flex-1 flex-col px-4 pb-4 pt-8">
        <div className="absolute -top-6 left-4">
          <RoomBadge categorySlug={room.category.slug} size={46} />
        </div>

        <h3 className="text-[15px] font-bold leading-snug text-ink transition group-hover:text-[#4f8a00]">
          {room.title}
        </h3>
        {!compact && (
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">
            {room.summary}
          </p>
        )}

        <div className="mt-auto pt-3.5">
          {room.progress && pct > 0 && (
            <div className="mb-3 flex items-center gap-2">
              <div className="progress-track h-1.5">
                <span style={{ width: `${pct}%` }} />
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#4f8a00]">
                {pct}%
              </span>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted">
            <DifficultyBadge difficulty={room.difficulty} />
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-faint" /> {room.minutes} min
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
