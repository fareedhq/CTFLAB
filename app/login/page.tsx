'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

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
    <div className="w-full bg-[#161616] text-[#f2f1eb]">
      <div className="mx-auto max-w-[1280px] px-6 py-16 sm:px-10 sm:py-20">
      <div className="flex items-start justify-between gap-6">
        <h1 className="text-4xl font-normal uppercase leading-[0.98] tracking-[-0.03em] sm:text-5xl">
          SIGN IN
          <br />
          ACCOUNT
        </h1>
        <Link
          href="/register"
          className="avande-chamfer hidden h-28 w-28 shrink-0 flex-col justify-between bg-[#d4ff2b] p-3.5 text-[#141414] transition hover:bg-[#e1ff66] sm:flex"
        >
          <div className="flex items-start justify-between">
            <span className="h-1.5 w-1.5 bg-[#141414]" />
            <span className="text-right font-mono text-[10px] font-bold uppercase leading-tight">
              NEW
              <br />
              USER
            </span>
          </div>
          <span className="text-right font-mono text-xs font-bold">
            &gt;&gt;&gt;
          </span>
        </Link>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-8 text-xs text-[#888880] lg:col-span-4">
          <p className="max-w-xs leading-relaxed">
            Masuk untuk melanjutkan progress room CTF, mengumpulkan poin XP,
            dan membuka pembahasan write-up.
          </p>
          <div className="space-y-1.5 font-mono text-[11px] text-[#a8a8a0]">
            <p className="uppercase text-[#686860]">[DEMO ACCOUNTS]</p>
            <p>· mahasiswa@cyberlab.local / user123</p>
            <p>· admin@cyberlab.local / admin123</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 lg:col-span-8">
          {error && (
            <div className="border-l-2 border-rose-500 bg-[#261518] px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-[#888880]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="[Enter your email]"
              className="mt-2 w-full border-b border-[#3a3a36] bg-transparent pb-3 text-lg text-[#f2f1eb] placeholder-[#5e5e58] outline-none focus:border-[#d4ff2b]"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-[#888880]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="[Enter your password]"
              className="mt-2 w-full border-b border-[#3a3a36] bg-transparent pb-3 text-lg text-[#f2f1eb] placeholder-[#5e5e58] outline-none focus:border-[#d4ff2b]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#f2f1eb] py-3.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#141414] transition hover:bg-[#d4ff2b] disabled:opacity-40"
          >
            {loading ? 'Signing in...' : 'Submit'}
          </button>

          <p className="text-xs text-[#888880]">
            Belum punya akun?{' '}
            <Link href="/register" className="text-[#d4ff2b] hover:underline">
              Buat akun baru
            </Link>
          </p>
        </form>
      </div>
      </div>
    </div>
  );
}
