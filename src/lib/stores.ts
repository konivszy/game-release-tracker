import type { StoreLink } from "@/lib/types";

/**
 * Store links come from a third-party API and end up in href attributes, so
 * each one must point at the store it claims to be (https, known host).
 * Anything else, including javascript: URLs, is dropped.
 */
const STORES: Record<string, { name: string; hosts: string[] }> = {
  steam: { name: "Steam", hosts: ["store.steampowered.com"] },
  "playstation-store": { name: "PlayStation Store", hosts: ["store.playstation.com"] },
  "xbox-store": { name: "Xbox Store", hosts: ["www.xbox.com", "www.microsoft.com", "microsoft.com"] },
  xbox360: { name: "Xbox 360 Store", hosts: ["marketplace.xbox.com"] },
  nintendo: { name: "Nintendo eShop", hosts: ["www.nintendo.com", "nintendo.com"] },
  gog: { name: "GOG", hosts: ["www.gog.com", "gog.com"] },
  "epic-games": { name: "Epic Games Store", hosts: ["store.epicgames.com", "www.epicgames.com"] },
  "apple-appstore": { name: "App Store", hosts: ["apps.apple.com", "itunes.apple.com"] },
  "google-play": { name: "Google Play", hosts: ["play.google.com"] },
  itch: { name: "itch.io", hosts: ["itch.io"] },
};

function hostAllowed(host: string, allowed: string[]) {
  return allowed.some((h) => host === h || host.endsWith(`.${h}`));
}

export function toStoreLink(storeSlug: string, rawUrl: string | null | undefined): StoreLink | null {
  const store = STORES[storeSlug];
  if (!store || !rawUrl) return null;
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !hostAllowed(url.hostname, store.hosts)) return null;
  return { slug: storeSlug, name: store.name, url: url.toString() };
}
