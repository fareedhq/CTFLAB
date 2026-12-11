import Link from 'next/link';
import { Compass, LayoutDashboard } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-60px)] items-center justify-center bg-canvas px-4 py-16">
      <div className="thm-card w-full max-w-[440px] p-8 text-center sm:p-10">
        <p className="font-mono text-6xl font-bold tracking-tight text-navy sm:text-7xl">
          404
        </p>
        <h1 className="mt-3 text-xl font-bold text-ink sm:text-2xl">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Room atau halaman yang kamu cari tidak tersedia atau telah
          dipindahkan.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link href="/dashboard" className="btn-primary">
            <LayoutDashboard className="h-4 w-4" />
            Ke Dashboard
          </Link>
          <Link href="/challenges" className="btn-secondary">
            <Compass className="h-4 w-4" />
            Jelajahi Room
          </Link>
        </div>
      </div>
    </div>
  );
}
