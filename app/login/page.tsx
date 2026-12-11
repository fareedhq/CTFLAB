'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  KeyRound,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Logo } from '@/components/Logo';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role: string };
      };
      if (!res.ok) {
        setError(data.error || 'Gagal masuk.');
        return;
      }
      router.push(data.user?.role === 'ADMIN' ? '/admin' : '/dashboard');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-60px)] w-full items-center justify-center bg-canvas px-4 py-12 sm:px-6">
      <div className="w-full max-w-[420px] space-y-5">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="mb-4 inline-flex">
            <Logo inverted={false} />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-navy">
            Masuk ke CyberLab
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Lanjutkan progress room CTF, kumpulkan XP, dan buka write-up.
          </p>
        </div>

        <div className="thm-card p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-thm-red" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="label">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@cyberlab.local"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="label">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password kamu"
                className="input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-1 w-full py-2.5"
            >
              {loading ? 'Sedang masuk...' : 'Masuk'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-5 border-t border-border pt-5 text-center text-sm text-muted">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="font-semibold text-thm-green-dark hover:underline"
            >
              Buat akun gratis
            </Link>
          </p>
        </div>

        {/* Demo Accounts Info Panel */}
        <div className="thm-card p-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            <KeyRound className="h-3.5 w-3.5 text-navy" />
            Akun Demo (klik untuk isi cepat)
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setEmail('mahasiswa@cyberlab.local');
                setPassword('user123');
              }}
              className="flex flex-col items-start rounded-md border border-border bg-subtle px-3 py-2 text-left transition hover:border-border-strong hover:bg-slate-100"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                <User className="h-3.5 w-3.5 text-thm-green-dark" />
                Mahasiswa
              </span>
              <span className="mt-1 font-mono text-[11px] text-body">
                mahasiswa@cyberlab.local
              </span>
              <span className="font-mono text-[11px] text-muted">
                pass: user123
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEmail('admin@cyberlab.local');
                setPassword('admin123');
              }}
              className="flex flex-col items-start rounded-md border border-border bg-subtle px-3 py-2 text-left transition hover:border-border-strong hover:bg-slate-100"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                <ShieldCheck className="h-3.5 w-3.5 text-navy" />
                Admin
              </span>
              <span className="mt-1 font-mono text-[11px] text-body">
                admin@cyberlab.local
              </span>
              <span className="font-mono text-[11px] text-muted">
                pass: admin123
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
