/**
 * Simple in-memory rate limiter for Vercel serverless functions.
 * NOTE: This is per-instance — for multi-instance deployments use Vercel KV.
 * Sufficient for low-traffic MVP; swap for KV-backed version when needed.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const store = new Map<string, Bucket>();

// Cleanup old buckets every 5 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of store.entries()) {
    if (bucket.resetAt < now) store.delete(key);
  }
}, 5 * 60 * 1000);

/**
 * Returns true if the key is rate-limited (over limit).
 * @param key     Unique key (e.g. `endpoint:ip`)
 * @param limit   Max requests allowed in the window
 * @param windowMs Window size in milliseconds
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = store.get(key);

  if (!bucket || bucket.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  bucket.count++;
  if (bucket.count > limit) return true;
  return false;
}

/**
 * Returns remaining requests and reset time for a key (for headers).
 */
export function rateLimitStatus(key: string, limit: number): { remaining: number; resetAt: number } {
  const bucket = store.get(key);
  if (!bucket || bucket.resetAt < Date.now()) {
    return { remaining: limit, resetAt: Date.now() };
  }
  return { remaining: Math.max(0, limit - bucket.count), resetAt: bucket.resetAt };
}
