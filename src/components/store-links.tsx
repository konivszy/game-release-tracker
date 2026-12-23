import type { StoreLink } from "@/lib/types";

/**
 * Outbound links to stores: the conversion this site exists for. Clicks are
 * tracked as `store_click` by the delegated listener (data-track attributes),
 * so this stays a server component.
 */
export function StoreLinks({ stores, gameSlug }: { stores: StoreLink[]; gameSlug: string }) {
  if (stores.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {stores.map((s) => (
        <li key={s.slug}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener"
            data-track="store_click"
            data-track-store={s.slug}
            data-track-game-slug={gameSlug}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold transition hover:border-accent hover:text-accent"
          >
            {s.name}
            <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
