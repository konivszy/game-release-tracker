"use client";

import { useSyncExternalStore } from "react";
import { ANALYTICS_ENABLED, GA_ID, GTM_ID } from "@/lib/analytics/config";

/**
 * Consent state, tag loading and the single `track` entry point.
 * Nothing is loaded from Google before the visitor accepts analytics.
 */

type Consent = "granted" | "denied" | null;
type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const CONSENT_KEY = "lw:consent:v1";
const CONSENT_CHANGE = "lw:consent-change";
export const OPEN_CONSENT = "lw:consent-open";

export function readConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // storage blocked: the choice holds for this page view only
  }
  if (value === "denied") window.gtag?.("consent", "update", { analytics_storage: "denied" });
  window.dispatchEvent(new Event(CONSENT_CHANGE));
  if (value === "granted") loadTag();
}

function subscribe(listener: () => void) {
  window.addEventListener(CONSENT_CHANGE, listener);
  return () => window.removeEventListener(CONSENT_CHANGE, listener);
}

/** "unknown" on the server and during hydration, so the banner never flashes for returning visitors. */
export function useConsent(): Consent | "unknown" {
  return useSyncExternalStore(subscribe, readConsent, () => "unknown" as const);
}

let tagLoaded = false;

/** Called only after consent: on the click, or on page load for returning visitors who accepted earlier. */
export function loadTag() {
  if (tagLoaded || !ANALYTICS_ENABLED) return;
  tagLoaded = true;
  window.gtag?.("consent", "update", { analytics_storage: "granted" });
  const script = document.createElement("script");
  script.async = true;
  if (GTM_ID) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  } else {
    window.gtag?.("js", new Date());
    window.gtag?.("config", GA_ID);
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  }
  document.head.appendChild(script);
}

/**
 * Sends a custom event. With Tag Manager: a dataLayer push in which `ev` is
 * reset first, so parameters from a previous event never leak into this one
 * (read in GTM with Data Layer Variables `ev.*`). With plain GA4: gtag('event').
 * Never both, because a Google tag inside GTM would count the gtag command too.
 */
export function track(event: string, params: Params = {}) {
  if (!ANALYTICS_ENABLED || readConsent() !== "granted") return;
  const data = { page_path: location.pathname, ...params };
  if (GTM_ID) {
    window.dataLayer.push({ ev: null });
    window.dataLayer.push({ event, ev: data });
  } else {
    window.gtag?.("event", event, data);
  }
}
