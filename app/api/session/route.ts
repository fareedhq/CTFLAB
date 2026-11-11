import { getSession, newSession, saveSession, sameOrigin } from '@/lib/session';
export async function GET() {
  const session = await getSession();
  return Response.json(
    { started: !!session, solved: session?.solved ?? [] },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Permintaan tidak diizinkan.' }, { status: 403 });
  const session = (await getSession()) ?? newSession();
  await saveSession(session);
  return Response.json({ started: true, solved: session.solved });
}
