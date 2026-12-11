'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Lightbulb,
  Play,
  Send,
  Terminal as TerminalIcon,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { DifficultyBadge } from './DifficultyBadge';
import { Markdown } from './Markdown';
import { RoomBadge } from './RoomBadge';
import { Terminal } from './Terminal';

export interface RoomQuestionDTO {
  id: string;
  order: number;
  prompt: string;
  hasAnswer: boolean;
  answerFormat: string | null;
  hint: string | null;
  points: number;
  solved: boolean;
}

export interface RoomTaskDTO {
  id: string;
  order: number;
  title: string;
  content: string;
  questions: RoomQuestionDTO[];
}

export interface RoomDataDTO {
  slug: string;
  title: string;
  summary: string;
  description: string;
  difficulty: string;
  minutes: number;
  points: number;
  labUrl: string | null;
  attachmentUrl: string | null;
  machine: string | null;
  writeup: string | null;
  solveCount: number;
  category: { name: string; slug: string; icon: string };
  tasks: RoomTaskDTO[];
}

export function RoomClient({
  room,
  isLoggedIn,
  initiallyCompleted,
}: {
  room: RoomDataDTO;
  isLoggedIn: boolean;
  initiallyCompleted: boolean;
}) {
  const router = useRouter();

  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const t of room.tasks) {
      for (const q of t.questions) map[q.id] = q.solved;
    }
    return map;
  });

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [roomCompleted, setRoomCompleted] = useState(initiallyCompleted);
  const [writeup, setWriteup] = useState<string | null>(
    initiallyCompleted ? room.writeup : null
  );
  const [toast, setToast] = useState<{
    message: string;
    achievements?: string[];
  } | null>(null);

  // AttackBox split-screen state + timer khas TryHackMe
  const [machineOpen, setMachineOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(3600);
  const [copiedIp, setCopiedIp] = useState(false);

  const [openTasks, setOpenTasks] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    const firstIncomplete = room.tasks.find((t) =>
      t.questions.some((q) => !q.solved)
    );
    if (firstIncomplete) {
      map[firstIncomplete.id] = true;
    } else if (room.tasks[0]) {
      map[room.tasks[0].id] = true;
    }
    return map;
  });

  useEffect(() => {
    if (!machineOpen) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [machineOpen]);

  const totalQuestions = room.tasks.reduce(
    (sum, t) => sum + t.questions.length,
    0
  );
  const solvedCount = Object.values(solvedMap).filter(Boolean).length;
  const pct =
    totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0;

  const allExpanded = room.tasks.every((t) => openTasks[t.id]);

  function toggleTask(id: string) {
    setOpenTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleAllTasks() {
    const next: Record<string, boolean> = {};
    for (const t of room.tasks) next[t.id] = !allExpanded;
    setOpenTasks(next);
  }

  function jumpToTask(taskId: string) {
    setOpenTasks((prev) => ({ ...prev, [taskId]: true }));
    const el = document.getElementById(`task-${taskId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function copyMachineIp() {
    void navigator.clipboard?.writeText('10.10.11.98');
    setCopiedIp(true);
    setTimeout(() => setCopiedIp(false), 1500);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  async function submitAnswer(q: RoomQuestionDTO) {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }

    const value = (inputs[q.id] ?? '').trim();
    if (q.hasAnswer && !value) return;

    setLoadingMap((prev) => ({ ...prev, [q.id]: true }));
    setErrors((prev) => ({ ...prev, [q.id]: '' }));

    try {
      const res = await fetch(`/api/rooms/${room.slug}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: q.id, answer: value }),
      });

      const data = (await res.json()) as {
        error?: string;
        correct?: boolean;
        message?: string;
        roomCompleted?: boolean;
        writeup?: string | null;
        newAchievements?: string[];
      };

      if (!res.ok) {
        setErrors((prev) => ({
          ...prev,
          [q.id]: data.error || 'Gagal mengirim jawaban.',
        }));
        return;
      }

      if (!data.correct) {
        setErrors((prev) => ({
          ...prev,
          [q.id]: data.message || 'Jawaban salah, coba lagi.',
        }));
        return;
      }

      const nextSolved = { ...solvedMap, [q.id]: true };
      setSolvedMap(nextSolved);
      setInputs((prev) => ({ ...prev, [q.id]: '' }));

      if (data.roomCompleted) {
        setRoomCompleted(true);
        if (data.writeup) setWriteup(data.writeup);
      }

      setToast({
        message: data.roomCompleted
          ? `Room selesai! ${data.message ?? ''}`
          : (data.message ?? 'Jawaban benar!'),
        achievements: data.newAchievements,
      });

      const taskIdx = room.tasks.findIndex((t) =>
        t.questions.some((item) => item.id === q.id)
      );
      if (taskIdx >= 0) {
        const currentTask = room.tasks[taskIdx];
        const taskDone = currentTask.questions.every(
          (item) => nextSolved[item.id]
        );
        if (taskDone && room.tasks[taskIdx + 1]) {
          setOpenTasks((prev) => ({
            ...prev,
            [room.tasks[taskIdx + 1].id]: true,
          }));
        }
      }

      router.refresh();
    } catch {
      setErrors((prev) => ({
        ...prev,
        [q.id]: 'Terjadi kesalahan jaringan. Coba lagi.',
      }));
    } finally {
      setLoadingMap((prev) => ({ ...prev, [q.id]: false }));
    }
  }

  return (
    <div className="pb-16">
      {/* 1. Banner Room Navy khas TryHackMe */}
      <div className="bg-navy text-white">
        <div
          className={
            machineOpen ? 'mx-auto w-full px-4 py-6 sm:px-6' : 'thm-container py-7'
          }
        >
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Link href="/challenges" className="hover:text-white">
              Practice
            </Link>
            <span>/</span>
            <Link
              href={`/challenges?category=${room.category.slug}`}
              className="hover:text-white"
            >
              {room.category.name}
            </Link>
            <span>/</span>
            <span className="text-slate-200">{room.title}</span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <RoomBadge categorySlug={room.category.slug} size={60} />
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {room.title}
                </h1>
                <p className="mt-1 max-w-2xl text-sm text-slate-300">
                  {room.description}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <DifficultyBadge difficulty={room.difficulty} onDark />
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />{' '}
                    {room.minutes} min
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-slate-400" />{' '}
                    {room.solveCount} selesai
                  </span>
                  <span className="font-mono font-semibold text-[#88cc14]">
                    +{room.points} XP
                  </span>
                </div>
              </div>
            </div>

            {/* Tombol Aksi di Banner (Start AttackBox / Target Lab / Task Files) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (!machineOpen) setSecondsLeft(3600);
                  setMachineOpen((v) => !v);
                }}
                className={
                  machineOpen
                    ? 'btn-danger'
                    : 'inline-flex items-center gap-2 rounded-md bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]'
                }
              >
                {machineOpen ? (
                  <>
                    <X className="h-4 w-4" /> Tutup AttackBox
                  </>
                ) : (
                  <>
                    <TerminalIcon className="h-4 w-4" />{' '}
                    {room.machine ? 'Start Machine' : 'Start AttackBox'}
                  </>
                )}
              </button>

              {room.labUrl && (
                <a
                  href={room.labUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-[#88cc14] px-4 py-2 text-sm font-bold text-navy-dark transition hover:bg-[#97dc1e]"
                >
                  <ExternalLink className="h-4 w-4" /> Buka Target Lab
                </a>
              )}

              {room.attachmentUrl && (
                <a
                  href={room.attachmentUrl}
                  download
                  className="inline-flex items-center gap-2 rounded-md border border-slate-500 bg-navy-light/50 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-light"
                >
                  <Download className="h-4 w-4" /> Download Task Files
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Progress strip di dasar banner */}
        <div className="border-t border-white/10 bg-navy-dark">
          <div
            className={`${
              machineOpen ? 'mx-auto w-full px-4 sm:px-6' : 'thm-container'
            } flex items-center gap-4 py-2.5 text-xs`}
          >
            <span className="shrink-0 font-medium text-slate-300">
              {roomCompleted ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#88cc14]">
                  <CheckCircle2 className="h-4 w-4" /> Room Selesai
                </span>
              ) : (
                `${solvedCount} dari ${totalQuestions} pertanyaan terjawab`
              )}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-navy">
              <span
                className="block h-full rounded-full bg-[#88cc14] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-10 text-right font-mono font-bold text-[#88cc14]">
              {pct}%
            </span>
          </div>
        </div>
      </div>

      {/* 2. Sub-toolbar Putih ala TryHackMe (Active Machine Status + Expand All) */}
      <div className="border-b border-border bg-white">
        <div
          className={`${
            machineOpen ? 'mx-auto w-full px-4 sm:px-6' : 'thm-container'
          } flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs`}
        >
          <div className="flex flex-wrap items-center gap-3">
            {machineOpen ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#3a6b00]">
                  <span className="h-2 w-2 rounded-full bg-[#5ca100]" />
                  AttackBox Aktif
                </span>
                <button
                  type="button"
                  onClick={copyMachineIp}
                  className="inline-flex items-center gap-1.5 rounded border border-border bg-subtle px-2 py-1 font-mono text-xs font-semibold text-ink hover:bg-slate-100"
                >
                  IP: 10.10.11.98
                  {copiedIp ? (
                    <Check className="h-3 w-3 text-[#5ca100]" />
                  ) : (
                    <Copy className="h-3 w-3 text-muted" />
                  )}
                </button>
                <span className="font-mono text-muted">
                  Sisa waktu: <strong className="text-ink">{mm}:{ss}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSecondsLeft((s) => s + 900)}
                  className="font-semibold text-navy hover:underline"
                >
                  +15 menit
                </button>
              </>
            ) : (
              <span className="text-muted">
                {room.tasks.length} Task · {totalQuestions} Pertanyaan · klik
                task untuk membuka materi
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleAllTasks}
              className="font-semibold text-navy hover:underline"
            >
              {allExpanded ? 'Tutup Semua Task' : 'Buka Semua Task'}
            </button>
          </div>
        </div>
      </div>

      {/* Wrapper konten utama — sejajar rapi dengan banner */}
      <div
        className={
          machineOpen ? 'mx-auto mt-5 w-full px-4 sm:px-6' : 'thm-container mt-6'
        }
      >
        {/* Toast jawaban benar */}
        {toast && (
          <div className="mb-4 flex items-start justify-between gap-4 rounded-md border border-[#b7df7a] bg-[#f4faeb] px-4 py-3 text-sm text-[#2d5200]">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5ca100]" />
              <div>
                <p className="font-semibold">{toast.message}</p>
                {toast.achievements && toast.achievements.length > 0 && (
                  <p className="mt-0.5 text-xs">
                    Badge baru terbuka:{' '}
                    <strong>{toast.achievements.join(', ')}</strong>
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => setToast(null)}
              className="text-[#4f8a00] hover:text-ink"
              aria-label="Tutup notifikasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Notice belum login — sekarang sejajar persis dengan lebar konten */}
        {!isLoggedIn && (
          <div className="mb-5 flex flex-col items-start justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950 sm:flex-row sm:items-center">
            <p>
              Masuk terlebih dahulu untuk mengirim jawaban dan menyimpan progres
              XP kamu.
            </p>
            <div className="flex shrink-0 gap-2">
              <Link href="/login" className="btn-secondary py-1.5 text-xs">
                Log in
              </Link>
              <Link href="/register" className="btn-primary py-1.5 text-xs">
                Daftar Gratis
              </Link>
            </div>
          </div>
        )}

        {/* Grid Workspace:
            - AttackBox TUTUP: Sidebar Daftar Task (3 col) + Konten Task (9 col) — rapi penuh selebar banner!
            - AttackBox BUKA: Konten Task (6 col) + Split-screen AttackBox Terminal (6 col)! */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Sidebar Kiri: Outline Task (hanya saat AttackBox tutup) */}
          {!machineOpen && (
            <aside className="hidden space-y-4 lg:sticky lg:top-[74px] lg:col-span-3 lg:block">
              <div className="thm-card overflow-hidden">
                <div className="border-b border-border bg-subtle px-4 py-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Daftar Task
                  </h2>
                </div>
                <nav className="divide-y divide-border">
                  {room.tasks.map((task) => {
                    const done =
                      task.questions.length > 0 &&
                      task.questions.every((q) => solvedMap[q.id]);
                    const isOpen = Boolean(openTasks[task.id]);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => jumpToTask(task.id)}
                        className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs transition hover:bg-subtle ${
                          isOpen ? 'bg-subtle font-semibold text-ink' : 'text-body'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5ca100]" />
                        ) : (
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                              isOpen
                                ? 'border-navy bg-navy text-white'
                                : 'border-slate-300 text-muted'
                            }`}
                          >
                            {task.order}
                          </span>
                        )}
                        <span className="truncate">{task.title}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="thm-card space-y-2.5 p-4 text-xs">
                <p className="font-bold text-ink">Alat Bantu Room</p>
                <p className="leading-relaxed text-muted">
                  Butuh terminal untuk menjalankan `ls`, `grep`, `base64`,
                  `rot13`, `sha256`, atau `curl`?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSecondsLeft(3600);
                    setMachineOpen(true);
                  }}
                  className="btn-navy w-full py-2 text-xs"
                >
                  <Play className="h-3.5 w-3.5 fill-current" /> Buka AttackBox
                </button>
              </div>
            </aside>
          )}

          {/* Kolom Utama: Kartu-kartu Task */}
          <div
            className={`space-y-3 ${
              machineOpen ? 'lg:col-span-6' : 'lg:col-span-9'
            }`}
          >
            {room.tasks.map((task) => {
              const isOpen = Boolean(openTasks[task.id]);
              const taskSolvedCount = task.questions.filter(
                (q) => solvedMap[q.id]
              ).length;
              const taskComplete =
                task.questions.length > 0 &&
                taskSolvedCount === task.questions.length;

              return (
                <section
                  key={task.id}
                  id={`task-${task.id}`}
                  className={`scroll-mt-20 overflow-hidden rounded-md border bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition ${
                    taskComplete
                      ? 'border-[#cfe5ab] border-l-[3px] border-l-[#5ca100]'
                      : isOpen
                        ? 'border-border-strong border-l-[3px] border-l-navy'
                        : 'border-border'
                  }`}
                >
                  {/* Header Accordion Task ala TryHackMe */}
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-subtle/80"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="shrink-0 text-[13px] font-bold text-thm-red">
                        Task {task.order}
                      </span>
                      <h2 className="text-[15px] font-semibold text-ink">
                        {task.title}
                      </h2>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      {taskComplete ? (
                        <CheckCircle2 className="h-5 w-5 text-[#5ca100]" />
                      ) : (
                        <span
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-300"
                          title={`${taskSolvedCount}/${task.questions.length} selesai`}
                        />
                      )}
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-muted" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted" />
                      )}
                    </div>
                  </button>

                  {/* Body Task */}
                  {isOpen && (
                    <div className="border-t border-border px-6 py-5">
                      <Markdown content={task.content} />

                      {/* Divider khas TryHackMe: "Answer the questions below ────────" */}
                      <div className="mt-7 mb-4 flex items-center gap-3">
                        <span className="shrink-0 text-xs font-bold text-thm-red">
                          Answer the questions below
                        </span>
                        <span className="h-px flex-1 bg-border" />
                      </div>

                      {/* Daftar Pertanyaan Datar & Rapi (tanpa kotak bertumpuk) */}
                      <div className="space-y-5">
                        {task.questions.map((q) => {
                          const solved = Boolean(solvedMap[q.id]);
                          const loading = Boolean(loadingMap[q.id]);
                          const error = errors[q.id];
                          const hintVisible = Boolean(hintsOpen[q.id]);

                          return (
                            <div key={q.id}>
                              <div className="mb-2 flex items-baseline justify-between gap-3">
                                <p className="text-[14px] font-medium text-ink">
                                  {q.prompt}
                                </p>
                                <span className="shrink-0 font-mono text-[11px] font-semibold text-muted">
                                  +{q.points} XP
                                </span>
                              </div>

                              {solved ? (
                                <div className="flex items-center justify-between gap-3 rounded-md border border-[#b7df7a] bg-[#eef8df] px-3.5 py-2 text-sm text-[#2e5700]">
                                  <span className="inline-flex items-center gap-2 font-semibold">
                                    <CheckCircle2 className="h-4 w-4 text-[#5ca100]" />
                                    Correct Answer
                                  </span>
                                  <span className="font-mono text-xs text-[#4f8a00]">
                                    +{q.points} XP
                                  </span>
                                </div>
                              ) : !q.hasAnswer ? (
                                <div className="flex flex-col gap-2 sm:flex-row">
                                  <div className="flex-1 rounded-md border border-border bg-subtle px-3.5 py-2 text-sm italic text-faint">
                                    No answer needed
                                  </div>
                                  <button
                                    type="button"
                                    disabled={loading}
                                    onClick={() => submitAnswer(q)}
                                    className="btn-primary shrink-0 px-5"
                                  >
                                    <Check className="h-4 w-4" />
                                    {loading ? 'Saving...' : 'Completed'}
                                  </button>
                                </div>
                              ) : (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    submitAnswer(q);
                                  }}
                                  className="flex flex-col gap-2 sm:flex-row"
                                >
                                  <input
                                    type="text"
                                    value={inputs[q.id] ?? ''}
                                    onChange={(e) =>
                                      setInputs((prev) => ({
                                        ...prev,
                                        [q.id]: e.target.value,
                                      }))
                                    }
                                    placeholder={
                                      q.answerFormat
                                        ? `Answer format: ${q.answerFormat}`
                                        : 'Ketik jawaban...'
                                    }
                                    className="input flex-1 font-mono text-sm"
                                  />
                                  <div className="flex shrink-0 gap-2">
                                    <button
                                      type="submit"
                                      disabled={
                                        loading || !(inputs[q.id] ?? '').trim()
                                      }
                                      className="btn-primary px-5"
                                    >
                                      <Send className="h-3.5 w-3.5" />
                                      {loading ? 'Checking...' : 'Submit'}
                                    </button>
                                    {q.hint && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setHintsOpen((prev) => ({
                                            ...prev,
                                            [q.id]: !prev[q.id],
                                          }))
                                        }
                                        className="btn-secondary px-3"
                                        title="Tampilkan petunjuk"
                                      >
                                        <Lightbulb className="h-4 w-4 text-amber-500" />
                                        Hint
                                      </button>
                                    )}
                                  </div>
                                </form>
                              )}

                              {hintVisible && q.hint && (
                                <div className="mt-2 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                                  <span>{q.hint}</span>
                                </div>
                              )}

                              {error && (
                                <p className="mt-1.5 text-xs font-medium text-thm-red">
                                  {error}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}

            {/* Kartu Room Selesai & Write-up */}
            {roomCompleted && (
              <section className="thm-card border-l-[3px] border-l-[#5ca100] p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f4faeb] text-[#5ca100]">
                    <Trophy className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-ink">
                      Room selesai dikerjakan
                    </h3>
                    <p className="text-xs text-muted">
                      Pembahasan dan catatan penting kini terbuka.
                    </p>
                  </div>
                </div>
                {writeup && (
                  <div className="mt-3 rounded-md border border-border bg-subtle p-3.5 text-sm leading-relaxed text-body">
                    {writeup}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/challenges" className="btn-primary text-xs">
                    Cari Room Berikutnya
                  </Link>
                  <Link href="/learn" className="btn-secondary text-xs">
                    Kembali ke Learning Path
                  </Link>
                </div>
              </section>
            )}
          </div>

          {/* Panel Kanan Split-Screen: AttackBox Terminal */}
          {machineOpen && (
            <div className="lg:sticky lg:top-[74px] lg:col-span-6">
              <div className="h-[calc(100vh-5.75rem)]">
                <Terminal
                  machineId={room.machine ?? 'linux-basic'}
                  onClose={() => setMachineOpen(false)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
