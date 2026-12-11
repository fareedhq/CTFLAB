'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Terminal,
  Trophy,
} from 'lucide-react';
import { Logo } from '@/components/Logo';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Gagal mendaftar.');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-60px)] w-full items-center bg-canvas py-10">
      <div className="thm-container">
        <div className="thm-card mx-auto grid max-w-[880px] overflow-hidden lg:grid-cols-12">
          {/* Left column: Navy value proposition */}
          <div className="flex flex-col justify-between bg-navy p-7 text-white sm:p-8 lg:col-span-5">
            <div className="space-y-6">
              <Link href="/" className="inline-flex">
                <Logo inverted />
              </Link>

              <div>
                <span className="inline-flex rounded bg-white/10 px-2.5 py-1 text-xs font-semibold text-[#88cc14]">
                  Gratis untuk Mahasiswa &amp; Pemula
                </span>
                <h1 className="mt-3.5 text-2xl font-bold leading-snug tracking-tight text-white">
                  Mulai perjalanan keamanan siber kamu hari ini
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Akses seluruh room CTF interaktif, pelajari materi bertahap,
                  dan kumpulkan XP di papan peringkat CyberLab.
                </p>
              </div>

              <ul className="space-y-4 pt-1">
                <li className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-[#88cc14]">
                    <Terminal className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Lab &amp; Room CTF Praktis
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                      Latihan langsung dari Web Exploitation, Kriptografi,
                      Forensik, hingga Reverse Engineering.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-[#88cc14]">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Materi Terstruktur &amp; Write-up
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                      Pelajari konsep keamanan bertahap lengkap dengan hint dan
                      pembahasan setelah solve.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-[#88cc14]">
                    <Trophy className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Poin XP &amp; Papan Peringkat
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                      Pantau progress belajar, raih peringkat, dan berkompetisi
                      bersama peserta lainnya.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Right column: Registration form */}
          <div className="bg-surface p-7 sm:p-8 lg:col-span-7">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-navy">Buat akun gratis</h2>
              <p className="mt-1 text-sm text-muted">
                Lengkapi data berikut untuk membuat akun CyberLab kamu.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-thm-red" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="register-name" className="label">
                  Nama Lengkap
                </label>
                <input
                  id="register-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="input"
                />
              </div>

              <div>
                <label htmlFor="register-email" className="label">
                  Email
                </label>
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="input"
                />
              </div>

              <div>
                <label htmlFor="register-password" className="label">
                  Password
                </label>
                <input
                  id="register-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-1 w-full py-2.5"
              >
                {loading ? 'Membuat akun...' : 'Buat Akun Gratis'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted">
              Sudah punya akun?{' '}
              <Link
                href="/login"
                className="font-semibold text-thm-green-dark hover:underline"
              >
                Masuk sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
