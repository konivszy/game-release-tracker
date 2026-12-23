/** Normalises a search query so equal searches share one cache entry. Returns null when it's not worth a request. */
export function normaliseQuery(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const q = raw.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
  return q.length >= 2 && q.length <= 60 ? q : null;
}
