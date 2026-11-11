import { cookies } from 'next/headers';
import { randomUUID } from 'node:crypto';
import { decode, encode, secret } from './security.mjs';
export type Session = { id: string; solved: string[]; exp: number };
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get('cyberlab_demo')?.value;
  const data = token ? decode(token, secret()) : null;
  return data &&
    typeof data.id === 'string' &&
    Array.isArray(data.solved) &&
    data.solved.every((x: unknown) => typeof x === 'string')
    ? data
    : null;
}
export function newSession(): Session {
  return { id: randomUUID(), solved: [], exp: Date.now() + 7 * 86400000 };
}
export async function saveSession(data: Session) {
  (await cookies()).set('cyberlab_demo', encode(data, secret()), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.max(0, Math.floor((data.exp - Date.now()) / 1000)),
  });
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    const url = new URL(origin);
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      url.host === request.headers.get('host')
    );
  } catch {
    return false;
  }
}
