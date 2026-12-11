'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';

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
    <div className="space-y-6">
      {message && (
        <div className="flex items-center gap-2.5 rounded-lg border border-[#c6e595] bg-[#f4faeb] px-4 py-3 text-sm font-medium text-[#3a6b00]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4f8a00]" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-thm-red" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={createModule} className="thm-card space-y-4 p-6">
        <div className="border-b border-border pb-3">
          <h2 className="text-base font-bold text-ink">
            Tambah Modul Materi Baru
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Kategori</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="input"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Judul Materi</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Pengantar Validasi Input Web"
              className="input"
            />
          </div>
          <div>
            <label className="label">Urutan</label>
            <input
              type="number"
              min={1}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="input font-mono"
            />
          </div>
        </div>

        <div>
          <label className="label">Ringkasan</label>
          <input
            type="text"
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Ringkasan singkat isi materi..."
            className="input"
          />
        </div>

        <div>
          <label className="label">Konten Lengkap</label>
          <textarea
            required
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tuliskan materi pembelajaran terstruktur..."
            className="input"
          />
        </div>

        <button type="submit" className="btn-primary">
          <Plus className="h-4 w-4" />
          Simpan Materi
        </button>
      </form>

      <div className="thm-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border bg-subtle px-5 py-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink">
            Daftar Materi Pembelajaran
          </h2>
          <span className="rounded border border-border bg-white px-2 py-0.5 text-xs font-medium text-muted">
            {modules.length} modul
          </span>
        </div>
        <div className="divide-y divide-border">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-subtle/70 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded border border-border bg-subtle px-2 py-0.5 text-xs font-medium text-body">
                    {mod.category.name}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    Urutan #{mod.order}
                  </span>
                </div>
                <p className="mt-1.5 font-semibold text-ink">{mod.title}</p>
                <p className="mt-0.5 text-xs text-muted">{mod.summary}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublished(mod)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    mod.isPublished
                      ? 'border-[#c6e595] bg-[#f4faeb] text-[#3a6b00] hover:bg-[#eaf6d8]'
                      : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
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
                  className="rounded-md border border-border bg-white p-1.5 text-muted transition hover:border-red-300 hover:bg-red-50 hover:text-thm-red"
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
