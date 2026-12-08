import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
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
    <div className="mx-auto max-w-[1280px] space-y-6 px-6 py-10 sm:px-10">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Dashboard Admin
      </Link>

      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
          Manajemen Challenge
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">
          Kelola Kategori &amp; Challenge CTF
        </h1>
      </div>

      <AdminChallengesClient categories={categories} challenges={challenges} />
    </div>
  );
}
