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
        <div className="mt-14 max-w-3xl">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>
          <PlatformFilter current={platform} />
        </div>

        {groups.length === 0 && <p className="mt-12 text-muted">No upcoming releases found right now. Check back soon.</p>}

        {groups.map((group, gi) => (
          <section key={group.window} aria-labelledby={`window-${group.window}`} className="mt-14">
            <h2 id={`window-${group.window}`} className="flex items-baseline gap-3 font-display text-2xl font-semibold">
              {group.label}
              <span className="text-sm font-normal text-muted">{group.items.length}</span>
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
    <section aria-label="Most anticipated" className="relative isolate overflow-hidden border-b border-line">
      <div className="absolute inset-0 -z-10">
        <GameImage src={game.image} alt="" sizes="100vw" priority className="opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/90 via-bg/40 to-transparent" />
      </div>
      <div className="mx-auto flex min-h-[26rem] max-w-7xl flex-col justify-end gap-5 px-4 pb-12 pt-24 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Most anticipated</p>
        <h2 className="max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-6xl">
          <Link href={`/games/${game.slug}`} prefetch={true} className="hover:text-accent">
            {game.name}
          </Link>
        </h2>
        <div className="flex flex-wrap items-center gap-4 text-muted">
          <time dateTime={game.released ?? undefined} className="font-medium text-ink">
            {formatReleaseDate(game.released, game.tba)}
          </time>
          <PlatformBadges platforms={game.platforms} full />
        </div>
        <Countdown released={game.released} tba={game.tba} />
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/games/${game.slug}`}
            prefetch={true}
            className="inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-ink transition hover:brightness-110"
          >
            Trailer and details
          </Link>
          <WatchlistButton game={game} />
        </div>
      </div>
    </section>
  );
}

function PlatformFilter({ current }: { current?: PlatformSlug }) {
  const items = [{ slug: undefined, name: "All platforms" }, ...PLATFORM_FAMILIES];
  return (
    <nav aria-label="Filter by platform" className="mt-6">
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
                className={`block rounded-full border px-4 py-1.5 text-sm transition ${
                  active ? "border-accent bg-accent text-accent-ink" : "border-line text-muted hover:border-muted hover:text-ink"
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
