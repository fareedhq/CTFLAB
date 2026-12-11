import crypto from 'node:crypto';

export function hashFlag(flag: string): string {
  return crypto.createHash('sha256').update(flag.trim()).digest('hex');
}

export function verifyFlag(input: string, storedHash: string): boolean {
  const candidate = hashFlag(input);
  const a = Buffer.from(candidate, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Normalisasi jawaban pertanyaan task (gaya TryHackMe):
 * tidak peka huruf besar/kecil dan spasi berlebih diabaikan.
 */
export function normalizeAnswer(answer: string): string {
  return answer.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function hashAnswer(answer: string): string {
  return crypto
    .createHash('sha256')
    .update(normalizeAnswer(answer))
    .digest('hex');
}

export function verifyAnswer(input: string, storedHash: string): boolean {
  const a = Buffer.from(hashAnswer(input), 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Simple in-memory rate limiter for flag submissions (per user + challenge)
const submissionBuckets = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 15;

export function checkSubmissionRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const timestamps = (submissionBuckets.get(key) ?? []).filter(
    (ts) => now - ts < WINDOW_MS
  );

  if (timestamps.length >= MAX_ATTEMPTS) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    );
    submissionBuckets.set(key, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  submissionBuckets.set(key, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}
