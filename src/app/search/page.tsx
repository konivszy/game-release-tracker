import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOnMount } from "@/components/analytics/track-on-mount";
import { GameCard } from "@/components/game-card";
import { searchGames } from "@/lib/games";
import { normaliseQuery } from "@/lib/search";

export const metadata: Metadata = {
  title: "Search games",
  robots: { index: false, follow: true },
};

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <Suspense fallback={<h1 className="font-display text-3xl font-bold">Searching…</h1>}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const query = normaliseQuery((await searchParams).q);
  if (!query) {
    return (
      <>
        <h1 className="font-display text-3xl font-bold tracking-tight">Search games</h1>
        <p className="mt-4 text-muted">Type at least two characters in the search box above.</p>
      </>
    );
  }
  const games = await searchGames(query);
  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Results for <span className="text-accent">“{query}”</span>
      </h1>
      {games.length === 0 ? (
        <p className="mt-4 text-muted">No games found. Try a shorter or different name.</p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {games.map((g) => (
            <GameCard key={g.slug} game={g} />
          ))}
        </div>
      )}
      <TrackOnMount event="search" params={{ search_term: query }} />
    </>
  );
}
