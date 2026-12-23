"use client";

import { useNow } from "@/lib/client/use-now";
import { calendarDaysUntil, formatReleaseDate, parseReleaseDate, timeUntil } from "@/lib/dates";

type Props = { released: string | null; tba: boolean };

const UNITS = [
  ["days", "Days"],
  ["hours", "Hours"],
  ["minutes", "Min"],
  ["seconds", "Sec"],
] as const;

/** Big D/H/M/S countdown drawn as grid cells. Until hydration it shows dashes in the same cells, so nothing shifts. */
export function Countdown({ released, tba }: Props) {
  const now = useNow();
  const target = tba ? null : parseReleaseDate(released);

  if (!target) {
    return <p className="font-display text-2xl font-bold text-muted">Release date to be announced</p>;
  }

  const left = now === null ? null : timeUntil(target, new Date(now));
  if (left && left.totalMs === 0) {
    return <p className="font-display text-4xl font-extrabold text-accent">Out now</p>;
  }

  return (
    <div role="timer" aria-label={`Releases ${formatReleaseDate(released, tba)}`} className="grid grid-cols-4 border-l border-t border-ink">
      {UNITS.map(([key, label]) => (
        <div key={key} className="border-b border-r border-ink bg-surface px-2 py-3 text-center sm:px-3 sm:py-4">
          <span className="tabular block font-display text-3xl font-extrabold leading-none tracking-tight sm:text-5xl">
            {left === null ? "--" : String(left[key]).padStart(2, "0")}
          </span>
          <span className="mt-2 block text-[11px] font-medium uppercase tracking-widest text-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}

/** One-line version for cards: "in 5 days", "in 14 h". The card prints the date next to it, so the server renders a blank line. */
export function CountdownBadge({ released, tba }: Props) {
  const now = useNow();
  const target = tba ? null : parseReleaseDate(released);
  if (!target) return <span className="text-muted">TBA</span>;
  if (now === null) return <span aria-hidden>&nbsp;</span>;

  const days = calendarDaysUntil(released, new Date(now)) ?? 0;
  const text = days <= 0 ? "Out now" : days === 1 ? "tomorrow" : `in ${days} days`;

  return (
    <span className="tabular" title={formatReleaseDate(released, tba)}>
      {text}
    </span>
  );
}
