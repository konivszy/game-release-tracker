import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { TrackOnMount } from "@/components/analytics/track-on-mount";
import { Countdown } from "@/components/countdown";
import { GameImage } from "@/components/game-image";
import { JsonLd } from "@/components/json-ld";
import { PlatformBadges } from "@/components/platform-badges";
import { ScreenshotGallery } from "@/components/screenshot-gallery";
import { StoreLinks } from "@/components/store-links";
import { TrailerPlayer } from "@/components/trailer-player";
import { WatchlistButton } from "@/components/watchlist-button";
import { formatReleaseDate } from "@/lib/dates";
import { getGame, getUpcomingGames } from "@/lib/games";
import { PLATFORM_FAMILIES } from "@/lib/platforms";
import { gameJsonLd, summarise } from "@/lib/seo";
import type { GameDetail } from "@/lib/types";

/** The 20 most anticipated games are built ahead; any other game is rendered on its first visit and then cached (ISR). */
export async function generateStaticParams() {
  const { games } = await getUpcomingGames();
  return [...games]
    .sort((a, b) => b.added - a.added)
    .slice(0, 20)
    .map((g) => ({ slug: g.slug }));
}

const platformNames = (g: GameDetail) => g.platforms.map((p) => PLATFORM_FAMILIES.find((f) => f.slug === p)?.name ?? p);

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const lookup = await getGame((await params).slug);
  if (lookup.kind !== "game") return { title: "Game not found", robots: { index: false } };
  const g = lookup.game;
  const when = g.tba || !g.released ? "has no release date yet" : `releases on ${formatReleaseDate(g.released, g.tba)}`;
  const on = g.platforms.length ? ` for ${platformNames(g).join(", ")}` : "";
  return {
    title: `${g.name} release date, trailer and countdown`,
    description: `${g.name} ${when}${on}. ${summarise(g.description, 110)}`.trim(),
    alternates: { canonical: `/games/${g.slug}` },
    openGraph: { type: "website", title: g.name, images: g.image ? [{ url: g.image }] : undefined },
  };
}

export default function GamePage(props: PageProps<"/games/[slug]">) {
  return (
    <Suspense fallback={<GameSkeleton />}>
      <GameContent params={props.params} />
    </Suspense>
  );
}

async function GameContent({ params }: Pick<PageProps<"/games/[slug]">, "params">) {
  const { slug } = await params;
  const lookup = await getGame(slug);
  if (lookup.kind === "redirect") permanentRedirect(`/games/${lookup.slug}`);
  if (lookup.kind === "missing") notFound();
  const game = lookup.game;
  const summary = {
    id: game.id,
    slug: game.slug,
    name: game.name,
    released: game.released,
    tba: game.tba,
    image: game.image,
    platforms: game.platforms,
    genres: game.genres,
    added: game.added,
  };
  const paragraphs = game.description.split(/\n+/).filter((p) => p.trim());

  return (
    <article>
      <header className="relative isolate overflow-hidden border-b border-line">
        <div className="absolute inset-0 -z-10">
          <GameImage src={game.image} alt="" sizes="100vw" priority className="opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/30" />
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 pb-10 pt-10 sm:px-6 sm:pt-16">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex gap-2">
              <li>
                <Link href="/" className="hover:text-ink">
                  Upcoming games
                </Link>
              </li>
              <li aria-hidden>›</li>
              <li aria-current="page" className="text-ink">
                {game.name}
              </li>
            </ol>
          </nav>
          <h1 className="max-w-4xl font-display text-4xl font-bold tracking-tight sm:text-6xl">{game.name}</h1>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-lg">
              <span className="text-muted">Release date: </span>
              <time dateTime={game.released ?? undefined} className="font-semibold">
                {formatReleaseDate(game.released, game.tba)}
              </time>
            </p>
            <PlatformBadges platforms={game.platforms} full />
          </div>
          <Countdown released={game.released} tba={game.tba} />
          <div className="flex flex-wrap items-center gap-3">
            <WatchlistButton game={summary} />
            <StoreLinks stores={game.stores} gameSlug={game.slug} />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-3">
        <div className="flex flex-col gap-10 lg:col-span-2">
          {game.trailer && (
            <section aria-labelledby="trailer">
              <h2 id="trailer" className="mb-4 font-display text-2xl font-semibold">
                Trailer
              </h2>
              <TrailerPlayer trailer={game.trailer} gameSlug={game.slug} gameName={game.name} />
            </section>
          )}
          {paragraphs.length > 0 && (
            <section aria-labelledby="about">
              <h2 id="about" className="mb-4 font-display text-2xl font-semibold">
                About {game.name}
              </h2>
              <div className="space-y-4 leading-relaxed text-muted">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          )}
          {game.screenshots.length > 0 && (
            <section aria-labelledby="screenshots">
              <h2 id="screenshots" className="mb-4 font-display text-2xl font-semibold">
                Screenshots
              </h2>
              <ScreenshotGallery screenshots={game.screenshots} gameSlug={game.slug} gameName={game.name} />
            </section>
          )}
        </div>

        <aside aria-labelledby="facts" className="h-fit rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-24">
          <h2 id="facts" className="font-display text-xl font-semibold">
            Game facts
          </h2>
          <dl className="mt-5 space-y-4 text-sm">
            <Fact label="Release date" value={formatReleaseDate(game.released, game.tba)} />
            <Fact label="Platforms" value={platformNames(game).join(", ")} />
            <Fact label="Genres" value={game.genres.map((g) => g.name).join(", ")} />
            <Fact label="Developer" value={game.developers.map((d) => d.name).join(", ")} />
            <Fact label="Publisher" value={game.publishers.map((p) => p.name).join(", ")} />
            <Fact label="Age rating (ESRB)" value={game.esrb} />
            {game.website && (
              <div>
                <dt className="text-muted">Official website</dt>
                <dd className="mt-1">
                  <a href={game.website} target="_blank" rel="noopener" className="break-all font-medium text-ink underline underline-offset-2 hover:text-accent">
                    {new URL(game.website).hostname.replace(/^www\./, "")}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      <JsonLd data={gameJsonLd(game)} />
      <TrackOnMount event="view_game" params={{ game_slug: game.slug }} />
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="mt-1 font-medium text-ink">{value}</dd>
    </div>
  );
}

function GameSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading game" className="mx-auto max-w-7xl animate-pulse px-4 pb-10 pt-16 sm:px-6">
      <div className="h-4 w-40 rounded bg-surface-2" />
      <div className="mt-6 h-14 w-2/3 rounded-lg bg-surface-2" />
      <div className="mt-6 h-6 w-64 rounded bg-surface-2" />
      <div className="mt-6 flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-20 w-20 rounded-xl bg-surface-2" />
        ))}
      </div>
    </div>
  );
}
