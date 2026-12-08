'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Plus, Power, Trash2 } from 'lucide-react';
import { DifficultyBadge } from '@/components/DifficultyBadge';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  _count: { challenges: number; modules: number };
}

interface ChallengeItem {
  id: string;
  title: string;
  slug: string;
  difficulty: string;
  points: number;
  isActive: boolean;
  category: { id: string; name: string };
  _count: { solves: number; submissions: number };
}

export function AdminChallengesClient({
  categories,
  challenges,
}: {
  categories: CategoryItem[];
  challenges: ChallengeItem[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // New Category state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // New Challenge state
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('EASY');
  const [points, setPoints] = useState(100);
  const [flag, setFlag] = useState('');
  const [hintsText, setHintsText] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [labUrl, setLabUrl] = useState('');
  const [writeup, setWriteup] = useState('');
  const [saving, setSaving] = useState(false);

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: catName, description: catDesc }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || 'Gagal menambah kategori.');
      return;
    }
    setCatName('');
    setCatDesc('');
    setMessage('Kategori berhasil ditambahkan.');
    router.refresh();
  }

  async function deleteCategory(id: string) {
    if (!confirm('Hapus kategori ini beserta challenge di dalamnya?')) return;
    const res = await fetch(`/api/admin/categories?id=${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setMessage('Kategori dihapus.');
      router.refresh();
    }
  }

  async function createChallenge(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const hints = hintsText
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean);

      const res = await fetch('/api/admin/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId,
          title,
          description,
          difficulty,
          points: Number(points),
          flag,
          hints,
          attachmentUrl,
          labUrl,
          writeup,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Gagal menambah challenge.');
        return;
      }
      setTitle('');
      setDescription('');
      setFlag('');
      setHintsText('');
      setAttachmentUrl('');
      setLabUrl('');
      setWriteup('');
      setMessage('Challenge baru berhasil dibuat!');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function toggleChallenge(ch: ChallengeItem) {
    await fetch('/api/admin/challenges', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: ch.id, isActive: !ch.isActive }),
    });
    router.refresh();
  }

  async function deleteChallenge(id: string) {
    if (!confirm('Hapus challenge ini secara permanen?')) return;
    await fetch(`/api/admin/challenges?id=${id}`, { method: 'DELETE' });
    setMessage('Challenge berhasil dihapus.');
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

      {/* Forms Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Add Category */}
        <form
          onSubmit={createCategory}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <h2 className="text-base font-semibold text-white">
            Tambah Kategori Baru
          </h2>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Nama Kategori
            </label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Misal: Reverse Engineering"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Deskripsi
            </label>
            <textarea
              required
              rows={3}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Deskripsi singkat bidang kategori..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-800 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-slate-700"
          >
            <Plus className="h-4 w-4" />
            Simpan Kategori
          </button>

          <div className="border-t border-slate-800 pt-4">
            <p className="mb-2 text-xs font-medium text-slate-400">
              Kategori Saat Ini ({categories.length})
            </p>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li
                  key={cat.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-medium text-white">{cat.name}</span>
                    <span className="ml-2 text-slate-500">
                      ({cat._count.challenges} soal)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    className="text-slate-500 hover:text-rose-400"
                    title="Hapus kategori"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </form>

        {/* Add Challenge */}
        <form
          onSubmit={createChallenge}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-2"
        >
          <h2 className="text-base font-semibold text-white">
            Buat Challenge CTF Baru
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Judul Challenge
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Analisis Header Rahasia"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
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
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Tingkat Kesulitan
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              >
                <option value="EASY">Mudah</option>
                <option value="MEDIUM">Menengah</option>
                <option value="HARD">Sulit</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Poin (XP)
              </label>
              <input
                type="number"
                min={10}
                step={5}
                required
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Flag Asli (otomatis di-hash SHA-256)
              </label>
              <input
                type="text"
                required
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                placeholder="CYBERLAB{contoh_flag}"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-emerald-300 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Deskripsi Soal
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan skenario challenge, ciphertext, atau instruksi untuk peserta..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                URL File Lampiran (opsional)
              </label>
              <input
                type="text"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                placeholder="/challenges/nama-file.txt"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                URL Lab Target / Container (opsional)
              </label>
              <input
                type="text"
                value={labUrl}
                onChange={(e) => setLabUrl(e.target.value)}
                placeholder="/api/ctf-lab/... atau http://127.0.0.1:3001"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Hint (pisahkan tiap hint dengan baris baru)
              </label>
              <textarea
                rows={2}
                value={hintsText}
                onChange={(e) => setHintsText(e.target.value)}
                placeholder="Hint pertama&#10;Hint kedua"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Pembahasan / Write-up (terbuka setelah solve)
              </label>
              <textarea
                rows={2}
                value={writeup}
                onChange={(e) => setWriteup(e.target.value)}
                placeholder="Penjelasan solusi dan cara mitigasi..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Menyimpan...' : 'Tambah Challenge'}
          </button>
        </form>
      </div>

      {/* Challenges Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="text-base font-semibold text-white">
            Semua Challenge ({challenges.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-xs uppercase text-slate-400">
                <th className="px-5 py-3">Judul</th>
                <th className="px-5 py-3">Kategori</th>
                <th className="px-5 py-3">Kesulitan</th>
                <th className="px-5 py-3">Poin</th>
                <th className="px-5 py-3">Solve</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {challenges.map((ch) => (
                <tr key={ch.id} className="hover:bg-slate-800/30">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-white">{ch.title}</p>
                    <p className="font-mono text-xs text-slate-500">{ch.slug}</p>
                  </td>
                  <td className="px-5 py-3.5 text-cyan-400">
                    {ch.category.name}
                  </td>
                  <td className="px-5 py-3.5">
                    <DifficultyBadge difficulty={ch.difficulty} />
                  </td>
                  <td className="px-5 py-3.5 font-mono text-emerald-400">
                    {ch.points}
                  </td>
                  <td className="px-5 py-3.5 text-slate-300">
                    {ch._count.solves}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        ch.isActive
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {ch.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleChallenge(ch)}
                        className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-amber-500/50 hover:text-amber-300"
                        title={ch.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      >
                        <Power className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteChallenge(ch.id)}
                        className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-rose-500/50 hover:text-rose-400"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
