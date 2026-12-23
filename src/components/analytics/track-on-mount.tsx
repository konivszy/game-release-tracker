"use client";

import { useEffect } from "react";
import { track } from "@/lib/client/analytics";

/** Fires one event when the page is shown, e.g. `search` with the search term. */
export function TrackOnMount({ event, params }: { event: string; params: Record<string, string> }) {
  const key = JSON.stringify(params);
  useEffect(() => {
    track(event, JSON.parse(key));
  }, [event, key]);
  return null;
}
