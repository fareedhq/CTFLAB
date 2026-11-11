'use client';

import { useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import Shell from './Shell';
import Icon from './Icon';
import LessonPanel from './room/LessonPanel';
import LabPanel from './room/LabPanel';
import SolutionPanel from './room/SolutionPanel';
import FlagForm from './room/FlagForm';
import { useRoomSession } from '@/hooks/useRoomSession';
import type { Room as RoomType } from '@/lib/rooms';

const tabs = ['Materi', 'Lab', 'Pembahasan'] as const;
type RoomTab = (typeof tabs)[number];

export default function Room({ room }: { room: RoomType }) {
  const session = useRoomSession(room.slug);
  const [activeTab, setActiveTab] = useState<RoomTab>('Materi');

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 0;
    else return;
    event.preventDefault();
    setActiveTab(tabs[next]);
    document.getElementById(`room-tab-${next}`)?.focus();
  }

  return (
    <Shell room>
      <main className="main-content room-page">
        <Link className="back-link" href="/dashboard">
          ← Kembali ke ruang latihan
        </Link>
        <div className="room-heading">
          <div className="eyebrow">
            ROOM {room.number} / {room.moduleName.toUpperCase()}
          </div>
          <h1>{room.title}</h1>
          <p>{room.description}</p>
          <div className="room-badges">
            <span>
              <Icon name="terminal" size={13} />
              {room.tool}
            </span>
            <span>{room.difficulty}</span>
            <span>
              <Icon name="clock" size={14} />
              {room.minutes} menit
            </span>
            <span>
              <Icon name="bolt" size={14} />
              {room.points} poin
            </span>
            {session.solved && <span className="green">✓ Selesai</span>}
          </div>
        </div>

        <div className="room-tabs" role="tablist" aria-label="Bagian room">
          {tabs.map((tab, index) => (
            <button
              key={tab}
              role="tab"
              id={`room-tab-${index}`}
              aria-selected={activeTab === tab}
              aria-controls={`room-panel-${index}`}
              tabIndex={activeTab === tab ? 0 : -1}
              onClick={() => setActiveTab(tab)}
              onKeyDown={(event) => navigateTabs(event, index)}
            >
              <span>0{index + 1}</span>
              {tab}
              {tab === 'Pembahasan' && !session.solved && <Icon name="lock" size={13} />}
            </button>
          ))}
        </div>

        <div className="room-layout">
          <div>
            <div
              role="tabpanel"
              id="room-panel-0"
              aria-labelledby="room-tab-0"
              hidden={activeTab !== 'Materi'}
              tabIndex={0}
            >
              <LessonPanel room={room} />
              <button className="button primary" onClick={() => setActiveTab('Lab')}>
                Lanjut ke lab <Icon name="arrow" size={16} />
              </button>
            </div>
            <div
              role="tabpanel"
              id="room-panel-1"
              aria-labelledby="room-tab-1"
              hidden={activeTab !== 'Lab'}
              tabIndex={0}
            >
              <LabPanel
                room={room}
                busy={session.busy}
                labUrl={session.labUrl}
                sessionFlag={session.sessionFlag}
                onLaunch={session.launch}
                onSetFlag={(flagText) => session.setFlag(flagText)}
              />
            </div>
            <div
              role="tabpanel"
              id="room-panel-2"
              aria-labelledby="room-tab-2"
              hidden={activeTab !== 'Pembahasan'}
              tabIndex={0}
            >
              {session.solved ? (
                <SolutionPanel room={room} />
              ) : (
                <section className="lesson-panel locked-panel">
                  <Icon name="lock" size={26} />
                  <h2>Selesaikan lab terlebih dahulu.</h2>
                  <p>
                    Pembahasan tersedia setelah flag diterima. Gunakan hint pada tab Lab
                    jika membutuhkan petunjuk.
                  </p>
                  <button
                    className="button secondary"
                    onClick={() => setActiveTab('Lab')}
                  >
                    Ke lab →
                  </button>
                </section>
              )}
            </div>
          </div>
          <FlagForm
            started={session.started}
            solved={session.solved}
            flag={session.flag}
            busy={session.busy}
            feedback={session.feedback}
            success={session.success}
            onFlagChange={session.setFlag}
            onSubmit={session.submit}
          />
        </div>
      </main>
    </Shell>
  );
}
