// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** The analytics client reads its ids at import time, so each test imports a fresh copy. */
async function load(env: { gtm?: string; ga?: string }) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GTM_ID", env.gtm ?? "");
  vi.stubEnv("NEXT_PUBLIC_GA_ID", env.ga ?? "");
  return import("@/lib/client/analytics");
}

const scripts = () => Array.from(document.head.querySelectorAll("script")).map((s) => s.src);

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = "";
  window.dataLayer = [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
});

afterEach(() => vi.unstubAllEnvs());

describe("track", () => {
  it("sends nothing and loads nothing before consent", async () => {
    const { track } = await load({ gtm: "GTM-ABC1234" });
    track("store_click", { store: "steam" });
    expect(window.dataLayer).toEqual([]);
    expect(scripts()).toEqual([]);
  });

  it("with Tag Manager: loads gtm.js only after consent and resets `ev` before each event", async () => {
    const { saveConsent, track } = await load({ gtm: "GTM-ABC1234" });
    saveConsent("granted");
    expect(scripts()).toEqual(["https://www.googletagmanager.com/gtm.js?id=GTM-ABC1234"]);

    track("store_click", { store: "steam", game_slug: "hollow-lantern" });
    const last = JSON.parse(JSON.stringify(window.dataLayer.slice(-2)));
    expect(last).toEqual([{ ev: null }, { event: "store_click", ev: { page_path: "/", store: "steam", game_slug: "hollow-lantern" } }]);
    // no gtag('event') command next to the dataLayer push, or GA4 in GTM would count it twice
    expect(window.dataLayer.some((e) => (e as IArguments)[0] === "event")).toBe(false);
  });

  it("with GA4 only: loads gtag.js and sends gtag('event')", async () => {
    const { saveConsent, track } = await load({ ga: "G-ABC1234" });
    saveConsent("granted");
    expect(scripts()).toEqual(["https://www.googletagmanager.com/gtag/js?id=G-ABC1234"]);
    track("trailer_play", { game_slug: "mossling" });
    const commands = window.dataLayer.map((e) => Array.from(e as IArguments));
    expect(commands).toContainEqual(["consent", "update", { analytics_storage: "granted" }]);
    expect(commands.at(-1)).toEqual(["event", "trailer_play", { page_path: "/", game_slug: "mossling" }]);
  });

  it("stays silent after the visitor declines", async () => {
    const { saveConsent, track } = await load({ ga: "G-ABC1234" });
    saveConsent("denied");
    track("trailer_play", { game_slug: "mossling" });
    expect(scripts()).toEqual([]);
    expect(window.dataLayer.map((e) => Array.from(e as IArguments))).toEqual([["consent", "update", { analytics_storage: "denied" }]]);
  });

  it("ignores ids in the wrong format, since they are written into a script URL", async () => {
    const { saveConsent } = await load({ gtm: "GTM-1'><script>", ga: "not-an-id" });
    saveConsent("granted");
    expect(scripts()).toEqual([]);
  });
});
