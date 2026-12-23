import { z } from "zod";
import type { Screenshot } from "@/lib/types";

/**
 * Screenshots from Steam's public store API. RAWG has only a handful per game,
 * while the Steam page of a PC release usually has many more. Used only when a
 * game has a Steam store link; otherwise, or on any failure, the RAWG set stays.
 */

const APPDETAILS_URL = "https://store.steampowered.com/api/appdetails";
const TIMEOUT_MS = 8_000;
const MAX_SCREENSHOTS = 12;
/** Steam serves store screenshots from these hosts. next.config.ts allows the same ones for next/image. */
const IMAGE_HOSTS = ["shared.akamai.steamstatic.com", "shared.steamstatic.com"];

const appDetails = z.record(
  z.string(),
  z.object({
    success: z.boolean(),
    data: z
      .object({
        screenshots: z.array(z.object({ path_full: z.string().optional() })).optional(),
      })
      .optional(),
  }),
);

/** Steam app id from a store link such as https://store.steampowered.com/app/2769570/Fable/. */
export function steamAppId(storeUrl: string | null | undefined): string | null {
  if (!storeUrl) return null;
  try {
    const url = new URL(storeUrl);
    if (url.protocol !== "https:" || url.hostname !== "store.steampowered.com") return null;
    const match = /^\/app\/(\d+)(?:\/|$)/.exec(url.pathname);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function safeSteamImage(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && IMAGE_HOSTS.includes(url.hostname) ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Maps an appdetails response to screenshots. Anything malformed or off the Steam image hosts is dropped. */
export function toSteamScreenshots(body: unknown, appId: string): Screenshot[] {
  const parsed = appDetails.safeParse(body);
  if (!parsed.success) return [];
  const entry = parsed.data[appId];
  if (!entry?.success) return [];

  return (entry.data?.screenshots ?? []).flatMap((s, i) => {
    const url = safeSteamImage(s.path_full);
    // Steam's full-size screenshots are 1920x1080.
    return url ? [{ id: i, url, width: 1920, height: 1080 }] : [];
  }).slice(0, MAX_SCREENSHOTS);
}

/** Returns an empty list on any network or response error, so the page falls back to RAWG. */
export async function fetchSteamScreenshots(appId: string): Promise<Screenshot[]> {
  try {
    const url = new URL(APPDETAILS_URL);
    url.searchParams.set("appids", appId);
    url.searchParams.set("filters", "screenshots");
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "application/json" } });
    if (!res.ok) return [];
    return toSteamScreenshots(await res.json(), appId);
  } catch {
    return [];
  }
}
