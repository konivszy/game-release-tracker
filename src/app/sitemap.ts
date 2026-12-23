import type { MetadataRoute } from "next";
import { getUpcomingGames } from "@/lib/games";
import { PLATFORM_FAMILIES } from "@/lib/platforms";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { games } = await getUpcomingGames();
  return [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    ...PLATFORM_FAMILIES.map((p) => ({ url: absoluteUrl(`/platforms/${p.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...games.map((g) => ({ url: absoluteUrl(`/games/${g.slug}`), changeFrequency: "weekly" as const, priority: 0.6 })),
    { url: absoluteUrl("/about"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
