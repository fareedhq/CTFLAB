import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookOpen, Flag, LayoutDashboard, Shield } from 'lucide-react';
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
    <div className="min-h-[calc(100vh-60px)] bg-canvas pb-12">
      {/* Admin Navy Header Bar */}
      <div className="border-b border-navy-light bg-navy text-white">
        <div className="thm-container pt-6">
          <div className="pb-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#88cc14]">
              <Shield className="h-3.5 w-3.5" />
              Manajemen Konten
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Kelola Materi Pembelajaran
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Susun modul materi pembelajaran dan atur status publikasi untuk
              peserta.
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
              className="inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] border-transparent px-3.5 py-3 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              <Flag className="h-4 w-4" />
              Kategori &amp; Room
            </Link>
            <Link
              href="/admin/content"
              className="inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] border-[#88cc14] px-3.5 py-3 text-sm font-semibold text-white"
            >
              <BookOpen className="h-4 w-4 text-[#88cc14]" />
              Materi
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="thm-container py-7">
        <AdminContentClient categories={categories} modules={modules} />
      </div>
    </div>
  );
}
