export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const config: Record<string, { label: string; dot: string }> = {
    EASY: { label: 'Easy', dot: 'bg-emerald-600' },
    MEDIUM: { label: 'Medium', dot: 'bg-amber-500' },
    HARD: { label: 'Hard', dot: 'bg-rose-600' },
  };

  const info = config[difficulty] ?? config.EASY;

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#555550]">
      <span className={`h-1.5 w-1.5 rounded-full ${info.dot}`} />
      {info.label}
    </span>
  );
}
