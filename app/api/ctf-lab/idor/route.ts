import { NextResponse } from 'next/server';

const NOTES: Record<string, { id: number; owner: string; title: string; body: string }> = {
  '1': {
    id: 1,
    owner: 'student',
    title: 'Catatan Kuliah Minggu 1',
    body: 'Jangan lupa pelajari konsep HTTP request, response, dan kontrol akses server-side.',
  },
  '2': {
    id: 2,
    owner: 'student',
    title: 'Daftar Tugas Workshop',
    body: '1. Rancang ERD, 2. Buat API autentikasi, 3. Uji validasi flag.',
  },
  '42': {
    id: 42,
    owner: 'administrator',
    title: 'Catatan Rahasia Administrator',
    body: 'Selamat! Kamu menemukan celah IDOR karena endpoint ini tidak memeriksa kepemilikan data. Flag: CYBERLAB{id0r_b4s1c_acc3ss_c0ntr0l}',
  },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') ?? '1';
  const note = NOTES[id];

  if (!note) {
    return NextResponse.json(
      {
        error: `Catatan dengan id=${id} tidak ditemukan.`,
        hint: 'Coba periksa parameter id pada rentang 1 sampai 50.',
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    lab: 'CyberLab Papertrail Notes (IDOR Demo)',
    note,
  });
}
