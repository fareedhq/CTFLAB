'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { RoomCard, type RoomCardData } from './RoomCard';

export interface CategoryOption {
  slug: string;
  name: string;
}

export function ChallengeFilterList({
  rooms,
  categories,
  initialCategory = 'all',
}: {
  rooms: RoomCardData[];
  categories: CategoryOption[];
  initialCategory?: string;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [difficulty, setDifficulty] = useState('ALL');
  const [status, setStatus] = useState<'ALL' | 'TODO' | 'DONE'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rooms.filter((r) => {
      if (category !== 'all' && r.category.slug !== category) return false;
      if (difficulty !== 'ALL' && r.difficulty !== difficulty) return false;
      const done = Boolean(r.progress?.completed);
      if (status === 'DONE' && !done) return false;
      if (status === 'TODO' && done) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.summary.toLowerCase().includes(q) &&
        !r.category.name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [rooms, query, category, difficulty, status]);

  const hasFilter =
    query !== '' ||
    category !== 'all' ||
    difficulty !== 'ALL' ||
    status !== 'ALL';

  function reset() {
    setQuery('');
    setCategory('all');
    setDifficulty('ALL');
    setStatus('ALL');
  }

  return (
    <div className="space-y-5">
      {/* Filter Bar Putih Rapi */}
      <div className="thm-card space-y-3.5 p-4">
        <div className="flex flex-col gap-2.5 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari room (mis. Linux, IDOR, Base64, Jaringan)..."
              className="input pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Filter kesulitan"
              className="input w-auto min-w-[130px]"
            >
              <option value="ALL">Semua Level</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as 'ALL' | 'TODO' | 'DONE')
              }
              aria-label="Filter status"
              className="input w-auto min-w-[140px]"
            >
              <option value="ALL">Semua Status</option>
              <option value="TODO">Belum Selesai</option>
              <option value="DONE">Selesai</option>
            </select>

            {hasFilter && (
              <button onClick={reset} className="btn-ghost text-xs">
                <X className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Tab Kategori */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setCategory('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              category === 'all'
                ? 'bg-navy text-white'
                : 'bg-subtle text-body hover:bg-slate-200/70'
            }`}
          >
            Semua ({rooms.length})
          </button>
          {categories.map((c) => {
            const active = category === c.slug;
            return (
              <button
                key={c.slug}
                onClick={() => setCategory(c.slug)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-navy text-white'
                    : 'bg-subtle text-body hover:bg-slate-200/70'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-muted">
        Menampilkan <strong className="text-ink">{filtered.length}</strong> dari{' '}
        {rooms.length} room
      </p>

      {filtered.length === 0 ? (
        <div className="thm-card p-10 text-center">
          <p className="text-sm font-bold text-ink">
            Tidak ada room yang sesuai filter
          </p>
          <p className="mt-1 text-xs text-muted">
            Ubah kata kunci pencarian atau reset filter untuk melihat semua
            room.
          </p>
          <button onClick={reset} className="btn-secondary mt-4 text-xs">
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((room) => (
            <RoomCard key={room.slug} room={room} />
          ))}
        </div>
      )}
    </div>
  );
}
