'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderPlus,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';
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

      {/* Forms Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Add Category */}
        <form onSubmit={createCategory} className="thm-card space-y-4 p-6">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <FolderPlus className="h-4 w-4 text-navy" />
            <h2 className="text-base font-bold text-ink">
              Tambah Kategori Baru
            </h2>
          </div>

          <div>
            <label className="label">Nama Kategori</label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Misal: Reverse Engineering"
              className="input"
            />
          </div>

          <div>
            <label className="label">Deskripsi</label>
            <textarea
              required
              rows={3}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Deskripsi singkat bidang kategori..."
              className="input"
            />
          </div>

          <button type="submit" className="btn-navy w-full">
            <Plus className="h-4 w-4" />
            Simpan Kategori
          </button>

          <div className="border-t border-border pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
              Kategori Saat Ini ({categories.length})
            </p>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li
                  key={cat.id}
                  className="flex items-center justify-between rounded-md border border-border bg-subtle px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-ink">{cat.name}</span>
                    <span className="ml-2 text-muted">
                      ({cat._count.challenges} soal)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    className="rounded p-1 text-muted transition hover:bg-red-50 hover:text-thm-red"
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
          className="thm-card space-y-4 p-6 lg:col-span-2"
        >
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-bold text-ink">
              Buat Challenge CTF Baru
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Judul Challenge</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Analisis Header Rahasia"
                className="input"
              />
            </div>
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
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Tingkat Kesulitan</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="input"
              >
                <option value="EASY">Mudah</option>
                <option value="MEDIUM">Menengah</option>
                <option value="HARD">Sulit</option>
              </select>
            </div>
            <div>
              <label className="label">Poin (XP)</label>
              <input
                type="number"
                min={10}
                step={5}
                required
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
                className="input font-mono"
              />
            </div>
            <div>
              <label className="label">Flag Asli (SHA-256)</label>
              <input
                type="text"
                required
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                placeholder="CYBERLAB{contoh_flag}"
                className="input font-mono text-thm-green-dark"
              />
            </div>
          </div>

          <div>
            <label className="label">Deskripsi Soal</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan skenario challenge, ciphertext, atau instruksi untuk peserta..."
              className="input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">URL File Lampiran (opsional)</label>
              <input
                type="text"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                placeholder="/challenges/nama-file.txt"
                className="input"
              />
            </div>
            <div>
              <label className="label">
                URL Lab Target / Container (opsional)
              </label>
              <input
                type="text"
                value={labUrl}
                onChange={(e) => setLabUrl(e.target.value)}
                placeholder="/api/ctf-lab/... atau http://127.0.0.1:3001"
                className="input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">
                Hint (pisahkan tiap hint dengan baris baru)
              </label>
              <textarea
                rows={2}
                value={hintsText}
                onChange={(e) => setHintsText(e.target.value)}
                placeholder={'Hint pertama\nHint kedua'}
                className="input"
              />
            </div>
            <div>
              <label className="label">
                Pembahasan / Write-up (terbuka setelah solve)
              </label>
              <textarea
                rows={2}
                value={writeup}
                onChange={(e) => setWriteup(e.target.value)}
                placeholder="Penjelasan solusi dan cara mitigasi..."
                className="input"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            <Plus className="h-4 w-4" />
            {saving ? 'Menyimpan...' : 'Tambah Challenge'}
          </button>
        </form>
      </div>

      {/* Challenges Table */}
      <div className="thm-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border bg-subtle px-5 py-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink">
            Semua Challenge
          </h2>
          <span className="rounded border border-border bg-white px-2 py-0.5 text-xs font-medium text-muted">
            {challenges.length} room
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-subtle text-xs font-semibold uppercase tracking-wide text-muted">
                <th className="px-5 py-2.5">Judul</th>
                <th className="px-5 py-2.5">Kategori</th>
                <th className="px-5 py-2.5">Kesulitan</th>
                <th className="px-5 py-2.5">Poin</th>
                <th className="px-5 py-2.5">Solve</th>
                <th className="px-5 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {challenges.map((ch) => (
                <tr key={ch.id} className="transition hover:bg-subtle/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-ink">{ch.title}</p>
                    <p className="font-mono text-xs text-muted">{ch.slug}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex rounded border border-border bg-subtle px-2 py-0.5 text-xs font-medium text-body">
                      {ch.category.name}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <DifficultyBadge difficulty={ch.difficulty} />
                  </td>
                  <td className="px-5 py-3.5 font-mono font-semibold text-thm-green-dark">
                    {ch.points} XP
                  </td>
                  <td className="px-5 py-3.5 font-mono text-body">
                    {ch._count.solves}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        ch.isActive
                          ? 'border border-[#c6e595] bg-[#f4faeb] text-[#3a6b00]'
                          : 'border border-red-200 bg-red-50 text-red-700'
                      }`}
                    >
                      {ch.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleChallenge(ch)}
                        className="rounded-md border border-border bg-white p-1.5 text-muted transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                        title={ch.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      >
                        <Power className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteChallenge(ch.id)}
                        className="rounded-md border border-border bg-white p-1.5 text-muted transition hover:border-red-300 hover:bg-red-50 hover:text-thm-red"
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
