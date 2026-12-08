'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface ShowcaseCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
  challenges: Array<{
    id: string;
    slug: string;
    title: string;
    difficulty: string;
    points: number;
    solveCount: number;
  }>;
}

export function RoomShowcase({ categories }: { categories: ShowcaseCategory[] }) {
  const [activeSlug, setActiveSlug] = useState(categories[0]?.slug ?? '');
  const current = categories.find((c) => c.slug === activeSlug) ?? categories[0];

  if (!current) return null;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: 5 Categories Vertical Selector */}
      <div className="divide-y divide-[#d8d7ce] border-y border-[#d8d7ce] lg:col-span-5">
        {categories.map((cat, idx) => {
          const active = cat.slug === current.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveSlug(cat.slug)}
              className={`group flex w-full items-center justify-between px-4 py-5 text-left transition ${
                active
                  ? 'bg-[#161616] text-[#f2f1eb]'
                  : 'text-[#141414] hover:bg-[#e8e7df]'
              }`}
            >
              <div className="flex items-baseline gap-4">
                <span
                  className={`font-mono text-xs ${
                    active ? 'text-[#d4ff2b]' : 'text-[#8a8a80]'
                  }`}
                >
                  0{idx + 1}
                </span>
                <div>
                  <p className="text-base font-medium">{cat.name}</p>
                  <p
                    className={`mt-0.5 text-xs ${
                      active ? 'text-[#a8a8a0]' : 'text-[#6c6c65]'
                    }`}
                  >
                    {cat.challenges.length} room tersedia
                  </p>
                </div>
              </div>
              <span
                className={`font-mono text-xs ${
                  active ? 'text-[#d4ff2b]' : 'text-[#8a8a80]'
                }`}
              >
                →
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Dark Charcoal Active Category Rooms Panel */}
      <div className="bg-[#161616] p-7 text-[#f2f1eb] sm:p-9 lg:col-span-7">
        <div className="flex flex-col justify-between gap-4 border-b border-[#2b2b28] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d4ff2b]">
              [0{current.order} / {current.name}]
            </p>
            <h3 className="mt-2 text-2xl font-medium tracking-tight text-[#f2f1eb]">
              {current.name}
            </h3>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#a8a8a0]">
              {current.description}
            </p>
          </div>
          <Link
            href={`/challenges?category=${current.slug}`}
            className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#d4ff2b] hover:underline"
          >
            Lihat Semua →
          </Link>
        </div>

        <div className="mt-2 divide-y divide-[#252523]">
          {current.challenges.map((ch, idx) => (
            <Link
              key={ch.id}
              href={`/challenges/${ch.slug}`}
              className="group flex items-center justify-between gap-4 py-5 transition hover:pl-2"
            >
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-[11px] text-[#6f6f68]">
                  0{idx + 1}
                </span>
                <div>
                  <p className="text-sm font-medium text-[#f2f1eb] group-hover:text-[#d4ff2b] sm:text-base">
                    {ch.title}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#888880]">
                    {ch.difficulty} · {ch.solveCount} solves
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3 font-mono text-xs">
                <span className="font-bold text-[#d4ff2b]">+{ch.points} XP</span>
                <ArrowUpRight className="h-4 w-4 text-[#6f6f68] transition group-hover:text-[#d4ff2b]" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#2b2b28] pt-6">
          <Link
            href="/learn"
            className="font-mono text-xs text-[#a8a8a0] underline underline-offset-4 hover:text-[#f2f1eb]"
          >
            Pelajari Materi {current.name}
          </Link>
          <Link
            href="/challenges"
            className="bg-[#f2f1eb] px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#141414] transition hover:bg-[#d4ff2b]"
          >
            Buka Katalog Lengkap →
          </Link>
        </div>
      </div>
    </div>
  );
}
