import { cacheLife } from "next/cache";
import { formatReleaseDate } from "@/lib/dates";
import { getUpcomingGames } from "@/lib/games";
import { PLATFORM_FAMILIES } from "@/lib/platforms";
import { absoluteUrl, SITE } from "@/lib/site";

/** /llms.txt: a plain-text map of the site for AI assistants (llmstxt.org format). */
async function body() {
  "use cache";
  cacheLife("hours");
  const { games } = await getUpcomingGames();
  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    "Release dates come from the RAWG Video Games Database and refresh hourly. Dates far in the future may be placeholders.",
    "",
    "## Lists",
    "",
    `- [Upcoming game releases](${absoluteUrl("/")}): most anticipated games of the next 12 months, in release order`,
    ...PLATFORM_FAMILIES.map((p) => `- [Upcoming ${p.name} games](${absoluteUrl(`/platforms/${p.slug}`)})`),
    "",
    "## Upcoming games",
    "",
    ...games.map((g) => `- [${g.name}](${absoluteUrl(`/games/${g.slug}`)}): ${formatReleaseDate(g.released, g.tba)}`),
    "",
  ];
  return lines.join("\n");
}

export async function GET() {
  return new Response(await body(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
