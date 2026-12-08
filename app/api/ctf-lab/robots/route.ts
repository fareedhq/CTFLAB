import { NextResponse } from 'next/server';

export async function GET() {
  const text = [
    'User-agent: *',
    'Disallow: /api/ctf-lab/robots/internal-notes-panel',
    '# Catatan developer: jangan tampilkan panel internal ini di hasil pencarian!',
  ].join('\n');

  return new NextResponse(text, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
