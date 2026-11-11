'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { rooms } from '@/lib/rooms';

export default function RoomCatalog({ solvedRooms = [] }: { solvedRooms: string[] }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Semua');

  const shown = rooms.filter((room) => {
    const matchesQuery =
      `${room.title} ${room.moduleName} ${room.tool} ${room.description}`
        .toLowerCase()
        .includes(query.toLowerCase());

    if (!matchesQuery) return false;
    if (filter === 'Semua') return true;
    if (filter === 'Tersedia') return room.available;
    return room.difficulty.includes(filter);
  });

  return (
    <section id="rooms" className="rooms-section">
      <div className="section-heading">
        <div>
          <h2>Kurikulum Modul CEH</h2>
          <p>Pelajari 19 modul standar Certified Ethical Hacker dengan tools industri.</p>
        </div>
        <label className="search-box">
          <Icon name="search" size={17} />
          <input
            aria-label="Cari modul atau tools..."
            placeholder="Cari modul atau tools..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="filter-bar">
        {['Semua', 'Tersedia', 'Mudah', 'Menengah', 'Sulit'].map((f) => (
          <button
            key={f}
            className={filter === f ? 'filter selected' : 'filter'}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
        <span className="results-count">
          {shown.length} modul · {shown.filter((r) => r.available).length} aktif
        </span>
      </div>
      <div className="room-grid">
        {shown.map((r) => {
          const isSolved = solvedRooms.includes(r.slug);
          return (
            <article className={`room-card ${r.available ? '' : 'coming'}`} key={r.slug}>
              <div className="room-card-top">
                <span className="room-number">{r.number}</span>
                <span className={r.available ? 'room-status' : 'room-status pending'}>
                  {r.available ? (isSolved ? 'Selesai' : 'Tersedia') : 'Dalam pengerjaan'}
                </span>
              </div>
              <div className="card-content">
                <div className="card-category">
                  <span>{r.tool}</span>
                  <span className="diff-badge">{r.difficulty}</span>
                </div>
                <h3>{r.title}</h3>
                <p>{r.description}</p>
                <div className="card-meta">
                  <span>
                    <Icon name="clock" size={14} />
                    {r.minutes} menit
                  </span>
                  <span>
                    <Icon name="bolt" size={14} />
                    {r.points} poin
                  </span>
                </div>
                {r.available ? (
                  <Link className="card-action" href={`/rooms/${r.slug}`}>
                    {isSolved ? 'Buka kembali' : 'Jelajahi room'}
                    <Icon name="arrow" size={17} />
                  </Link>
                ) : (
                  <div className="card-action disabled">
                    <Icon name="lock" size={14} />
                    Sedang disiapkan
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {shown.length === 0 && (
        <div className="empty-state">
          <Icon name="search" size={28} />
          <h3>Belum ada modul yang cocok.</h3>
          <p>Coba kata kunci lain atau pilih filter Semua.</p>
          <button
            className="button secondary"
            onClick={() => {
              setQuery('');
              setFilter('Semua');
            }}
          >
            Reset pencarian
          </button>
        </div>
      )}
    </section>
  );
}
