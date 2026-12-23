"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GameCard } from "@/components/game-card";
import { useWatchlist } from "@/lib/client/watchlist";
import { sortByReleaseDate } from "@/lib/rawg/mappers";
import type { GameSummary } from "@/lib/types";

const REFRESH_QUERY = /* GraphQL */ `
  query RefreshWatchlist($slugs: [String!]!) {
    games(slugs: $slugs) {
      id
      slug
      name
      released
      tba
      image
      platforms
      genres {
        slug
        name
      }
      added
    }
  }
`;

/**
 * Saved games come from localStorage, so the list is a snapshot. On load the
 * page asks our GraphQL endpoint for fresh release dates; if that fails, the
 * snapshot stays on screen.
 */
function useFreshGames(list: GameSummary[]) {
  const [fresh, setFresh] = useState<Record<string, GameSummary>>({});
  const slugs = list.map((g) => g.slug).join(",");

  useEffect(() => {
    if (!slugs) return;
    const controller = new AbortController();
    fetch("/api/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query: REFRESH_QUERY, variables: { slugs: slugs.split(",") } }),
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { data?: { games?: GameSummary[] } } | null) => {
        const games = body?.data?.games;
        if (!Array.isArray(games)) return;
        setFresh(Object.fromEntries(games.map((g) => [g.slug, g])));
      })
      .catch(() => {
        // Offline or the API is down: keep showing the saved snapshot.
      });
    return () => controller.abort();
  }, [slugs]);

  return fresh;
}

export function WatchlistView() {
  const { list } = useWatchlist();
  const fresh = useFreshGames(list);
  const reduce = useReducedMotion();

  if (list.length === 0) {
    return (
      <div className="mt-12 border border-dashed border-ink p-10 text-center">
        <p className="font-display text-xl font-semibold">Nothing saved yet</p>
        <p className="mt-2 text-muted">Tap the bookmark on any game to keep its countdown here.</p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center bg-accent px-6 text-sm font-semibold text-accent-ink">
          Browse upcoming games
        </Link>
      </div>
    );
  }

  const games = sortByReleaseDate(list.map((g) => fresh[g.slug] ?? g));

  return (
    <motion.div layout className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <AnimatePresence initial={false}>
        {games.map((game, i) => (
          <motion.div
            key={game.slug}
            layout={!reduce}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <GameCard game={game} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
