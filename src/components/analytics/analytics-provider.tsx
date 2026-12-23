"use client";

import { useEffect } from "react";
import { detectAiAssistant, readUtm } from "@/lib/analytics/attribution";
import { loadTag, readConsent, track, useConsent } from "@/lib/client/analytics";

const AI_KEY = "lw:ai-source";
const AI_SENT_KEY = "lw:ai-sent";

function session(key: string, value?: string) {
  try {
    if (value === undefined) return sessionStorage.getItem(key);
    sessionStorage.setItem(key, value);
  } catch {
    // storage blocked
  }
  return null;
}

/**
 * Mounted once in the root layout:
 * - loads the tag for visitors who already accepted analytics,
 * - remembers an AI-assistant entry for the visit and reports it once, after consent,
 * - tracks clicks on any element with data-track="event" and data-track-* parameters,
 *   so components stay free of analytics code.
 */
export function AnalyticsProvider() {
  const consent = useConsent();

  useEffect(() => {
    if (session(AI_KEY) === null) {
      const ai = detectAiAssistant(document.referrer, readUtm(location.search)?.source ?? null);
      session(AI_KEY, ai ? `${ai}|${location.pathname}` : "");
    }
  }, []);

  useEffect(() => {
    if (consent !== "granted") return;
    loadTag();
    const stored = session(AI_KEY);
    if (stored && session(AI_SENT_KEY) === null) {
      const [source, landing] = stored.split("|");
      track("ai_referral", { ai_source: source, landing_page: landing });
      session(AI_SENT_KEY, "1");
    }
  }, [consent]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-track]") : null;
      if (!el || readConsent() !== "granted") return;
      const params: Record<string, string> = {};
      for (const attr of Array.from(el.attributes)) {
        if (attr.name.startsWith("data-track-")) params[attr.name.slice(11).replace(/-/g, "_")] = attr.value;
      }
      track(el.dataset.track!, params);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
