"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { formatReleaseDate } from "@/lib/dates";

type Suggestion = { slug: string; name: string; released: string | null; tba: boolean };

const DEBOUNCE_MS = 250;

/**
 * Search with suggestions (ARIA combobox). It is a plain GET form to /search,
 * so it works before JavaScript loads; once hydrated it fetches suggestions
 * from /api/search, debounced, cancelling requests the user typed past.
 */
export function SearchBox() {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (!res.ok) return;
        const data: { results: Suggestion[] } = await res.json();
        setResults(data.results);
        setActive(-1);
        setOpen(true);
      } catch {
        // aborted or offline: keep the previous suggestions
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const visible = open && query.trim().length >= 2 && results.length > 0;

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!visible) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      setOpen(false);
      router.push(`/games/${results[active].slug}`);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={boxRef} className="relative w-full max-w-xs">
      <form action="/search" method="get" role="search">
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search games
        </label>
        <input
          id={`${listId}-input`}
          name="q"
          type="search"
          autoComplete="off"
          placeholder="Search games…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim().length < 2) setOpen(false);
          }}
          onFocus={() => results.length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={visible}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
          minLength={2}
          maxLength={60}
          className="h-10 w-full rounded-full border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </form>
      {visible && (
        <ul id={listId} role="listbox" className="absolute right-0 top-12 z-40 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-surface-2 shadow-2xl">
          {results.map((r, i) => (
            <li key={r.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <Link
                href={`/games/${r.slug}`}
                onClick={() => setOpen(false)}
                className={`flex items-baseline justify-between gap-3 px-4 py-2.5 text-sm ${i === active ? "bg-line" : "hover:bg-line/60"}`}
              >
                <span className="truncate font-medium">{r.name}</span>
                <span className="shrink-0 text-xs text-muted">{formatReleaseDate(r.released, r.tba)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
