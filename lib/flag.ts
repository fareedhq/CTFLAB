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
