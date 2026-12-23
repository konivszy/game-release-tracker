import { toPlatformSlugs } from "@/lib/platforms";
import { toStoreLink } from "@/lib/stores";
import type { GameDetail, GameSummary, Screenshot, Trailer } from "@/lib/types";
import type { RawgGame, RawgGameDetail, RawgMovie, RawgScreenshot, RawgStore } from "@/lib/rawg/schema";

/** Images go through next/image, which only accepts the configured host. */
const IMAGE_HOST = "media.rawg.io";
/** Trailer files RAWG links to are served by Steam's CDN; the CSP allows only these. */
const VIDEO_HOSTS = ["steamcdn-a.akamaihd.net", "cdn.akamai.steamstatic.com", "video.akamai.steamstatic.com"];

/** RAWG's /games/{id}/stores returns numeric store ids. */
const STORE_SLUGS: Record<number, string> = {
  1: "steam",
  2: "xbox-store",
  3: "playstation-store",
  4: "apple-appstore",
  5: "gog",
  6: "nintendo",
  7: "xbox360",
  8: "google-play",
  9: "itch",
  11: "epic-games",
};

function httpsOnHost(raw: string | null | undefined, hosts: string[]): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && hosts.includes(url.hostname) ? url.toString() : null;
  } catch {
    return null;
  }
}

export function safeImageUrl(raw: string | null | undefined) {
  return httpsOnHost(raw, [IMAGE_HOST]);
}

export function toGameSummary(g: RawgGame): GameSummary {
  return {
    id: g.id,
    slug: g.slug,
    name: g.name,
    released: g.released ?? null,
    tba: g.tba ?? false,
    image: safeImageUrl(g.background_image),
    platforms: toPlatformSlugs((g.parent_platforms ?? []).map((p) => p.platform.slug)),
    genres: (g.genres ?? []).map(({ slug, name }) => ({ slug, name })),
    added: g.added ?? 0,
  };
}

export function toScreenshots(items: RawgScreenshot[], limit = 8): Screenshot[] {
  return items
    .filter((s) => !s.is_deleted)
    .flatMap((s) => {
      const url = safeImageUrl(s.image);
      return url ? [{ id: s.id, url, width: s.width ?? 1280, height: s.height ?? 720 }] : [];
    })
    .slice(0, limit);
}

export function toTrailer(movies: RawgMovie[]): Trailer | null {
  for (const m of movies) {
    const srcMax = httpsOnHost(m.data.max, VIDEO_HOSTS);
    const poster = safeImageUrl(m.preview);
    if (srcMax && poster) {
      return { name: m.name ?? "Trailer", poster, srcMax, src480: httpsOnHost(m.data["480"], VIDEO_HOSTS) };
    }
  }
  return null;
}

export function toStoreLinks(stores: RawgStore[]) {
  return stores.flatMap((s) => {
    const slug = STORE_SLUGS[s.store_id];
    const link = slug ? toStoreLink(slug, s.url) : null;
    return link ? [link] : [];
  });
}

/** Plain text from RAWG's HTML description: paragraphs and line breaks become newlines, tags go, common entities decode. */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  const ENTITIES: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    mdash: "\u2014", ndash: "\u2013", hellip: "\u2026", lsquo: "\u2018", rsquo: "\u2019", ldquo: "\u201C", rdquo: "\u201D",
  };
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
      if (code[0] === "#") {
        const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(n) ? String.fromCodePoint(n) : match;
      }
      return ENTITIES[code.toLowerCase()] ?? match;
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function toGameDetail(
  d: RawgGameDetail,
  screenshots: RawgScreenshot[],
  movies: RawgMovie[],
  stores: RawgStore[],
): GameDetail {
  let website: string | null = null;
  try {
    website = d.website && new URL(d.website).protocol === "https:" ? d.website : null;
  } catch {
    website = null;
  }
  return {
    ...toGameSummary(d),
    description: (d.description_raw?.trim() || htmlToText(d.description)).trim(),
    website,
    developers: (d.developers ?? []).map(({ slug, name }) => ({ slug, name })),
    publishers: (d.publishers ?? []).map(({ slug, name }) => ({ slug, name })),
    esrb: d.esrb_rating?.name ?? null,
    metacritic: d.metacritic ?? null,
    screenshots: toScreenshots(screenshots),
    trailer: toTrailer(movies),
    stores: toStoreLinks(stores),
  };
}

/** Upcoming lists are fetched by anticipation, then shown in release order (TBA last). */
export function sortByReleaseDate<T extends { released: string | null; tba: boolean; added: number }>(games: T[]): T[] {
  return [...games].sort((a, b) => {
    const ad = a.tba || !a.released ? "9999" : a.released;
    const bd = b.tba || !b.released ? "9999" : b.released;
    return ad === bd ? b.added - a.added : ad.localeCompare(bd);
  });
}
