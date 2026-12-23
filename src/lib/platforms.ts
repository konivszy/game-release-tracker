/**
 * Platform families used for filtering. The ids are RAWG "parent platform" ids,
 * the slugs are our own URL segments (/platforms/pc etc.).
 */
export const PLATFORM_FAMILIES = [
  { slug: "pc", name: "PC", rawgId: 1 },
  { slug: "playstation", name: "PlayStation", rawgId: 2 },
  { slug: "xbox", name: "Xbox", rawgId: 3 },
  { slug: "nintendo", name: "Nintendo Switch", rawgId: 7 },
] as const;

export type PlatformFamily = (typeof PLATFORM_FAMILIES)[number];
export type PlatformSlug = PlatformFamily["slug"];

const BY_RAWG_SLUG: Record<string, PlatformSlug> = {
  pc: "pc",
  playstation: "playstation",
  xbox: "xbox",
  nintendo: "nintendo",
};

export function findPlatform(slug: string): PlatformFamily | undefined {
  return PLATFORM_FAMILIES.find((p) => p.slug === slug);
}

/** Maps RAWG parent platform slugs to our families, dropping ones we don't track (iOS, Android, Linux…). */
export function toPlatformSlugs(rawgParentSlugs: string[]): PlatformSlug[] {
  const out = new Set<PlatformSlug>();
  for (const s of rawgParentSlugs) {
    const mapped = BY_RAWG_SLUG[s];
    if (mapped) out.add(mapped);
  }
  return PLATFORM_FAMILIES.map((p) => p.slug).filter((s) => out.has(s));
}
