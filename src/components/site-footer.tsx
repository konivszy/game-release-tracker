import Link from "next/link";
import { CookieSettingsButton } from "@/components/analytics/consent-banner";
import { ANALYTICS_ENABLED } from "@/lib/analytics/config";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          {SITE.name} · Game data and images from{" "}
          {/* RAWG's terms require a link back on every page that shows its data. */}
          <a href="https://rawg.io" rel="noopener" target="_blank" className="font-medium text-ink underline underline-offset-2 hover:text-accent">
            RAWG
          </a>
          .
        </p>
        <ul className="flex gap-5">
          <li>
            <Link href="/about" className="hover:text-accent">
              About
            </Link>
          </li>
          <li>
            <Link href="/about#privacy" className="hover:text-accent">
              Privacy
            </Link>
          </li>
          {ANALYTICS_ENABLED && (
            <li>
              <CookieSettingsButton />
            </li>
          )}
        </ul>
      </div>
    </footer>
  );
}
