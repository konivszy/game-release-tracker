import { describe, expect, it } from "vitest";
import { safeImageUrl, sortByReleaseDate, toGameDetail, toGameSummary, toStoreLinks, toTrailer } from "@/lib/rawg/mappers";
import { rawgGameDetail } from "@/lib/rawg/schema";

const rawGame = {
  id: 42,
  slug: "hollow-lantern",
  name: "Hollow Lantern",
  released: "2027-02-01",
  tba: false,
  background_image: "https://media.rawg.io/media/games/abc.jpg",
  parent_platforms: [
    { platform: { id: 1, slug: "pc", name: "PC" } },
    { platform: { id: 2, slug: "playstation", name: "PlayStation" } },
    { platform: { id: 4, slug: "ios", name: "iOS" } },
  ],
  genres: [{ id: 3, slug: "horror", name: "Horror" }],
  added: 1200,
};

describe("toGameSummary", () => {
  it("maps RAWG fields to the domain type and drops platforms we don't track", () => {
    expect(toGameSummary(rawGame)).toEqual({
      id: 42,
      slug: "hollow-lantern",
      name: "Hollow Lantern",
      released: "2027-02-01",
      tba: false,
      image: "https://media.rawg.io/media/games/abc.jpg",
      platforms: ["pc", "playstation"],
      genres: [{ slug: "horror", name: "Horror" }],
      added: 1200,
    });
  });

  it("copes with the nulls RAWG returns for unannounced games", () => {
    const g = toGameSummary({ id: 1, slug: "x", name: "X", released: null, tba: true, background_image: null, parent_platforms: null, genres: null, added: null });
    expect(g).toMatchObject({ released: null, tba: true, image: null, platforms: [], genres: [], added: 0 });
  });
});

describe("safeImageUrl", () => {
  it("only lets images from the configured host through", () => {
    expect(safeImageUrl("https://media.rawg.io/media/a.jpg")).toBe("https://media.rawg.io/media/a.jpg");
    expect(safeImageUrl("http://media.rawg.io/media/a.jpg")).toBeNull();
    expect(safeImageUrl("https://evil.example/a.jpg")).toBeNull();
    expect(safeImageUrl(null)).toBeNull();
  });
});

describe("toTrailer", () => {
  it("picks the first trailer with a poster and an allowed video host", () => {
    const trailer = toTrailer([
      { id: 1, name: "Bad host", preview: "https://media.rawg.io/p1.jpg", data: { "480": null, max: "https://videos.example/1.mp4" } },
      { id: 2, name: "Launch trailer", preview: "https://media.rawg.io/p2.jpg", data: { "480": "https://steamcdn-a.akamaihd.net/480.mp4", max: "https://steamcdn-a.akamaihd.net/max.mp4" } },
    ]);
    expect(trailer).toEqual({
      name: "Launch trailer",
      poster: "https://media.rawg.io/p2.jpg",
      src480: "https://steamcdn-a.akamaihd.net/480.mp4",
      srcMax: "https://steamcdn-a.akamaihd.net/max.mp4",
    });
  });
  it("returns null when nothing is usable", () => {
    expect(toTrailer([])).toBeNull();
  });
});

describe("toStoreLinks", () => {
  it("maps store ids and drops unknown stores and unsafe URLs", () => {
    expect(
      toStoreLinks([
        { store_id: 1, url: "https://store.steampowered.com/app/1/" },
        { store_id: 3, url: "https://store.playstation.com/en-gb/concept/1" },
        { store_id: 999, url: "https://example.com/" },
        { store_id: 5, url: "javascript:alert(1)" },
      ]).map((s) => s.slug),
    ).toEqual(["steam", "playstation-store"]);
  });
});

describe("toGameDetail", () => {
  it("validates with the schema and keeps only https websites", () => {
    const detail = rawgGameDetail.parse({
      ...rawGame,
      description_raw: "  First paragraph.\n\nSecond.  ",
      website: "http://insecure.example",
      developers: [{ id: 1, slug: "pale-moth", name: "Pale Moth" }],
      publishers: [],
      esrb_rating: { id: 4, slug: "mature", name: "Mature" },
      metacritic: null,
    });
    const game = toGameDetail(detail, [{ id: 7, image: "https://media.rawg.io/s.jpg", width: 1920, height: 1080, is_deleted: false }], [], []);
    expect(game.description).toBe("First paragraph.\n\nSecond.");
    expect(game.website).toBeNull();
    expect(game.esrb).toBe("Mature");
    expect(game.screenshots).toEqual([{ id: 7, url: "https://media.rawg.io/s.jpg", width: 1920, height: 1080 }]);
  });
});

describe("sortByReleaseDate", () => {
  it("sorts by date, ties by anticipation, TBA last", () => {
    const sorted = sortByReleaseDate([
      { slug: "tba", released: null, tba: true, added: 9999 },
      { slug: "late", released: "2027-05-01", tba: false, added: 1 },
      { slug: "early-less", released: "2027-02-01", tba: false, added: 10 },
      { slug: "early-more", released: "2027-02-01", tba: false, added: 500 },
    ]);
    expect(sorted.map((g) => g.slug)).toEqual(["early-more", "early-less", "late", "tba"]);
  });
});
