import { cacheLife } from "next/cache";
import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { GameCard } from "@/components/game-card";
import { GameImage } from "@/components/game-image";
import { JsonLd } from "@/components/json-ld";
import { PlatformBadges } from "@/components/platform-badges";
import { WatchlistButton } from "@/components/watchlist-button";
import { formatReleaseDate, groupByWindow } from "@/lib/dates";
import { getUpcomingGames } from "@/lib/games";
import { PLATFORM_FAMILIES, type PlatformSlug } from "@/lib/platforms";
import { upcomingListJsonLd } from "@/lib/seo";
import type { GameSummary } from "@/lib/types";

type Props = { platform?: PlatformSlug; title: string; intro: string; path: string };

/**
 * Home and platform pages. Cached as a whole: grouping into "this week / this month"
 * depends on today's date, so the result is recomputed hourly, not per request.
 */
export async function UpcomingView({ platform, title, intro, path }: Props) {
  "use cache";
  cacheLife("hours");

  const { games } = await getUpcomingGames(platform);
  const now = new Date();
  const dated = games.filter((g) => g.released && !g.tba);
  const spotlight = [...dated].sort((a, b) => b.added - a.added)[0];
  const groups = groupByWindow(
    games.filter((g) => g.slug !== spotlight?.slug),
    now,
  );

  return (
    <>
      {spotlight && <Spotlight game={spotlight} />}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 border-b border-ink py-12 lg:grid-cols-12 lg:py-16">
          <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:col-span-7">{title}</h1>
          <div className="lg:col-span-5 lg:pt-3">
            <p className="text-lg leading-relaxed text-muted">{intro}</p>
            <PlatformFilter current={platform} />
          </div>
        </div>

        {groups.length === 0 && <p className="mt-12 text-muted">No upcoming releases found right now. Check back soon.</p>}

        {groups.map((group, gi) => (
          <section key={group.window} aria-labelledby={`window-${group.window}`} className="mt-16">
            <h2 id={`window-${group.window}`} className="flex items-baseline justify-between gap-3 border-t-2 border-ink pt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {group.label}
              <span className="font-display text-lg font-bold text-accent">{group.items.length}</span>
            </h2>
            <div className="mt-6 grid gap-px border border-ink bg-ink sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.items.map((game, i) => (
                <GameCard key={game.slug} game={game} priority={gi === 0 && i < 2} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <JsonLd data={upcomingListJsonLd(games, path, title)} />
    </>
  );
}

function Spotlight({ game }: { game: GameSummary }) {
  return (
    <section aria-label="Most anticipated" className="border-b border-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-12 lg:gap-8 lg:pb-16">
        <div className="flex flex-col gap-8 lg:col-span-7">
          <h2 className="font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.045em] sm:text-7xl lg:text-8xl">
            <Link href={`/games/${game.slug}`} prefetch={true} className="hover:text-accent">
              {game.name}
            </Link>
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <time dateTime={game.released ?? undefined} className="font-display text-2xl font-bold text-accent">
              {formatReleaseDate(game.released, game.tba)}
            </time>
            <PlatformBadges platforms={game.platforms} full />
          </div>
          <div className="mt-auto flex flex-wrap gap-3">
            <Link
              href={`/games/${game.slug}`}
              prefetch={true}
              className="inline-flex h-12 items-center bg-accent px-6 text-sm font-semibold text-accent-ink transition hover:bg-ink"
            >
              Trailer and details
            </Link>
            <WatchlistButton game={game} />
          </div>
        </div>
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="relative aspect-[4/3] overflow-hidden border border-ink">
            <GameImage src={game.image} alt="" sizes="(min-width: 1024px) 40vw, 100vw" priority />
          </div>
          <Countdown released={game.released} tba={game.tba} />
        </div>
      </div>
    </section>
  );
}

function PlatformFilter({ current }: { current?: PlatformSlug }) {
  const items = [{ slug: undefined, name: "All platforms" }, ...PLATFORM_FAMILIES];
  return (
    <nav aria-label="Filter by platform" className="mt-8">
      <ul className="flex flex-wrap gap-2">
        {items.map((p) => {
          const active = p.slug === current;
          return (
            <li key={p.slug ?? "all"}>
              <Link
                href={p.slug ? `/platforms/${p.slug}` : "/"}
                aria-current={active ? "page" : undefined}
                data-track={p.slug ? "select_platform" : undefined}
                data-track-platform={p.slug}
                className={`block border px-4 py-1.5 text-sm font-medium transition ${
                  active ? "border-accent bg-accent text-accent-ink" : "border-ink text-ink hover:bg-ink hover:text-bg"
                }`}
              >
                {p.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
