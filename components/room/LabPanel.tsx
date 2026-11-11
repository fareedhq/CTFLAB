'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import InteractiveTerminal from './InteractiveTerminal';
import type { Room } from '@/lib/rooms';
import { roomsData } from '@/lib/roomsData';

type Props = {
  room: Room;
  busy: boolean;
  labUrl: string;
  sessionFlag: string;
  onLaunch: () => void;
  onSetFlag?: (flag: string) => void;
};

export default function LabPanel({
  room,
  busy,
  labUrl,
  sessionFlag,
  onLaunch,
  onSetFlag,
}: Props) {
  const [labMode, setLabMode] = useState<'real' | 'browser'>('real');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const data = roomsData[room.slug];
  if (!data) {
    return (
      <section className="lesson-panel">
        <span className="eyebrow">02 / EKSPLORASI LAB · {room.tool.toUpperCase()}</span>
        <h2>{room.title}</h2>
        <p>{room.description}</p>
        <p className="small-text">Silakan muat ulang (refresh) halaman browser Anda.</p>
      </section>
    );
  }
  const { lab } = data;
  const isTerminalLab = room.slug !== 'catatan-yang-bocor';

  function copyCommand(cmd: string) {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  }

  return (
    <section className="lesson-panel">
      <span className="eyebrow">02 / EKSPLORASI LAB · {room.tool.toUpperCase()}</span>
      <h2>{lab.scenarioTitle}</h2>
      <p>{lab.scenarioDescription}</p>

      {/* Target Machine Box (TryHackMe Style) */}
      <div className="target-machine-card">
        <div className="machine-header">
          <div className="machine-status-badge">
            <span className="pulse-dot" />
            <span>TARGET LAB MESIN LOKAL</span>
          </div>
          <span className="machine-tag">TryHackMe Practice Mode</span>
        </div>
        <div className="machine-details">
          <div className="machine-col">
            <span className="col-label">HOST / IP TARGET</span>
            <code className="col-value">
              {lab.realToolGuide?.targetHost || '127.0.0.1'}
            </code>
          </div>
          <div className="machine-col">
            <span className="col-label">PORT LAYANAN</span>
            <code className="col-value">
              {lab.realToolGuide?.servicePort || '3001/tcp'}
            </code>
          </div>
          <div className="machine-col">
            <span className="col-label">TIPE SERVICE</span>
            <span className="col-text">
              {lab.realToolGuide?.serviceType || 'Web Application'}
            </span>
          </div>
        </div>
      </div>

      {isTerminalLab && (
        <div className="lab-mode-toggle">
          <button
            type="button"
            className={labMode === 'real' ? 'mode-tab active' : 'mode-tab'}
            onClick={() => setLabMode('real')}
          >
            <Icon name="terminal" size={15} />
            <span>🖥️ Praktik Tools Asli (Terminal Anda)</span>
          </button>
          <button
            type="button"
            className={labMode === 'browser' ? 'mode-tab active' : 'mode-tab'}
            onClick={() => setLabMode('browser')}
          >
            <Icon name="globe" size={15} />
            <span>💻 Terminal Simulator (Browser)</span>
          </button>
        </div>
      )}

      {isTerminalLab && labMode === 'real' ? (
        <div className="real-tools-container">
          <div className="real-tools-intro">
            <h3>Langkah Menjalankan Tools Asli di Terminal Anda:</h3>
            <p>
              Buka terminal di komputer Anda (Kali Linux, WSL2, atau Ubuntu) lalu ikuti
              perintah di bawah untuk menembak target nyata:
            </p>
          </div>

          <div className="real-steps-list">
            {lab.realToolGuide?.steps.map((step, idx) => (
              <div className="step-card" key={idx}>
                <div className="step-head">
                  <strong>{step.title}</strong>
                  <button
                    type="button"
                    className="step-copy-btn"
                    onClick={() => copyCommand(step.command)}
                  >
                    <Icon
                      name={copiedCmd === step.command ? 'check' : 'copy'}
                      size={13}
                    />
                    {copiedCmd === step.command ? 'Tersalin!' : 'Salin Perintah'}
                  </button>
                </div>
                <div className="command-box">
                  <code>{step.command}</code>
                </div>
                <p className="step-desc">{step.explanation}</p>
              </div>
            ))}
          </div>

          {lab.realToolGuide?.tips && (
            <div className="step-tips-box">
              <Icon name="bolt" size={16} />
              <span>{lab.realToolGuide.tips}</span>
            </div>
          )}
        </div>
      ) : isTerminalLab && labMode === 'browser' ? (
        <div className="lab-terminal-section">
          <div className="terminal-section-heading">
            <Icon name="terminal" size={18} />
            <strong>Terminal Interaktif {room.tool}</strong>
          </div>
          <InteractiveTerminal
            welcomeMessage={lab.welcomeMessage}
            quickCommands={lab.quickCommands}
            sessionFlag={sessionFlag || 'CYBERLAB{demo_flag_active}'}
            onExecute={lab.handleCommand}
            onCopyFlag={onSetFlag}
          />
        </div>
      ) : (
        <div className="legacy-lab-section">
          <div className="lab-controls">
            <button className="button primary" disabled={busy} onClick={onLaunch}>
              {busy ? 'Memproses...' : labUrl ? 'Perbarui akses lab' : 'Siapkan lab'}
              <Icon name="arrow" size={16} />
            </button>
            {labUrl && (
              <a
                className="button secondary"
                href={labUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buka lab ↗
              </a>
            )}
          </div>
          <p className="small-text">
            Akses berlaku 30 menit. Demo lokal memerlukan proses lab pada port 3001. Data
            lab bersifat fiktif dan hanya dapat dibaca.
          </p>
        </div>
      )}

      <h3>Petunjuk Bantuan (Hints)</h3>
      {lab.hints.map((hint, idx) => (
        <details className="hint" key={idx}>
          <summary>{hint.title}</summary>
          <p>{hint.text}</p>
        </details>
      ))}
    </section>
  );
}
