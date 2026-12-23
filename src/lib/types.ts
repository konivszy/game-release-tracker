import type { PlatformSlug } from "@/lib/platforms";

/** Domain types. Components depend on these, never on raw RAWG responses. */

export type Named = { slug: string; name: string };

export type GameSummary = {
  id: number;
  slug: string;
  name: string;
  /** ISO date (YYYY-MM-DD) or null when unknown. */
  released: string | null;
  /** True when the publisher hasn't announced a date. */
  tba: boolean;
  image: string | null;
  platforms: PlatformSlug[];
  genres: Named[];
  /** How many RAWG users added the game to a list: our "anticipation" signal. */
  added: number;
};

export type Screenshot = { id: number; url: string; width: number; height: number };

export type Trailer = { name: string; poster: string; src480: string | null; srcMax: string };

export type StoreLink = { slug: string; name: string; url: string };

export type GameDetail = GameSummary & {
  description: string;
  website: string | null;
  developers: Named[];
  publishers: Named[];
  esrb: string | null;
  metacritic: number | null;
  screenshots: Screenshot[];
  trailer: Trailer | null;
  stores: StoreLink[];
};

export type GamePage = { games: GameSummary[]; total: number };
