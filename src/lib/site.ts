/** Site-wide constants shared by metadata, JSON-LD, sitemap and UI. */

function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  // Set by Vercel on every deployment.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const SITE = {
  name: "Launch Window",
  tagline: "Upcoming game releases, countdowns and trailers",
  description:
    "Track upcoming video game releases on PC, PlayStation, Xbox and Nintendo Switch: release dates, live countdowns, trailers, screenshots and store links.",
  url: resolveSiteUrl(),
  locale: "en_GB",
} as const;

export function absoluteUrl(path: string) {
  return new URL(path, SITE.url).toString();
}
