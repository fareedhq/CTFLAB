'use client';

import { useEffect, useState } from 'react';
import Shell from './Shell';
import FeaturedLab from './dashboard/FeaturedLab';
import ProgressStats from './dashboard/ProgressStats';
import RoomCatalog from './dashboard/RoomCatalog';
import LearningPath from './dashboard/LearningPath';

export default function Dashboard() {
  const [solvedRooms, setSolvedRooms] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/session')
      .then((response) => {
        if (!response.ok) throw new Error('Session unavailable');
        return response.json();
      })
      .then((data) => {
        if (!cancelled && data?.solved) setSolvedRooms(data.solved);
      })
      .catch(() => {
        if (!cancelled)
          setError('Progress belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isFirstSolved = solvedRooms.includes('recon-subfinder');

  return (
    <Shell>
      <main className="main-content">
        <div className="page-heading">
          <div>
            <div className="eyebrow">CYBERLAB / CEH LABS</div>
            <h1>Ruang latihan CEH</h1>
            <p>19 modul Certified Ethical Hacker dengan simulasi tools profesional.</p>
          </div>
          <span className="workspace-version">Batch 1 aktif · 03 lab siap</span>
        </div>
        {error && (
          <p role="alert" className="feedback error">
            {error}
          </p>
        )}
        <FeaturedLab complete={isFirstSolved} />
        <ProgressStats solvedRooms={solvedRooms} />
        <RoomCatalog solvedRooms={solvedRooms} />
        <LearningPath solvedRooms={solvedRooms} />
        <p className="demo-note">
          Mode demo: progress tersimpan dalam cookie browser selama 7 hari. Akun,
          database, dan leaderboard publik belum terhubung.
        </p>
      </main>
    </Shell>
  );
}
