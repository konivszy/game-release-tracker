import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { addDays, toIsoDate } from "@/lib/dates";
import { findPlatform, type PlatformSlug } from "@/lib/platforms";
import { hasRawgKey, rawgGet, rawgGetJson } from "@/lib/rawg/client";
import { fixtureGames } from "@/lib/rawg/fixtures";
import { sortByReleaseDate, toGameDetail, toGameSummary } from "@/lib/rawg/mappers";
import { rawgGameDetail, rawgGameList, rawgMovies, rawgRedirect, rawgScreenshots, rawgStores } from "@/lib/rawg/schema";
import { fetchSteamScreenshots, steamAppId } from "@/lib/steam";
import type { GameDetail, GamePage, GameSummary } from "@/lib/types";

/**
 * Data access for pages. Every function is cached with `use cache`, so results
 * become part of the prerendered static shell and RAWG is called a few times an
 * hour, not once per visitor (the free tier allows 20,000 requests a month).
 */

const UPCOMING_LIMIT = 40;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,150}$/;

function toSummary(g: GameDetail): GameSummary {
  const { id, slug, name, released, tba, image, platforms, genres, added } = g;
  return { id, slug, name, released, tba, image, platforms, genres, added };
}

/** The most anticipated games of the next 12 months, in release order. */
export async function getUpcomingGames(platform?: PlatformSlug): Promise<GamePage> {
  "use cache";
  cacheLife("hours");
  cacheTag("upcoming");

  const now = new Date();
  if (!hasRawgKey()) {
    const games = fixtureGames(now)
      .filter((g) => !platform || g.platforms.includes(platform))
      .map(toSummary);
    return { games: sortByReleaseDate(games), total: games.length };
  }

  const data = await rawgGet(
    "/games",
    {
      dates: `${toIsoDate(now)},${toIsoDate(addDays(now, 365))}`,
      ordering: "-added",
      page_size: UPCOMING_LIMIT,
      parent_platforms: platform ? findPlatform(platform)?.rawgId : undefined,
    },
    rawgGameList,
  );
  const games = (data?.results ?? []).map(toGameSummary);
  return { games: sortByReleaseDate(games), total: data?.count ?? 0 };
}

export type GameLookup = { kind: "game"; game: GameDetail } | { kind: "redirect"; slug: string } | { kind: "missing" };

export async function getGame(slug: string): Promise<GameLookup> {
  "use cache";
  cacheLife("hours");
  cacheTag(`game:${slug}`);

  if (!SLUG_PATTERN.test(slug)) return { kind: "missing" };

  if (!hasRawgKey()) {
    const game = fixtureGames(new Date()).find((g) => g.slug === slug);
    return game ? { kind: "game", game } : { kind: "missing" };
  }

  const body = await rawgGetJson(`/games/${slug}`);
  if (body === null) return { kind: "missing" };
  const redirect = rawgRedirect.safeParse(body);
  if (redirect.success) return { kind: "redirect", slug: redirect.data.slug };
  const detail = rawgGameDetail.safeParse(body);
  if (!detail.success) return { kind: "missing" };

  const id = detail.data.id;
  const [screenshots, movies, stores] = await Promise.all([
    rawgGet(`/games/${id}/screenshots`, { page_size: 12 }, rawgScreenshots),
    rawgGet(`/games/${id}/movies`, {}, rawgMovies),
    rawgGet(`/games/${id}/stores`, {}, rawgStores),
  ]);
  const game = toGameDetail(detail.data, screenshots?.results ?? [], movies?.results ?? [], stores?.results ?? []);
  const steamId = steamAppId((stores?.results ?? []).find((s) => s.store_id === 1)?.url);
  const steamScreenshots = steamId ? await fetchSteamScreenshots(steamId) : [];
  return {
    kind: "game",
    game: steamScreenshots.length > 0 ? { ...game, screenshots: steamScreenshots } : game,
  };
}

/** Expects a query already passed through normaliseQuery (src/lib/search.ts). */
export async function searchGames(query: string): Promise<GameSummary[]> {
  "use cache";
  cacheLife("hours");

  if (!hasRawgKey()) {
    return fixtureGames(new Date())
      .filter((g) => g.name.toLowerCase().includes(query))
      .map(toSummary);
  }

  const data = await rawgGet("/games", { search: query, search_precise: "true", page_size: 8 }, rawgGameList);
  return (data?.results ?? []).map(toGameSummary);
}

/** True when pages are rendered from demo data; shown as a notice in the UI. */
export async function isDemoData() {
  return !hasRawgKey();
}
