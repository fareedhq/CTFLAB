'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function FlagSubmitBox({
  slug,
  isLoggedIn,
  initiallySolved,
  initialWriteup,
}: {
  slug: string;
  isLoggedIn: boolean;
  initiallySolved: boolean;
  initialWriteup: string | null;
}) {
  const router = useRouter();
  const [flag, setFlag] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [solved, setSolved] = useState(initiallySolved);
  const [writeup, setWriteup] = useState<string | null>(
    initiallySolved ? initialWriteup : null
  );
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    achievements?: string[];
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!flag.trim()) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/challenges/${slug}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flag: flag.trim() }),
      });

      const data = (await res.json()) as {
        error?: string;
        correct?: boolean;
        message?: string;
        writeup?: string | null;
        newAchievements?: string[];
      };

      if (!res.ok) {
        setFeedback({
          type: 'error',
          message: data.error || 'Gagal memvalidasi flag.',
        });
        return;
      }

      if (data.correct) {
        setSolved(true);
        if (data.writeup) setWriteup(data.writeup);
        setFlag('');
        setFeedback({
          type: 'success',
          message: data.message || 'Flag benar.',
          achievements: data.newAchievements,
        });
        router.refresh();
      } else {
        setFeedback({
          type: 'error',
          message: data.message || 'Flag belum tepat.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'Terjadi gangguan jaringan saat mengirim flag.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="bg-[#161616] p-6 text-[#f2f1eb] sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#888880]">
          [03 / SUBMIT FLAG]
        </p>

        {!isLoggedIn ? (
          <p className="mt-4 text-xs text-[#a8a8a0]">
            Silakan{' '}
            <Link href="/login" className="text-[#d4ff2b] underline">
              Sign in
            </Link>{' '}
            atau{' '}
            <Link href="/register" className="text-[#d4ff2b] underline">
              Create Account
            </Link>{' '}
            untuk mengirim flag.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-[#888880]">
                Flag Answer
              </label>
              <input
                type="text"
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                placeholder="[CYBERLAB{...}]"
                className="mt-2 w-full border-b border-[#3a3a36] bg-transparent pb-2.5 font-mono text-base text-[#f2f1eb] placeholder-[#686860] outline-none focus:border-[#d4ff2b]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !flag.trim()}
              className="w-full bg-[#f2f1eb] py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#141414] transition hover:bg-[#d4ff2b] disabled:opacity-40"
            >
              {submitting ? 'Validating...' : 'Submit Flag'}
            </button>
          </form>
        )}

        {feedback && (
          <div
            className={`mt-5 border-l-2 px-4 py-3 text-xs ${
              feedback.type === 'success'
                ? 'border-[#d4ff2b] bg-[#1f2314] text-[#e8ff8c]'
                : 'border-rose-500 bg-[#261518] text-rose-200'
            }`}
          >
            <p>{feedback.message}</p>
            {feedback.achievements && feedback.achievements.length > 0 && (
              <p className="mt-1 font-mono text-[11px] font-semibold text-[#d4ff2b]">
                Achievement unlocked: {feedback.achievements.join(', ')}
              </p>
            )}
          </div>
        )}
      </section>

      {solved && writeup && (
        <section className="border-t-2 border-[#141414] bg-[#faf9f5] p-6">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#666660]">
            [WRITE-UP &amp; MITIGATION]
          </p>
          <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#222220]">
            {writeup}
          </div>
        </section>
      )}
    </div>
  );
}
