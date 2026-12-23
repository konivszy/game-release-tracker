"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OPEN_CONSENT, saveConsent, useConsent } from "@/lib/client/analytics";

/** Shown until the visitor decides; "Cookie settings" in the footer brings it back. */
export function ConsentBanner() {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_CONSENT, open);
    return () => window.removeEventListener(OPEN_CONSENT, open);
  }, []);

  if (consent === "unknown" || (consent !== null && !reopened)) return null;

  const choose = (value: "granted" | "denied") => {
    saveConsent(value);
    setReopened(false);
  };

  return (
    <section
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-line bg-surface-2/95 p-5 shadow-2xl backdrop-blur sm:inset-x-6"
    >
      <p className="text-sm leading-relaxed text-ink">
        Can we use analytics cookies? They tell us which games and trailers people look at. No ads, no data sold.{" "}
        <Link href="/about#privacy" className="underline decoration-muted underline-offset-2 hover:text-accent">
          Details
        </Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-ink transition hover:brightness-110"
        >
          Allow analytics
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="rounded-full border border-line px-5 py-2 text-sm font-semibold text-ink transition hover:border-muted"
        >
          No thanks
        </button>
      </div>
    </section>
  );
}

export function CookieSettingsButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT))} className="hover:text-ink">
      Cookie settings
    </button>
  );
}
