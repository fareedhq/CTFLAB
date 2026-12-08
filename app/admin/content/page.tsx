import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminContentClient } from '@/components/admin/AdminContentClient';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/dashboard');

  const [categories, modules] = await Promise.all([
    prisma.category.findMany({
      orderBy: { order: 'asc' },
      select: { id: true, name: true },
    }),
    prisma.learningModule.findMany({
      orderBy: [{ category: { order: 'asc' } }, { order: 'asc' }],
      include: { category: { select: { id: true, name: true } } },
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
          Manajemen Konten
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">
          Kelola Materi Pembelajaran
        </h1>
      </div>

      <AdminContentClient categories={categories} modules={modules} />
    </div>
  );
}
