'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';

interface CategoryOption {
  id: string;
  name: string;
}

interface ModuleItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  order: number;
  isPublished: boolean;
  category: { id: string; name: string };
}

export function AdminContentClient({
  categories,
  modules,
}: {
  categories: CategoryOption[];
  modules: ModuleItem[];
}) {
  const router = useRouter();
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [order, setOrder] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function createModule(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');
    const res = await fetch('/api/admin/modules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categoryId, title, summary, content, order }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || 'Gagal menambah materi.');
      return;
    }
    setTitle('');
    setSummary('');
    setContent('');
    setMessage('Materi pembelajaran berhasil ditambahkan.');
    router.refresh();
  }

  async function togglePublished(mod: ModuleItem) {
    await fetch('/api/admin/modules', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: mod.id, isPublished: !mod.isPublished }),
    });
    router.refresh();
  }

  async function deleteModule(id: string) {
    if (!confirm('Hapus materi pembelajaran ini?')) return;
    await fetch(`/api/admin/modules?id=${id}`, { method: 'DELETE' });
    setMessage('Materi dihapus.');
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {message && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <form
        onSubmit={createModule}
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
      >
        <h2 className="text-base font-semibold text-white">
          Tambah Modul Materi Baru
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Kategori
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Judul Materi
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Pengantar Validasi Input Web"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Urutan</label>
            <input
              type="number"
              min={1}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-slate-400">Ringkasan</label>
          <input
            type="text"
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Ringkasan singkat isi materi..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Konten Lengkap
          </label>
          <textarea
            required
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tuliskan materi pembelajaran terstruktur..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Simpan Materi
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="text-base font-semibold text-white">
            Daftar Materi Pembelajaran ({modules.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-800/70">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-cyan-400">
                    {mod.category.name}
                  </span>
                  <span className="text-xs text-slate-600">·</span>
                  <span className="font-mono text-xs text-slate-500">
                    Urutan #{mod.order}
                  </span>
                </div>
                <p className="mt-1 font-medium text-white">{mod.title}</p>
                <p className="text-xs text-slate-400">{mod.summary}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublished(mod)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    mod.isPublished
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  {mod.isPublished ? (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Publik
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Draft
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteModule(mod.id)}
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:border-rose-500/50 hover:text-rose-400"
                  title="Hapus materi"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
