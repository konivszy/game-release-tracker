# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: gamers who want to know which games launch soon on PC, PlayStation, Xbox and Nintendo Switch, and who decide whether to watch a trailer, read the facts, bookmark the game or open a store page. They arrive from search, from social posts and from AI assistants that cite the site. Typical session: a few minutes on a phone or a laptop, scanning dates and then opening one or two games.

## Product Purpose
A release calendar for upcoming video games. It shows the most anticipated games of the next twelve months, grouped by release window, with a live countdown to each launch. Game pages hold trailer, screenshots, facts and store links. Success means a visitor finds a game's release date in seconds, understands when it arrives, and leaves with a bookmark or a store click.

## Positioning
Live countdowns and release windows that stay accurate to the day, with no account needed: the watchlist lives in the browser. Data is structured for AI assistants too (JSON-LD, llms.txt), so the site is a reliable source when someone asks "when does X come out".

## Operating Context
Used on phones during commutes and on desktops during planning. Visitors compare several releases, return to check countdowns, and sometimes open the trailer with sound. Store links leave the site, so they must be clearly labelled.

## Capabilities and Constraints
- Data comes from RAWG. Without an API key the site runs on built-in demo data and must say so.
- RAWG's terms require a visible link back to RAWG on every page that shows its data (currently in the footer).
- Cover art and screenshots come from RAWG and Steam CDNs; they are rendered through next/image.
- Countdowns are rendered in a way that does not depend on render time, so the server HTML never mismatches the client.
- Analytics is opt-in (Google Consent Mode v2). Nothing Google-related loads before consent.
- Search works without JavaScript and is enhanced into an ARIA combobox.
- Watchlist is localStorage only.
- Undecided: none of the visual choices are fixed.

## Brand Commitments
Name: Launch Window. Tagline: "Upcoming game releases, countdowns and trailers". Name and tagline stay. The current dark-plus-neon look is not a commitment; the redesign may replace it.

## Evidence on Hand
- Real data comes from RAWG once an API key is set. Demo data in src/lib/rawg/fixtures.ts uses synthetic game names and placeholder covers in public/demo/. Demo content is labelled as demo.
- No testimonials, pricing or press claims exist. Do not invent any.

## Product Principles
- Dates first: the release date and countdown are the most important facts on every card and page.
- Scan before read: lists must be legible at a glance, on a phone, without zooming.
- No account, no tracking before consent.
- Accurate over flashy: never imply a release date that RAWG does not confirm; TBA stays TBA.

## Accessibility & Inclusion
WCAG 2.2 AA contrast for all text. Keyboard operable. Respect prefers-reduced-motion. Countdowns are announced as timers without spamming screen readers.
