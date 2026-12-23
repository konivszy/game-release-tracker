import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("allows up to the limit inside the window, then blocks with Retry-After", () => {
    const allow = createRateLimiter({ limit: 3, windowMs: 60_000 });
    expect([0, 1, 2].map((t) => allow("ip", t).ok)).toEqual([true, true, true]);
    expect(allow("ip", 10_000)).toEqual({ ok: false, retryAfterS: 50 });
  });

  it("frees slots as old requests leave the window and counts clients separately", () => {
    const allow = createRateLimiter({ limit: 1, windowMs: 1000 });
    expect(allow("a", 0).ok).toBe(true);
    expect(allow("b", 0).ok).toBe(true);
    expect(allow("a", 500).ok).toBe(false);
    expect(allow("a", 1000).ok).toBe(true);
  });
});
