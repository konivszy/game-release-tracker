import type { Metadata } from "next";
import { WatchlistView } from "@/components/watchlist-view";

export const metadata: Metadata = {
  title: "Your watchlist",
  description: "The upcoming games you're waiting for, with live countdowns. Saved in your browser, no account needed.",
  alternates: { canonical: "/watchlist" },
  robots: { index: false },
};

export default function WatchlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">Your watchlist</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Saved in this browser only. No account, nothing sent to a server.</p>
      <WatchlistView />
    </div>
  );
}
