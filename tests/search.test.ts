import { describe, expect, it } from "vitest";
import { normaliseQuery } from "@/lib/search";

describe("normaliseQuery", () => {
  it("trims, collapses spaces and lowercases so equal searches share a cache entry", () => {
    expect(normaliseQuery("  Elder   Ring ")).toBe("elder ring");
  });
  it("rejects queries too short, too long or not strings", () => {
    expect(normaliseQuery("a")).toBeNull();
    expect(normaliseQuery("x".repeat(61))).toBeNull();
    expect(normaliseQuery(undefined)).toBeNull();
    expect(normaliseQuery(["hollow"])).toBeNull();
  });
});
