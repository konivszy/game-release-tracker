import { addDays, toIsoDate } from "@/lib/dates";
import type { PlatformSlug } from "@/lib/platforms";
import type { GameDetail } from "@/lib/types";

/**
 * Demo data used when RAWG_API_KEY is not set (local development, CI, forks).
 * The games are made up. Release dates are relative to "now", so the demo
 * always has something coming this week, this month and later.
 */

type Seed = {
  name: string;
  inDays: number | null;
  platforms: PlatformSlug[];
  genres: string[];
  added: number;
  developer: string;
  cover: number;
  blurb: string;
};

const SEEDS: Seed[] = [
  { name: "Ashen Meridian", inDays: 5, platforms: ["pc", "playstation", "xbox"], genres: ["Action", "RPG"], added: 9200, developer: "Northgate Interactive", cover: 1, blurb: "A dark fantasy action RPG set in a city that relives its last day every night." },
  { name: "Neon Drift Rally", inDays: 12, platforms: ["pc", "xbox"], genres: ["Racing"], added: 4100, developer: "Overclock Games", cover: 2, blurb: "Arcade rally racing through rain-soaked megacities, with a rival AI that learns your lines." },
  { name: "Hollow Lantern", inDays: 2, platforms: ["pc", "playstation"], genres: ["Horror", "Adventure"], added: 3800, developer: "Pale Moth", cover: 3, blurb: "A first-person horror walk through a lighthouse where the light shows what isn't there." },
  { name: "Starward Salvage", inDays: 41, platforms: ["pc"], genres: ["Simulation"], added: 6100, developer: "Drydock Labs", cover: 4, blurb: "Cut apart derelict spaceships piece by piece and sell what survives the trip home." },
  { name: "Pocket Paladins", inDays: 27, platforms: ["nintendo"], genres: ["RPG"], added: 2900, developer: "Little Banner", cover: 5, blurb: "A cosy turn-based RPG about a party of tiny knights guarding a bakery." },
  { name: "Gridlock Tactics", inDays: 74, platforms: ["pc", "playstation", "xbox", "nintendo"], genres: ["Strategy"], added: 2300, developer: "Square Mile", cover: 6, blurb: "Turn-based squad tactics on a city map where every street closure changes the fight." },
  { name: "Orbital Freight", inDays: 160, platforms: ["pc", "xbox"], genres: ["Simulation", "Indie"], added: 1700, developer: "Lagrange Point", cover: 4, blurb: "Plan cargo routes between moons and keep a tiny shipping company afloat." },
  { name: "Mossling", inDays: 19, platforms: ["pc", "nintendo"], genres: ["Platformer", "Indie"], added: 3300, developer: "Fernhouse", cover: 5, blurb: "A hand-drawn platformer about a small creature regrowing a burnt forest." },
  { name: "Ironclad Skies", inDays: null, platforms: ["pc", "playstation", "xbox"], genres: ["Shooter"], added: 7600, developer: "Rivet Works", cover: 1, blurb: "Airship combat with destructible hulls and a crew you have to keep alive." },
  { name: "Tidewater Tales", inDays: 230, platforms: ["playstation", "nintendo"], genres: ["Adventure"], added: 1500, developer: "Harbour Lights", cover: 3, blurb: "A narrative adventure told by the residents of a fishing village, one tide at a time." },
];

const GENRE_SLUG = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function fixtureGames(now: Date): GameDetail[] {
  return SEEDS.map((s, i) => {
    const slug = slugify(s.name);
    return {
      id: 900_000 + i,
      slug,
      name: s.name,
      released: s.inDays === null ? null : toIsoDate(addDays(now, s.inDays)),
      tba: s.inDays === null,
      image: `/demo/cover-${s.cover}.svg`,
      platforms: s.platforms,
      genres: s.genres.map((g) => ({ slug: GENRE_SLUG(g), name: g })),
      added: s.added,
      description: `${s.blurb}\n\nThis is demo data: set RAWG_API_KEY to see real upcoming releases.`,
      website: null,
      developers: [{ slug: slugify(s.developer), name: s.developer }],
      publishers: [{ slug: slugify(s.developer), name: s.developer }],
      esrb: null,
      metacritic: null,
      screenshots: [1, 2, 3].map((n) => ({
        id: 900_000 + i * 10 + n,
        url: `/demo/cover-${((s.cover + n - 1) % 6) + 1}.svg`,
        width: 1280,
        height: 720,
      })),
      trailer: null,
      stores: s.platforms.includes("pc") ? [{ slug: "steam", name: "Steam", url: "https://store.steampowered.com/" }] : [],
    };
  });
}
