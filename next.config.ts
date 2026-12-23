import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy without nonces. Nonces need every page rendered per
 * request, which rules out the prerendered static shell (PPR) this site is built
 * on, so inline scripts are allowed and everything else is locked to a short
 * list of hosts: Google Tag Manager / GA4 (loaded only after consent) and the
 * Steam CDN that serves trailers. Images from RAWG go through /_next/image,
 * so they count as 'self'.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com",
  "font-src 'self'",
  "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
  "media-src 'self' https://steamcdn-a.akamaihd.net https://cdn.akamai.steamstatic.com https://video.akamai.steamstatic.com",
  "frame-src https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Safari rewrites every subresource request to https, which breaks any server that only speaks http (a local build, for example).
  // Vercel serves the site over https, so the directive is added only when building there.
  ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "media.rawg.io", pathname: "/media/**" },
      { protocol: "https", hostname: "shared.akamai.steamstatic.com", pathname: "/store_item_assets/**" },
      { protocol: "https", hostname: "shared.steamstatic.com", pathname: "/store_item_assets/**" },
    ],
    formats: ["image/avif", "image/webp"],
    // RAWG images don't change under the same URL; keep optimised copies for 30 days.
    minimumCacheTTL: 2_592_000,
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
