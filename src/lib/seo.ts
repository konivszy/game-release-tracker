import type { BreadcrumbList, Graph, ItemList, Organization, VideoGame, WebPage, WebSite, WithContext } from "schema-dts";
import { PLATFORM_FAMILIES } from "@/lib/platforms";
import { absoluteUrl, SITE } from "@/lib/site";
import type { GameDetail, GameSummary } from "@/lib/types";

/**
 * JSON-LD builders. Entities get stable @id values so the site, its pages and
 * each game form one graph that search engines and AI assistants can follow.
 */

export const ORG_ID = absoluteUrl("/#organization");
export const WEBSITE_ID = absoluteUrl("/#website");

const platformName = (slug: string) => PLATFORM_FAMILIES.find((p) => p.slug === slug)?.name ?? slug;

/** Escapes "<" so a value can't close the script tag (see Next.js JSON-LD guide). */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function siteJsonLd(): Graph {
  const organization: Organization = { "@type": "Organization", "@id": ORG_ID, name: SITE.name, url: SITE.url };
  const website: WebSite = {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE.name,
    description: SITE.description,
    url: SITE.url,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
  };
  return { "@context": "https://schema.org", "@graph": [organization, website] };
}

/** First paragraph, cut at a word boundary: used for meta descriptions and JSON-LD. */
export function summarise(text: string, max = 160): string {
  const first = text.split(/\n+/).find((p) => p.trim()) ?? "";
  if (first.length <= max) return first.trim();
  const cut = first.slice(0, max - 1);
  // Drop the last word only if the cut landed in the middle of it.
  const wholeWords = /\s/.test(first.charAt(max - 1)) ? cut : cut.replace(/\s+\S*$/, "");
  return `${wholeWords.trimEnd()}…`;
}

/** One @graph per game page: the VideoGame, the WebPage about it and the breadcrumb trail. */
export function gameJsonLd(game: GameDetail): Graph {
  const url = absoluteUrl(`/games/${game.slug}`);
  const videoGame: VideoGame = {
    "@type": "VideoGame",
    "@id": `${url}#game`,
    name: game.name,
    url,
    description: summarise(game.description, 300) || undefined,
    image: game.image ? absoluteUrl(game.image) : undefined,
    genre: game.genres.map((g) => g.name),
    gamePlatform: game.platforms.map(platformName),
    datePublished: game.released && !game.tba ? game.released : undefined,
    author: game.developers.map((d) => ({ "@type": "Organization" as const, name: d.name })),
    publisher: game.publishers.map((p) => ({ "@type": "Organization" as const, name: p.name })),
    sameAs: [game.website, ...game.stores.map((s) => s.url)].filter((u): u is string => Boolean(u)),
  };
  const page: WebPage = {
    "@type": "WebPage",
    "@id": url,
    url,
    name: `${game.name} release date`,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": `${url}#game` },
    breadcrumb: { "@id": `${url}#breadcrumb` },
  };
  const breadcrumbs: BreadcrumbList = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Upcoming games", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: game.name, item: url },
    ],
  };
  return { "@context": "https://schema.org", "@graph": [videoGame, page, breadcrumbs] };
}

export function upcomingListJsonLd(games: GameSummary[], path: string, name: string): WithContext<ItemList> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": absoluteUrl(`${path}#list`),
    name,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: games.length,
    itemListElement: games.map((g, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(`/games/${g.slug}`),
      name: g.name,
    })),
  };
}
