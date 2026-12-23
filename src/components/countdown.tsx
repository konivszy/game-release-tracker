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

/** Big D/H/M/S countdown. Until hydration it shows dashes in the same boxes, so nothing shifts. */
export function Countdown({ released, tba }: Props) {
  const now = useNow();
  const target = tba ? null : parseReleaseDate(released);

  if (!target) {
    return <p className="font-display text-2xl font-semibold text-muted">Release date to be announced</p>;
  }

  const left = now === null ? null : timeUntil(target, new Date(now));
  if (left && left.totalMs === 0) {
    return <p className="font-display text-3xl font-bold text-accent">Out now</p>;
  }

  return (
    <div role="timer" aria-label={`Releases ${formatReleaseDate(released, tba)}`} className="flex gap-2 sm:gap-3">
      {UNITS.map(([key, label]) => (
        <div key={key} className="min-w-16 rounded-xl border border-line bg-surface/80 px-3 py-2 text-center sm:min-w-20">
          <span className="tabular block font-display text-2xl font-bold text-ink sm:text-4xl">
            {left === null ? "--" : String(left[key]).padStart(2, "0")}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-widest text-muted">{label}</span>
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
