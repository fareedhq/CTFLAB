'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DifficultyBadge } from './DifficultyBadge';

export interface ChallengeListItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  points: number;
  solved: boolean;
  solveCount: number;
  category: {
    id: string;
    name: string;
    slug: string;
    icon: string;
  };
}

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export function ChallengeFilterList({
  challenges,
  categories,
  initialCategory = 'all',
}: {
  challenges: ChallengeListItem[];
  categories: CategoryOption[];
  initialCategory?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNSOLVED' | 'SOLVED'>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return challenges.filter((ch) => {
      if (selectedCategory !== 'all' && ch.category.slug !== selectedCategory) {
        return false;
      }
      if (selectedDifficulty !== 'ALL' && ch.difficulty !== selectedDifficulty) {
        return false;
      }
      if (statusFilter === 'SOLVED' && !ch.solved) return false;
      if (statusFilter === 'UNSOLVED' && ch.solved) return false;
      if (
        q &&
        !ch.title.toLowerCase().includes(q) &&
        !ch.description.toLowerCase().includes(q) &&
        !ch.category.name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [challenges, selectedCategory, selectedDifficulty, statusFilter, query]);

  return (
    <div className="space-y-8">
      {/* Minimal Filter Strip */}
      <div className="flex flex-col gap-4 border-b border-[#d8d7ce] pb-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedCategory === 'all'
                ? 'bg-[#141414] text-[#f2f1eb]'
                : 'bg-[#e5e4dc] text-[#4d4d48] hover:text-[#111111]'
            }`}
          >
            All ({challenges.length})
          </button>
          {categories.map((cat) => {
            const count = challenges.filter(
              (c) => c.category.slug === cat.slug
            ).length;
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#141414] text-[#f2f1eb]'
                    : 'bg-[#e5e4dc] text-[#4d4d48] hover:text-[#111111]'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="[Cari room]"
            className="w-44 border-b border-[#b8b7ae] bg-transparent py-1.5 font-mono text-xs text-[#141414] placeholder-[#8a8a80] outline-none focus:border-[#141414]"
          />
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="border-b border-[#b8b7ae] bg-transparent py-1.5 text-xs text-[#4d4d48] outline-none focus:border-[#141414]"
          >
            <option value="ALL">Semua Level</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | 'UNSOLVED' | 'SOLVED')
            }
            className="border-b border-[#b8b7ae] bg-transparent py-1.5 text-xs text-[#4d4d48] outline-none focus:border-[#141414]"
          >
            <option value="ALL">Semua Status</option>
            <option value="UNSOLVED">Belum Selesai</option>
            <option value="SOLVED">Selesai</option>
          </select>
        </div>
      </div>

      {/* Editorial Room List */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-[#76766e]">
          Tidak ada room yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ch, idx) => (
            <Link
              key={ch.id}
              href={`/challenges/${ch.slug}`}
              className="group flex flex-col justify-between border-t border-[#141414] bg-[#faf9f5] p-6 transition hover:bg-[#ffffff]"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-[#76766e]">
                  <span>
                    {String(idx + 1).padStart(2, '0')} · {ch.category.name}
                  </span>
                  {ch.solved ? (
                    <span className="bg-[#d4ff2b] px-2 py-0.5 text-[10px] font-bold text-[#141414]">
                      SOLVED
                    </span>
                  ) : (
                    <DifficultyBadge difficulty={ch.difficulty} />
                  )}
                </div>

                <h3 className="mt-4 text-lg font-medium tracking-tight text-[#141414] group-hover:underline">
                  {ch.title}
                </h3>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#666660]">
                  {ch.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#e5e4dc] pt-4 font-mono text-xs">
                <span className="font-semibold text-[#141414]">
                  +{ch.points} XP
                </span>
                <span className="text-[#76766e] group-hover:text-[#141414]">
                  {ch.solveCount} solves →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
