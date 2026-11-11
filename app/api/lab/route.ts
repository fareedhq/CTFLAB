import { getSession, sameOrigin } from '@/lib/session';
import { encode, flagFor, secret } from '@/lib/security.mjs';

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Permintaan tidak diizinkan.' }, { status: 403 });
  const session = await getSession();
  if (!session)
    return Response.json({ error: 'Mulai sesi demo terlebih dahulu.' }, { status: 401 });

  let room = 'catatan-yang-bocor';
  try {
    const raw = await request.text();
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.room) room = parsed.room;
    }
  } catch {
    // Ignore JSON parsing errors, fall back to default
  }

  const token = encode({ id: session.id, exp: Date.now() + 30 * 60000 }, secret('lab'));
  const flag = flagFor(session.id, secret('lab'), room);

  if (room === 'catatan-yang-bocor') {
    if (process.env.NODE_ENV === 'production' && process.env.ENABLE_DEMO_LAB !== 'true')
      return Response.json(
        { error: 'Lab belum diaktifkan pada deployment ini. Jalankan demo lokal.' },
        { status: 503 },
      );
    const url = new URL('/notes/1', process.env.LAB_URL || 'http://127.0.0.1:3001');
    url.searchParams.set('ticket', token);
    return Response.json({ url: url.toString(), flag, room });
  }

  return Response.json({
    room,
    flag,
    mode: 'terminal',
  });
}
