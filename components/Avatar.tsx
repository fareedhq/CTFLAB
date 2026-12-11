import { avatarColor, initials } from '@/lib/ui';

export function Avatar({
  name,
  size = 36,
  className = '',
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const color = avatarColor(name);
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-xs ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.37)),
        backgroundColor: color,
      }}
      aria-hidden
    >
      {initials(name) || '?'}
    </span>
  );
}
