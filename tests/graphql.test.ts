import { createYoga } from "graphql-yoga";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { schema } from "@/lib/graphql/schema";
import { getGame, getUpcomingGames } from "@/lib/games";
import type { GameDetail, GameSummary } from "@/lib/types";

vi.mock("@/lib/games", () => ({ getGame: vi.fn(), getUpcomingGames: vi.fn() }));

const summary = (slug: string): GameSummary => ({
  id: 1,
  slug,
  name: slug.toUpperCase(),
  released: "2027-02-01",
  tba: false,
  image: null,
  platforms: ["pc", "xbox"],
  genres: [{ slug: "action", name: "Action" }],
  added: 10,
});

const detail = (slug: string): GameDetail => ({
  ...summary(slug),
  description: "A game.",
  website: null,
  developers: [],
  publishers: [],
  esrb: null,
  metacritic: null,
  screenshots: [],
  trailer: null,
  stores: [],
});

const yoga = createYoga({ schema, graphiql: false, landingPage: false });

/** Runs the query through the same Yoga instance the route uses, so the test covers the real execution path. */
async function run(query: string, variables?: Record<string, unknown>): Promise<{ data?: unknown; errors?: { message: string }[] }> {
  const res = await yoga.fetch("http://test/api/graphql", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  return res.json();
}

beforeEach(() => {
  vi.mocked(getUpcomingGames).mockReset();
  vi.mocked(getGame).mockReset();
});

describe("upcomingGames", () => {
  it("maps platforms to the enum and caps the limit", async () => {
    vi.mocked(getUpcomingGames).mockResolvedValue({ games: Array.from({ length: 50 }, (_, i) => summary(`g${i}`)), total: 50 });
    const result = await run("{ upcomingGames(platform: pc, limit: 500) { slug platforms description } }");
    expect(result.errors).toBeUndefined();
    const games = (result.data as { upcomingGames: { slug: string; platforms: string[]; description: string | null }[] }).upcomingGames;
    expect(games).toHaveLength(40);
    expect(games[0]).toMatchObject({ slug: "g0", platforms: ["pc", "xbox"], description: null });
    expect(getUpcomingGames).toHaveBeenCalledWith("pc");
  });

  it("rejects platforms outside the enum", async () => {
    const result = await run("{ upcomingGames(platform: atari) { slug } }");
    expect(result.errors?.length).toBeGreaterThan(0);
  });
});

describe("game", () => {
  it("returns the detail with description, or null for an unknown slug", async () => {
    vi.mocked(getGame).mockResolvedValueOnce({ kind: "game", game: detail("fable") }).mockResolvedValueOnce({ kind: "missing" });
    const result = await run('{ found: game(slug: "fable") { name description } missing: game(slug: "nope") { name } }');
    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({ found: { name: "FABLE", description: "A game." }, missing: null });
  });
});

describe("games", () => {
  it("skips slugs that are missing or redirected", async () => {
    vi.mocked(getGame)
      .mockResolvedValueOnce({ kind: "game", game: detail("a") })
      .mockResolvedValueOnce({ kind: "redirect", slug: "b-new" });
    const result = await run('query ($s: [String!]!) { games(slugs: $s) { slug } }', { s: ["a", "b"] });
    expect(result.data).toEqual({ games: [{ slug: "a" }] });
  });

  it("refuses more slugs than one query may ask for", async () => {
    const slugs = Array.from({ length: 21 }, (_, i) => `s${i}`);
    const result = await run("query ($s: [String!]!) { games(slugs: $s) { slug } }", { s: slugs });
    // Yoga masks errors it doesn't recognise, so the test checks the outcome, not the wording.
    expect(result.errors?.length).toBeGreaterThan(0);
    expect(getGame).not.toHaveBeenCalled();
  });
});
