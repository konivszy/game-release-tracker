# Launch Window

Upcoming video game releases on PC, PlayStation, Xbox and Nintendo Switch: release dates, live countdowns, trailers, screenshots and store links, built on the [RAWG](https://rawg.io/apidocs) API.

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Zod · Vitest · GitHub Actions

## Features

- **Release calendar.** The 40 most anticipated games of the next twelve months, grouped into "this week", "next 30 days", "next 3 months" and "later", with a spotlight on the most anticipated one.
- **Live countdowns.** Every card and game page counts down to launch. All countdowns on a page share one timer, and the server-rendered HTML never depends on the render time, so there is no hydration mismatch and no layout shift.
- **Game pages.** Trailer, screenshot lightbox, facts (developer, publisher, genres, age rating) and links to the stores.
- **Watchlist.** Bookmark games without an account; the list lives in `localStorage` and stays in sync across tabs.
- **Search.** A plain GET form that works without JavaScript, enhanced into an ARIA combobox with debounced suggestions, request cancellation and keyboard navigation.
- **Platform pages.** `/platforms/pc`, `/platforms/playstation`, `/platforms/xbox`, `/platforms/nintendo`.

## How it is built

### Rendering and caching

The app uses Cache Components with Partial Prerendering. Data functions in `src/lib/games.ts` are marked `'use cache'` with `cacheLife('hours')`, so their results become part of the static shell and RAWG is called a few times an hour, not once per visitor (the free tier allows 20,000 requests a month).

- Home and platform pages are fully static and revalidate hourly.
- Every game in the upcoming list is prerendered at build time. A game outside the list is served an instant shell on its first visit, rendered in the background and cached (ISR).
- Search reads `searchParams`, so it streams behind a `<Suspense>` boundary while the rest of the page stays static.

### Data layer

`src/lib/rawg/` keeps the third-party API at arm's length:

- `client.ts` is `server-only`, so the API key can't end up in a client bundle. Requests have a timeout and errors never include the URL, which carries the key.
- `schema.ts` validates every response with Zod. If RAWG changes its format, the app fails in one place instead of deep inside a component.
- `mappers.ts` converts responses into the app's own types (`src/lib/types.ts`). Components never see raw API data.
- Without `RAWG_API_KEY` the app runs on built-in demo data (`fixtures.ts`), so local development, CI and forks work without a key.

### SEO and AI visibility

- Metadata per page through `generateMetadata`, with canonical URLs and Open Graph images.
- JSON-LD as one `@graph` per page. A `VideoGame` is linked to its `WebPage`, the page to the `WebSite`, and the site to its `Organization` through stable `@id`s; store and official-site URLs go in `sameAs`. Values are escaped so data can't close the script tag.
- `sitemap.xml`, `robots.txt` and `llms.txt` (a plain-text map of the site for AI assistants) are generated from the same cached data.
- Unknown games show a not-found page marked `noindex` (crawlers, which Next.js renders without streaming, get a real 404 status), and renamed games get a permanent redirect to the new slug.

### Performance

- Cover art and screenshots go through `next/image`: AVIF/WebP in sizes matched to the layout, with the first two cards and the hero image prioritised.
- Trailers use a click-to-play facade. The page ships a poster, and the video element and its download only exist after the click; small screens get the 480p file.
- Fonts are self-hosted through `next/font`, and every Google tag loads only after consent.

### Analytics

Analytics is optional and GDPR-friendly:

- Google Consent Mode v2 starts with everything denied, and no Google script is loaded until the visitor clicks "Allow analytics".
- With `NEXT_PUBLIC_GTM_ID` the site pushes events to the `dataLayer` in Tag Manager format. `ev` is reset before every event, so parameters never leak between events.
- With only `NEXT_PUBLIC_GA_ID` it sends `gtag('event')`. It never does both, which would double-count in GA4.

Components stay free of analytics code. A single delegated listener tracks any element with `data-track="event"` and `data-track-*` parameters.

| Event | When | Parameters |
|---|---|---|
| `view_game` | a game page is shown | `game_slug` |
| `trailer_play` | the trailer starts | `game_slug` |
| `gallery_open` | a screenshot is opened | `game_slug`, `index` |
| `store_click` | an outbound store link is clicked (the conversion) | `game_slug`, `store` |
| `watchlist_add` / `watchlist_remove` | the bookmark is toggled | `game_slug` |
| `search` | the search results page is shown | `search_term` |
| `select_platform` | a platform filter is chosen | `platform` |
| `ai_referral` | the visit came from ChatGPT, Perplexity, Gemini, Copilot, Claude and others (once per visit) | `ai_source`, `landing_page` |

AI assistants are recognised by the referring domain or by `utm_source` (ChatGPT adds `utm_source=chatgpt.com` to the links it cites). UTM values are normalised before use.

### Security

- **Content Security Policy** in `next.config.ts`. It uses no nonces on purpose: a nonce has to be unique per request, which would force every page to render dynamically and give up the prerendered shell. Inline scripts are allowed, and every other source is limited to a short list: Google Tag Manager / GA4 and the Steam CDN that hosts trailers.
- **Other headers:** `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`, with clickjacking blocked through `frame-ancestors 'none'`.
- **Outbound links:** store links come from a third-party API, so each one must be `https` and point at that store's own domain. Anything else, including `javascript:` URLs and look-alike hosts, is dropped (`src/lib/stores.ts`).
- **Media hosts:** image and video URLs are checked the same way before they reach `next/image` or a `<video>` element.
- **Search API:** `/api/search` validates its input and is rate limited per client. The limiter is in-memory, so on serverless it protects the API quota from a single client rather than acting as a distributed limiter.
- **Analytics ids** are format-checked, because they are written into a script URL.

### Accessibility

The site has a skip link and semantic landmarks. Interactive parts use the right ARIA patterns:

- the search suggestions are an ARIA combobox;
- the countdown has `role="timer"`;
- the watchlist button uses `aria-pressed`;
- the screenshot lightbox is a `<dialog>`, with a focus trap, Escape and arrow keys.

Animations respect `prefers-reduced-motion`.

## Tests

```bash
npm test          # unit tests (Vitest)
npm run e2e       # end-to-end tests (Playwright, Chromium)
```

68 unit tests (Vitest) cover the logic most likely to break quietly:

- release windows and calendar-day countdowns, including daylight saving;
- API response mapping and validation;
- store and media URL allow-lists, including `javascript:` and look-alike hosts;
- JSON-LD output and escaping;
- UTM parsing and AI-assistant detection;
- the rate limiter;
- consent-gated tracking in both Tag Manager and gtag modes (jsdom).

End-to-end tests (Playwright, in `e2e/`) run against a production build on demo data and cover search suggestions, the search results page, and the watchlist: saving, reloading, and removing games.

CI (`.github/workflows/ci.yml`) runs lint, type checking, unit tests and a production build, and then the end-to-end tests, on every push and pull request.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: add RAWG_API_KEY for real data
npm run dev
```

Open http://localhost:3000. Without a key, a banner says the site is running on demo data.

| Script | What it does |
|---|---|
| `npm run dev` | development server |
| `npm run build` / `npm start` | production build and server |
| `npm run check` | lint, type check and unit tests |
| `npm run e2e` | end-to-end tests (Playwright) |

## Deployment

The app deploys to Vercel with no extra configuration. In the project settings, set `RAWG_API_KEY`, and optionally `NEXT_PUBLIC_GTM_ID` or `NEXT_PUBLIC_GA_ID`. The canonical URL comes from `VERCEL_PROJECT_PRODUCTION_URL`, or from `NEXT_PUBLIC_SITE_URL` for a custom domain.

## Data

Game data and images come from [RAWG](https://rawg.io). RAWG's terms require a link back on every page that shows its data; the footer has one.
