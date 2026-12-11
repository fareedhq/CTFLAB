/**
 * Lencana vektor datar khas TryHackMe untuk setiap room/topik.
 * Memberi tampilan emblem produk asli, bukan kotak blur generik.
 */
const PALETTES: Record<string, { bg: string; fg: string; ring: string }> = {
  'web-security': { bg: '#1e3a8a', fg: '#93c5fd', ring: '#2563eb' },
  cryptography: { bg: '#4c1d95', fg: '#d8b4fe', ring: '#7c3aed' },
  forensics: { bg: '#78350f', fg: '#fde68a', ring: '#d97706' },
  linux: { bg: '#1e293b', fg: '#a3e635', ring: '#65a30d' },
  networking: { bg: '#7f1d1d', fg: '#fca5a5', ring: '#dc2626' },
  'general-skills': { bg: '#155e75', fg: '#a5f3fc', ring: '#0891b2' },
};

export function RoomBadge({
  categorySlug,
  size = 48,
  className = '',
}: {
  categorySlug: string;
  size?: number;
  className?: string;
}) {
  const p = PALETTES[categorySlug] ?? PALETTES['general-skills'];

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border-2 border-white shadow-sm ${className}`}
      style={{ width: size, height: size, backgroundColor: p.bg }}
      aria-hidden
    >
      <svg
        viewBox="0 0 32 32"
        style={{ width: size * 0.62, height: size * 0.62 }}
        fill="none"
      >
        {categorySlug === 'linux' && (
          <>
            <rect x="3" y="5" width="26" height="22" rx="3" stroke={p.fg} strokeWidth="2" />
            <path d="M9 13l4 3-4 3" stroke="#88cc14" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 19h6" stroke={p.fg} strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
        {categorySlug === 'web-security' && (
          <>
            <circle cx="16" cy="16" r="11" stroke={p.fg} strokeWidth="2" />
            <ellipse cx="16" cy="16" rx="5" ry="11" stroke={p.fg} strokeWidth="1.8" />
            <path d="M5.5 16h21M7.5 10.5h17M7.5 21.5h17" stroke={p.fg} strokeWidth="1.6" />
          </>
        )}
        {categorySlug === 'cryptography' && (
          <>
            <rect x="7" y="14" width="18" height="13" rx="2.5" stroke={p.fg} strokeWidth="2" />
            <path d="M11 14v-3.5a5 5 0 0 1 10 0V14" stroke={p.fg} strokeWidth="2" />
            <circle cx="16" cy="20.5" r="2" fill="#88cc14" />
          </>
        )}
        {categorySlug === 'forensics' && (
          <>
            <circle cx="14" cy="14" r="8" stroke={p.fg} strokeWidth="2.2" />
            <path d="M20 20l7 7" stroke={p.fg} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M11 14h6M14 11v6" stroke="#88cc14" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        {categorySlug === 'networking' && (
          <>
            <circle cx="16" cy="7" r="3" stroke={p.fg} strokeWidth="2" />
            <circle cx="7" cy="24" r="3" stroke={p.fg} strokeWidth="2" />
            <circle cx="25" cy="24" r="3" stroke={p.fg} strokeWidth="2" />
            <path d="M16 10v5M16 15l-7 6.5M16 15l7 6.5" stroke={p.fg} strokeWidth="2" />
          </>
        )}
        {!(categorySlug in PALETTES) || categorySlug === 'general-skills' ? (
          <>
            <path d="M16 4l10 4.5v7c0 6-4.2 10.6-10 12.5-5.8-1.9-10-6.5-10-12.5v-7L16 4Z" stroke={p.fg} strokeWidth="2" />
            <path d="M12 16l3 3 5.5-6" stroke="#88cc14" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : null}
      </svg>
    </div>
  );
}
