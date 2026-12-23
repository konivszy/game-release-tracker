"use client";

import Link from "next/link";
import { GameCard } from "@/components/game-card";
import { useWatchlist } from "@/lib/client/watchlist";
import { sortByReleaseDate } from "@/lib/rawg/mappers";

export function WatchlistView() {
  const { list } = useWatchlist();

  if (list.length === 0) {
    return (
      <div className="mt-12 rounded-2xl border border-dashed border-line p-10 text-center">
        <p className="font-display text-xl font-semibold">Nothing saved yet</p>
        <p className="mt-2 text-muted">Tap the bookmark on any game to keep its countdown here.</p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-ink">
          Browse upcoming games
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {sortByReleaseDate(list).map((game) => (
        <GameCard key={game.slug} game={game} />
      ))}
    </div>
  );
}
