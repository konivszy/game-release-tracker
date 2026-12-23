import type { NextRequest } from "next/server";
import { createYoga } from "graphql-yoga";
import { schema } from "@/lib/graphql/schema";
import { createRateLimiter } from "@/lib/rate-limit";

/** Public read-only GraphQL endpoint over the upcoming games data. GraphiQL is off, so the browser UI isn't exposed. */
const yoga = createYoga({
  schema,
  graphqlEndpoint: "/api/graphql",
  graphiql: false,
  landingPage: false,
});

const allow = createRateLimiter({ limit: 30, windowMs: 60_000 });

async function handle(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = allow(ip);
  if (!limit.ok) {
    return Response.json(
      { errors: [{ message: "Too many requests" }] },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterS) } },
    );
  }
  return yoga.fetch(request);
}

export { handle as GET, handle as POST };
