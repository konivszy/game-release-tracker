import Link from "next/link";
import { CountdownBadge } from "@/components/countdown";
import { GameImage } from "@/components/game-image";
import { PlatformBadges } from "@/components/platform-badges";
import { WatchlistButton } from "@/components/watchlist-button";
import { formatReleaseDate } from "@/lib/dates";
import type { GameSummary } from "@/lib/types";

export function GameCard({ game, priority = false }: { game: GameSummary; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col border border-ink bg-surface transition hover:border-accent">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-ink">
        <GameImage
          src={game.image}
          alt=""
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
          priority={priority}
          className="transition duration-500 group-hover:scale-105"
        />
        <div className="absolute right-0 top-0">
          <WatchlistButton game={game} size="sm" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <h3 className="font-display text-xl font-bold leading-tight tracking-tight">
          {/* The whole card is clickable through this link's ::after; the watchlist button sits above it. */}
          <Link href={`/games/${game.slug}`} prefetch={true} className="after:absolute after:inset-0">
            {game.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
          <PlatformBadges platforms={game.platforms} />
          <p className="shrink-0 text-right text-sm">
            <span className="block font-semibold text-accent">
              <CountdownBadge released={game.released} tba={game.tba} />
            </span>
            <time dateTime={game.released ?? undefined} className="text-xs text-muted">
              {formatReleaseDate(game.released, game.tba)}
            </time>
          </p>
        </div>
      </div>
    </article>
  );
}
