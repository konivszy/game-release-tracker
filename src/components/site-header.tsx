import Link from "next/link";
import { SearchBox } from "@/components/search-box";
import { WatchlistCount } from "@/components/watchlist-count";
import { PLATFORM_FAMILIES } from "@/lib/platforms";
import { SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-sm text-accent-ink">
            ▲
          </span>
          {SITE.name}
        </Link>
        <nav aria-label="Platforms" className="order-3 w-full overflow-x-auto [scrollbar-width:none] sm:order-none sm:w-auto">
          <ul className="flex gap-1 text-sm">
            {PLATFORM_FAMILIES.map((p) => (
              <li key={p.slug}>
                <Link href={`/platforms/${p.slug}`} className="block whitespace-nowrap rounded-full px-3 py-1.5 text-muted transition hover:bg-surface hover:text-ink">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <SearchBox />
          <Link href="/watchlist" className="flex items-center whitespace-nowrap rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:border-accent">
            Watchlist
            <WatchlistCount />
          </Link>
        </div>
      </div>
    </header>
  );
}
