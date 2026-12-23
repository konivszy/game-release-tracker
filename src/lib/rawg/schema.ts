import { z } from "zod";

/**
 * Runtime schemas for the RAWG responses we use. Lenient on purpose
 * (nullish everywhere the API is known to omit fields), strict on the shape,
 * so an API change fails loudly in one place instead of deep inside a component.
 */

const named = z.object({ slug: z.string(), name: z.string() });

export const rawgGame = z.object({
  id: z.number(),
  slug: z.string(),
  name: z.string(),
  released: z.string().nullish(),
  tba: z.boolean().nullish(),
  background_image: z.string().nullish(),
  parent_platforms: z.array(z.object({ platform: named })).nullish(),
  genres: z.array(named).nullish(),
  added: z.number().nullish(),
});

export const rawgGameList = z.object({
  count: z.number(),
  results: z.array(rawgGame),
});

export const rawgGameDetail = rawgGame.extend({
  description_raw: z.string().nullish(),
  /** HTML version, used when the plain-text one is empty (RAWG leaves it blank for many games). */
  description: z.string().nullish(),
  website: z.string().nullish(),
  developers: z.array(named).nullish(),
  publishers: z.array(named).nullish(),
  esrb_rating: named.nullish(),
  metacritic: z.number().nullish(),
});

/** RAWG answers an outdated slug with this instead of the game. */
export const rawgRedirect = z.object({ redirect: z.literal(true), slug: z.string() });

export const rawgScreenshots = z.object({
  results: z.array(
    z.object({
      id: z.number(),
      image: z.string(),
      width: z.number().nullish(),
      height: z.number().nullish(),
      is_deleted: z.boolean().nullish(),
    }),
  ),
});

export const rawgMovies = z.object({
  results: z.array(
    z.object({
      id: z.number(),
      name: z.string().nullish(),
      preview: z.string().nullish(),
      data: z.object({ "480": z.string().nullish(), max: z.string().nullish() }),
    }),
  ),
});

export const rawgStores = z.object({
  results: z.array(z.object({ store_id: z.number(), url: z.string().nullish() })),
});

export type RawgGame = z.infer<typeof rawgGame>;
export type RawgGameDetail = z.infer<typeof rawgGameDetail>;
export type RawgScreenshot = z.infer<typeof rawgScreenshots>["results"][number];
export type RawgMovie = z.infer<typeof rawgMovies>["results"][number];
export type RawgStore = z.infer<typeof rawgStores>["results"][number];
