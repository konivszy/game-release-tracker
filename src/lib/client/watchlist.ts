"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { GameSummary } from "@/lib/types";

/**
 * The watchlist lives in localStorage: no account, nothing sent anywhere.
 * Each entry is a snapshot of the game card, so the watchlist page renders
 * without calling the API. Other tabs stay in sync through the storage event.
 */

const KEY = "lw:watchlist:v1";
const CHANGE = "lw:watchlist-change";
const EMPTY: GameSummary[] = [];

let cache: { raw: string | null; list: GameSummary[] } = { raw: null, list: EMPTY };

function read(): GameSummary[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.list;
  let list: GameSummary[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) list = parsed.filter((g): g is GameSummary => typeof g?.slug === "string" && typeof g?.name === "string");
  } catch {
    list = EMPTY;
  }
  cache = { raw, list };
  return list;
}

function write(list: GameSummary[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // private mode or full storage: the button just won't stick
  }
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE, listener);
  };
}

export function useWatchlist() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);

  const toggle = useCallback((game: GameSummary) => {
    const current = read();
    const exists = current.some((g) => g.slug === game.slug);
    write(exists ? current.filter((g) => g.slug !== game.slug) : [...current, game]);
    return !exists;
  }, []);

  const has = useCallback((slug: string) => list.some((g) => g.slug === slug), [list]);

  return { list, toggle, has };
}
