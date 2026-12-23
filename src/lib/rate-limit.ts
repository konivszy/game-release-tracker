/**
 * Sliding-window limiter for the search API. In-memory, so on serverless
 * hosting each instance counts separately: it stops a single client from
 * draining the RAWG quota, it is not a distributed limiter.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();

  return function allow(key: string, now = Date.now()): { ok: boolean; retryAfterS: number } {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return { ok: false, retryAfterS: Math.ceil((windowMs - (now - recent[0])) / 1000) };
    }
    recent.push(now);
    hits.set(key, recent);
    // Keep memory bounded: drop idle clients now and then.
    if (hits.size > 5000) {
      for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
    }
    return { ok: true, retryAfterS: 0 };
  };
}
