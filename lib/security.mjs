import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
const developmentSecret = randomBytes(32).toString('hex');
export function secret(kind = 'session') {
  const value = process.env[kind === 'lab' ? 'LAB_SHARED_SECRET' : 'SESSION_SECRET'];
  if (value && value.length >= 32) return value;
  if (process.env.NODE_ENV === 'production')
    throw new Error('Configure strong session and lab secrets.');
  return kind === 'lab'
    ? 'local-demo-only-do-not-use-in-production-2026'
    : developmentSecret;
}
export function sign(value, key) {
  return createHmac('sha256', key).update(value).digest('base64url');
}
export function equal(a, b) {
  return (
    typeof a === 'string' &&
    typeof b === 'string' &&
    Buffer.byteLength(a) === Buffer.byteLength(b) &&
    timingSafeEqual(Buffer.from(a), Buffer.from(b))
  );
}
export function encode(data, key) {
  const body = Buffer.from(JSON.stringify(data)).toString('base64url');
  return `${body}.${sign(body, key)}`;
}
export function decode(token, key) {
  try {
    const [body, signature, extra] = token.split('.');
    if (extra || !equal(sign(body, key), signature)) return null;
    const data = JSON.parse(Buffer.from(body, 'base64url').toString());
    return typeof data.exp === 'number' && data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}
export function flagFor(id, key, room = 'catatan-yang-bocor') {
  const prefix = room === 'notes' || room === 'catatan-yang-bocor' ? 'notes' : room;
  return `CYBERLAB{${sign(`${prefix}:${id}`, key).slice(0, 24)}}`;
}
export function award(solved, room) {
  return [...new Set([...solved, room])];
}
