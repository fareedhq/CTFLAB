'use client';

import { useEffect, useRef, useState } from 'react';
import {
  autocompleteInput,
  createInitialShellState,
  executeShellLine,
  type ShellState,
} from '@/lib/virtual-shell';

interface Line {
  kind: 'cmd' | 'out' | 'err';
  text: string;
  prompt?: string;
}

export function Terminal({
  machineId,
  onClose,
}: {
  machineId: string;
  onClose?: () => void;
}) {
  const stateRef = useRef<ShellState>(createInitialShellState(machineId));
  const [cwd, setCwd] = useState(stateRef.current.cwd);
  const [input, setInput] = useState('');
  const [histIdx, setHistIdx] = useState(-1);
  const [lines, setLines] = useState<Line[]>([
    {
      kind: 'out',
      text: `CyberLab AttackBox (Ubuntu 24.04 Training Shell)\nKetik 'help' untuk daftar 60+ perintah Linux & CTF (mendukung Tab, |, >, &&).\n`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const st = stateRef.current;
  const shortCwd =
    cwd === st.home
      ? '~'
      : cwd.startsWith(`${st.home}/`)
        ? `~${cwd.slice(st.home.length)}`
        : cwd;
  const prompt = `${st.user}@${st.hostname}:${shortCwd}$`;

  async function run(raw: string) {
    const currentPrompt = prompt;
    const result = await executeShellLine(raw, stateRef.current);
    setCwd(stateRef.current.cwd);
    setInput('');
    setHistIdx(-1);

    if (result.clear) {
      setLines([]);
      return;
    }

    setLines((prev) => [
      ...prev,
      { kind: 'cmd', text: raw, prompt: currentPrompt },
      ...result.outputs,
    ]);

    if (result.exit && onClose) {
      setTimeout(onClose, 300);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const history = stateRef.current.history;
    if (e.key === 'Enter') {
      void run(input);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      setInput((cur) => autocompleteInput(cur, stateRef.current));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const idx = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx < 0) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(-1);
        setInput('');
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === 'c' && e.ctrlKey) {
      e.preventDefault();
      setLines((prev) => [
        ...prev,
        { kind: 'cmd', text: `${input}^C`, prompt },
      ]);
      setInput('');
    }
  }

  return (
    <div className="flex h-full min-h-[460px] flex-col overflow-hidden rounded-lg border border-navy-light bg-[#111827] shadow-lg">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-700 bg-navy px-3.5 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-1 truncate font-mono text-xs text-slate-300">
          {st.user}@{st.hostname}
        </span>
        <span className="rounded bg-[#88cc14]/20 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#a3e635]">
          10.10.11.98
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto shrink-0 rounded bg-thm-red px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-[#a60e0e]"
          >
            Terminate
          </button>
        )}
      </div>
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="flex-1 cursor-text overflow-y-auto p-4 font-mono text-[13px] leading-relaxed"
      >
        {lines.map((l, i) =>
          l.kind === 'cmd' ? (
            <div key={i} className="whitespace-pre-wrap break-all">
              <span className="text-[#88cc14]">{l.prompt}</span>{' '}
              <span className="text-white">{l.text}</span>
            </div>
          ) : (
            <div
              key={i}
              className={`whitespace-pre-wrap break-all ${
                l.kind === 'err' ? 'text-red-400' : 'text-slate-200'
              }`}
            >
              {l.text}
            </div>
          )
        )}
        <div className="flex items-center">
          <span className="shrink-0 text-[#88cc14]">{prompt}</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            className="ml-2 flex-1 bg-transparent text-white caret-[#88cc14] outline-none"
            aria-label="Input terminal"
          />
        </div>
      </div>
    </div>
  );
}
