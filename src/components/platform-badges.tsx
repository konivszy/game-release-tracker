import { PLATFORM_FAMILIES, type PlatformSlug } from "@/lib/platforms";

const SHORT: Record<PlatformSlug, string> = { pc: "PC", playstation: "PS", xbox: "Xbox", nintendo: "Switch" };

export function PlatformBadges({ platforms, full = false }: { platforms: PlatformSlug[]; full?: boolean }) {
  if (platforms.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Platforms">
      {platforms.map((p) => (
        <li key={p} className="rounded-md border border-line bg-bg/60 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
          {full ? PLATFORM_FAMILIES.find((f) => f.slug === p)?.name : SHORT[p]}
        </li>
      ))}
    </ul>
  );
}
