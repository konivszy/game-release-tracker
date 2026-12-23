"use client";

import { track } from "@/lib/client/analytics";
import { useWatchlist } from "@/lib/client/watchlist";
import type { GameSummary } from "@/lib/types";

export function WatchlistButton({ game, size = "md" }: { game: GameSummary; size?: "sm" | "md" }) {
  const { has, toggle } = useWatchlist();
  const saved = has(game.slug);

  const onClick = () => {
    const added = toggle(game);
    track(added ? "watchlist_add" : "watchlist_remove", { game_slug: game.slug });
  };

  const base =
    size === "sm"
      ? "h-9 w-9 justify-center rounded-full"
      : "h-11 gap-2 rounded-full px-5 text-sm font-semibold";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={size === "sm" ? (saved ? `Remove ${game.name} from watchlist` : `Add ${game.name} to watchlist`) : undefined}
      className={`relative z-10 inline-flex items-center border transition ${base} ${
        saved
          ? "border-accent bg-accent text-accent-ink"
          : "border-line bg-bg/70 text-ink backdrop-blur hover:border-accent hover:text-accent"
      }`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" strokeLinejoin="round" />
      </svg>
      {size === "md" && (saved ? "On your watchlist" : "Add to watchlist")}
    </button>
  );
}
