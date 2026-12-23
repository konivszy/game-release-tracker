"use client";

import { useWatchlist } from "@/lib/client/watchlist";

export function WatchlistCount() {
  const { list } = useWatchlist();
  if (list.length === 0) return null;
  return (
    <span className="tabular ml-1.5 rounded-full bg-accent px-1.5 py-px text-[11px] font-bold text-accent-ink">
      {list.length}
      <span className="sr-only"> saved</span>
    </span>
  );
}
