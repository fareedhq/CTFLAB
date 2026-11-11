'use client';

import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import Icon from '@/components/Icon';

interface Props {
  welcomeMessage: string;
  quickCommands: string[];
  sessionFlag: string;
  onExecute: (cmd: string, sessionFlag: string) => string;
  onCopyFlag?: (flag: string) => void;
}

interface HistoryEntry {
  command: string;
  output: string;
  flagFound?: string;
}

export default function InteractiveTerminal({
  welcomeMessage,
  quickCommands,
  sessionFlag,
  onExecute,
  onCopyFlag,
}: Props) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [copied, setCopied] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  function runCommand(cmdToRun: string) {
    const trimmed = cmdToRun.trim();
    if (!trimmed) return;

    if (trimmed === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }

    const output = onExecute(trimmed, sessionFlag);
    const flagMatch = output.match(/CYBERLAB\{[^}]+\}/)?.[0];

    setHistory((prev) => [
      ...prev,
      {
        command: trimmed,
        output,
        flagFound: flagMatch,
      },
    ]);

    setCommandHistory((prev) => [trimmed, ...prev]);
    setHistoryIndex(-1);
    setInput('');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0 && historyIndex < commandHistory.length - 1) {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  }

  function handleCopy(flagText: string) {
    navigator.clipboard.writeText(flagText);
    setCopied(true);
    if (onCopyFlag) onCopyFlag(flagText);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="terminal-container">
      {quickCommands.length > 0 && (
        <div className="terminal-quick-bar">
          <span className="quick-label">Perintah cepat:</span>
          <div className="quick-buttons">
            {quickCommands.map((qc) => (
              <button
                key={qc}
                type="button"
                className="quick-btn"
                onClick={() => {
                  if (qc === 'clear') {
                    setHistory([]);
                  } else {
                    runCommand(qc);
                  }
                  inputRef.current?.focus();
                }}
              >
                <code>{qc}</code>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="terminal-window" onClick={() => inputRef.current?.focus()}>
        <div className="terminal-header">
          <div className="terminal-dots">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>
          <span className="terminal-title">analyst@cyberlab-box: ~</span>
          <button
            type="button"
            className="terminal-clear-btn"
            title="Bersihkan terminal"
            onClick={(e) => {
              e.stopPropagation();
              setHistory([]);
              inputRef.current?.focus();
            }}
          >
            Bersihkan
          </button>
        </div>

        <div className="terminal-body">
          {welcomeMessage && <pre className="terminal-welcome">{welcomeMessage}</pre>}

          {history.map((item, idx) => (
            <div key={idx} className="terminal-entry">
              <div className="terminal-prompt-line">
                <span className="terminal-user">analyst@cyberlab</span>
                <span className="terminal-colon">:</span>
                <span className="terminal-path">~</span>
                <span className="terminal-dollar">$</span>
                <span className="terminal-cmd">{item.command}</span>
              </div>
              <pre className="terminal-output">{item.output}</pre>
              {item.flagFound && (
                <div className="flag-discovered-box">
                  <span className="flag-badge">FLAG DITEMUKAN:</span>
                  <code className="flag-code">{item.flagFound}</code>
                  <button
                    type="button"
                    className="copy-flag-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(item.flagFound!);
                    }}
                  >
                    <Icon name={copied ? 'check' : 'copy'} size={14} />
                    {copied ? 'Tersalin!' : 'Salin Flag'}
                  </button>
                </div>
              )}
            </div>
          ))}

          <div className="terminal-active-line">
            <span className="terminal-user">analyst@cyberlab</span>
            <span className="terminal-colon">:</span>
            <span className="terminal-path">~</span>
            <span className="terminal-dollar">$</span>
            <input
              ref={inputRef}
              type="text"
              className="terminal-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck="false"
              autoCapitalize="off"
              aria-label="Terminal command input"
            />
          </div>
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
}
