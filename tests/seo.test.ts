import { describe, expect, it } from "vitest";
import { gameJsonLd, serializeJsonLd, summarise } from "@/lib/seo";
import type { GameDetail } from "@/lib/types";

const game: GameDetail = {
  id: 1,
  slug: "hollow-lantern",
  name: "Hollow Lantern",
  released: "2027-02-01",
  tba: false,
  image: "https://media.rawg.io/a.jpg",
  platforms: ["pc", "nintendo"],
  genres: [{ slug: "horror", name: "Horror" }],
  added: 10,
  description: "A lighthouse horror game.\n\nMore text.",
  website: "https://hollowlantern.example",
  developers: [{ slug: "pale-moth", name: "Pale Moth" }],
  publishers: [{ slug: "pale-moth", name: "Pale Moth" }],
  esrb: null,
  metacritic: null,
  screenshots: [],
  trailer: null,
  stores: [{ slug: "steam", name: "Steam", url: "https://store.steampowered.com/app/1/" }],
};

describe("gameJsonLd", () => {
  it("describes the game as a VideoGame linked to its page and the site", () => {
    const [videoGame, page] = gameJsonLd(game)["@graph"] as unknown as Record<string, unknown>[];
    expect(videoGame).toMatchObject({
      "@type": "VideoGame",
      name: "Hollow Lantern",
      gamePlatform: ["PC", "Nintendo Switch"],
      datePublished: "2027-02-01",
      sameAs: ["https://hollowlantern.example", "https://store.steampowered.com/app/1/"],
    });
    expect(page).toMatchObject({ "@type": "WebPage", mainEntity: { "@id": `${String(page["@id"])}#game` } });
  });

  it("leaves datePublished out for TBA games", () => {
    const [videoGame] = gameJsonLd({ ...game, tba: true })["@graph"] as unknown as Record<string, unknown>[];
    expect(videoGame.datePublished).toBeUndefined();
  });
});

describe("serializeJsonLd", () => {
  it("escapes < so data can't close the script tag", () => {
    expect(serializeJsonLd({ name: "</script><script>alert(1)</script>" })).not.toContain("<");
  });
});

describe("summarise", () => {
  it("returns the first paragraph cut at a word boundary", () => {
    expect(summarise("Short one.\n\nSecond.")).toBe("Short one.");
    expect(summarise("word ".repeat(60), 20)).toBe("word word word word…");
  });
});
