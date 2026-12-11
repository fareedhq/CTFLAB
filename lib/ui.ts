// Warna & gaya visual per kategori (dipakai di kartu room, banner, dsb.)
export const CATEGORY_COLORS: Record<string, { from: string; to: string; accent: string }> = {
  'web-security': { from: '#1e3a8a', to: '#3b82f6', accent: '#60a5fa' },
  cryptography: { from: '#4c1d95', to: '#a855f7', accent: '#c084fc' },
  forensics: { from: '#78350f', to: '#f59e0b', accent: '#fbbf24' },
  linux: { from: '#1a2e05', to: '#65a30d', accent: '#a3e635' },
  'general-skills': { from: '#164e63', to: '#06b6d4', accent: '#22d3ee' },
  networking: { from: '#7f1d1d', to: '#ef4444', accent: '#f87171' },
};

export function categoryStyle(slug: string) {
  return CATEGORY_COLORS[slug] ?? { from: '#1f2937', to: '#4b5563', accent: '#9ca3af' };
}

const AVATAR_COLORS = ['#88cc14', '#3b82f6', '#a855f7', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];

export function avatarColor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}
