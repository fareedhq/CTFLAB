'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CheckCircle2, Flag } from 'lucide-react';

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
          message: data.message || 'Flag benar!',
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
    <div className="space-y-4">
      <section className="thm-card p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-ink">
          <Flag className="h-4 w-4 text-thm-red" /> Submit Flag
        </div>

        {!isLoggedIn ? (
          <p className="mt-3 text-sm text-muted">
            Silakan{' '}
            <Link href="/login" className="font-semibold text-navy underline">
              Log in
            </Link>{' '}
            atau{' '}
            <Link href="/register" className="font-semibold text-navy underline">
              Daftar gratis
            </Link>{' '}
            untuk mengirim flag.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={flag}
              onChange={(e) => setFlag(e.target.value)}
              placeholder="CYBERLAB{...}"
              className="input flex-1 font-mono"
            />
            <button
              type="submit"
              disabled={submitting || !flag.trim()}
              className="btn-primary shrink-0"
            >
              {submitting ? 'Memeriksa...' : 'Submit Flag'}
            </button>
          </form>
        )}

        {feedback && (
          <div
            className={`mt-3 rounded-md border px-3.5 py-2.5 text-sm ${
              feedback.type === 'success'
                ? 'border-[#b7df7a] bg-[#f4faeb] text-[#2d5200]'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            <p className="font-medium">{feedback.message}</p>
            {feedback.achievements && feedback.achievements.length > 0 && (
              <p className="mt-1 text-xs">
                Badge baru terbuka: <strong>{feedback.achievements.join(', ')}</strong>
              </p>
            )}
          </div>
        )}
      </section>

      {solved && writeup && (
        <section className="thm-card border-l-4 border-l-[#5ca100] p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#3a6b00]">
            <CheckCircle2 className="h-4 w-4" /> Write-up &amp; Mitigasi
          </div>
          <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-body">
            {writeup}
          </div>
        </section>
      )}
    </div>
  );
}
