import type { NextRequest } from "next/server";
import { searchGames } from "@/lib/games";
import { createRateLimiter } from "@/lib/rate-limit";
import { normaliseQuery } from "@/lib/search";

const allow = createRateLimiter({ limit: 30, windowMs: 60_000 });

/** Suggestions for the search box: GET /api/search?q=hollow → up to 6 games. */
export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = allow(ip);
  if (!limit.ok) {
    return Response.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(limit.retryAfterS) } });
  }

  const query = normaliseQuery(request.nextUrl.searchParams.get("q"));
  if (!query) {
    return Response.json({ error: "Query must be 2 to 60 characters" }, { status: 400 });
  }

  try {
    const games = await searchGames(query);
    const results = games.slice(0, 6).map(({ slug, name, released, tba }) => ({ slug, name, released, tba }));
    return Response.json(
      { results },
      // Shared caches (CDN) may keep identical searches for an hour.
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch {
    return Response.json({ error: "Search is unavailable right now" }, { status: 502 });
  }
}
