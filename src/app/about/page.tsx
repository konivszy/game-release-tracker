import type { Metadata } from "next";
import { ANALYTICS_ENABLED } from "@/lib/analytics/config";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About and privacy",
  description: `Where ${SITE.name} gets its data, how release dates and countdowns work, and what the site stores about you.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">About {SITE.name}</h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted">
        <p>
          {SITE.name} lists the most anticipated video games of the next twelve months on PC, PlayStation, Xbox and Nintendo Switch, sorted by release date, with a live countdown, trailers,
          screenshots and links to the stores where you can wishlist or pre-order them.
        </p>
        <h2 className="pt-4 font-display text-2xl font-semibold text-ink">Where the data comes from</h2>
        <p>
          Game details, release dates and images come from the{" "}
          <a href="https://rawg.io/apidocs" rel="noopener" target="_blank" className="text-ink underline underline-offset-2 hover:text-accent">
            RAWG Video Games Database API
          </a>
          . &ldquo;Most anticipated&rdquo; means the games RAWG users have added to their lists most often. Lists refresh every hour.
        </p>
        <p>
          Publishers often list a placeholder such as 31 December when only the year is known, so a date far in the future may move. Countdowns run to midnight in your own time zone.
        </p>
        <h2 id="privacy" className="scroll-mt-24 pt-4 font-display text-2xl font-semibold text-ink">
          Privacy
        </h2>
        <p>Your watchlist is stored in your browser (localStorage). It never leaves your device and there are no accounts.</p>
        {ANALYTICS_ENABLED ? (
          <p>
            With your consent, the site uses Google Analytics to count visits and clicks on trailers, screenshots and store links. Until you allow it, Google Consent Mode keeps analytics
            cookies off and no analytics script is loaded. You can change your choice any time with &ldquo;Cookie settings&rdquo; at the bottom of every page.
          </p>
        ) : (
          <p>This deployment has no analytics enabled and sets no cookies.</p>
        )}
      </div>
    </div>
  );
}
