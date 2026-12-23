/**
 * Release-date helpers. Pure functions: "now" is always passed in, so the
 * same code runs in cached server components, client countdowns and tests.
 */

export type ReleaseWindow = "this-week" | "this-month" | "next-3-months" | "later" | "tba" | "out-now";

export const WINDOW_LABELS: Record<ReleaseWindow, string> = {
  "out-now": "Out now",
  "this-week": "This week",
  "this-month": "Next 30 days",
  "next-3-months": "Next 3 months",
  later: "Later",
  tba: "Date to be announced",
};

const DAY_MS = 86_400_000;

/** Parses RAWG's date-only string as local midnight (not UTC), so a release "on the 12th" starts on the 12th. */
export function parseReleaseDate(released: string | null): Date | null {
  if (!released) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(released);
  if (!m) return null;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Calendar days until release (1 = tomorrow), not 24-hour periods: at 15:00 on
 * the 23rd a release on the 25th is 2 days away, though only 33 hours remain.
 * Null when there is no date.
 */
export function calendarDaysUntil(released: string | null, now: Date): number | null {
  const date = parseReleaseDate(released);
  if (!date) return null;
  return Math.round((date.getTime() - startOfDay(now).getTime()) / DAY_MS);
}

export function releaseWindow(released: string | null, tba: boolean, now: Date): ReleaseWindow {
  const days = tba ? null : calendarDaysUntil(released, now);
  if (days === null) return "tba";
  if (days <= 0) return "out-now";
  if (days <= 7) return "this-week";
  if (days <= 30) return "this-month";
  if (days <= 92) return "next-3-months";
  return "later";
}

const WINDOW_ORDER: ReleaseWindow[] = ["out-now", "this-week", "this-month", "next-3-months", "later", "tba"];

/** Groups games into release windows, keeping the input order inside each window and dropping empty windows. */
export function groupByWindow<T extends { released: string | null; tba: boolean }>(items: T[], now: Date) {
  const buckets = new Map<ReleaseWindow, T[]>();
  for (const item of items) {
    const w = releaseWindow(item.released, item.tba, now);
    buckets.set(w, [...(buckets.get(w) ?? []), item]);
  }
  return WINDOW_ORDER.filter((w) => buckets.has(w)).map((w) => ({
    window: w,
    label: WINDOW_LABELS[w],
    items: buckets.get(w)!,
  }));
}

export type TimeLeft = { days: number; hours: number; minutes: number; seconds: number; totalMs: number };

export function timeUntil(target: Date, now: Date): TimeLeft {
  const totalMs = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs,
  };
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatReleaseDate(released: string | null, tba: boolean): string {
  const date = parseReleaseDate(released);
  if (!date || tba) return "TBA";
  return DATE_FORMAT.format(date);
}

/** YYYY-MM-DD in local time, as RAWG expects in its `dates` filter. */
export function toIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(d: Date, days: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
}
