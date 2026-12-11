const CONFIG: Record<string, { label: string; dot: string; text: string }> = {
  EASY: { label: 'Easy', dot: 'bg-[#5ca100]', text: 'text-[#3f6f00]' },
  MEDIUM: { label: 'Medium', dot: 'bg-amber-500', text: 'text-amber-700' },
  HARD: { label: 'Hard', dot: 'bg-red-600', text: 'text-red-700' },
};

export function DifficultyBadge({
  difficulty,
  onDark = false,
}: {
  difficulty: string;
  onDark?: boolean;
}) {
  const info = CONFIG[difficulty] ?? CONFIG.EASY;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
        onDark
          ? difficulty === 'EASY'
            ? 'text-[#a3e635]'
            : difficulty === 'MEDIUM'
              ? 'text-amber-300'
              : 'text-red-300'
          : info.text
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${info.dot}`} />
      {info.label}
    </span>
  );
}
