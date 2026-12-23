import { GraphQLError } from "graphql";
import { createSchema } from "graphql-yoga";
import { getGame, getUpcomingGames } from "@/lib/games";
import type { PlatformSlug } from "@/lib/platforms";
import type { GameDetail, GameSummary } from "@/lib/types";

/**
 * The site's data as GraphQL, for other front-ends. Resolvers call the same
 * cached functions the pages use, so both share one cache and one RAWG budget.
 */

const DEFAULT_LIMIT = 40;
/** Each uncached slug costs several RAWG requests, so a single query can't ask for many at once. */
const MAX_SLUGS = 20;

const typeDefs = /* GraphQL */ `
  enum Platform {
    pc
    playstation
    xbox
    nintendo
  }

  type Genre {
    slug: String!
    name: String!
  }

  type Game {
    id: Int!
    slug: String!
    name: String!
    "ISO date (YYYY-MM-DD), null when unknown."
    released: String
    tba: Boolean!
    image: String
    platforms: [Platform!]!
    genres: [Genre!]!
    "How many RAWG users added the game to a list."
    added: Int!
    "Only filled by game(slug:) and games(slugs:), null in lists."
    description: String
    website: String
  }

  type Query {
    upcomingGames(platform: Platform, limit: Int = 40): [Game!]!
    game(slug: String!): Game
    games(slugs: [String!]!): [Game!]!
  }
`;

type Detail = GameSummary & Partial<Pick<GameDetail, "description" | "website">>;

export const schema = createSchema({
  typeDefs,
  resolvers: {
    Query: {
      upcomingGames: async (_: unknown, args: { platform?: PlatformSlug | null; limit?: number }) => {
        const { games } = await getUpcomingGames(args.platform ?? undefined);
        const limit = Math.min(Math.max(args.limit ?? DEFAULT_LIMIT, 1), DEFAULT_LIMIT);
        return games.slice(0, limit);
      },
      game: async (_: unknown, { slug }: { slug: string }): Promise<Detail | null> => {
        const lookup = await getGame(slug);
        return lookup.kind === "game" ? lookup.game : null;
      },
      games: async (_: unknown, { slugs }: { slugs: string[] }): Promise<Detail[]> => {
        if (slugs.length > MAX_SLUGS) throw new GraphQLError(`At most ${MAX_SLUGS} slugs per query`);
        const lookups = await Promise.all(slugs.map((slug) => getGame(slug)));
        return lookups.flatMap((lookup) => (lookup.kind === "game" ? [lookup.game] : []));
      },
    },
  },
});
