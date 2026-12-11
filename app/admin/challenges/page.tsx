import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookOpen, Flag, LayoutDashboard, Shield } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminChallengesClient } from '@/components/admin/AdminChallengesClient';

export const dynamic = 'force-dynamic';

export default async function AdminChallengesPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/dashboard');

  const [categories, challenges] = await Promise.all([
    prisma.category.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: { select: { challenges: true, modules: true } },
      },
    }),
    prisma.challenge.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        difficulty: true,
        points: true,
        isActive: true,
        category: { select: { id: true, name: true } },
        _count: { select: { solves: true, submissions: true } },
      },
    }),
  ]);

  return (
    <div className="min-h-[calc(100vh-60px)] bg-canvas pb-12">
      {/* Admin Navy Header Bar */}
      <div className="border-b border-navy-light bg-navy text-white">
        <div className="thm-container pt-6">
          <div className="pb-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#88cc14]">
              <Shield className="h-3.5 w-3.5" />
              Manajemen Challenge
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Kelola Kategori &amp; Challenge CTF
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Tambah kategori, buat room tantangan baru, atau ubah status aktif
              challenge.
            </p>
          </div>

          <nav className="flex gap-1 overflow-x-auto border-t border-white/10">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] border-transparent px-3.5 py-3 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              <LayoutDashboard className="h-4 w-4" />
              Ringkasan
            </Link>
            <Link
              href="/admin/challenges"
              className="inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] border-[#88cc14] px-3.5 py-3 text-sm font-semibold text-white"
            >
              <Flag className="h-4 w-4 text-[#88cc14]" />
              Kategori &amp; Room
            </Link>
            <Link
              href="/admin/content"
              className="inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] border-transparent px-3.5 py-3 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              <BookOpen className="h-4 w-4" />
              Materi
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="thm-container py-7">
        <AdminChallengesClient
          categories={categories}
          challenges={challenges}
        />
      </div>
    </div>
  );
}
