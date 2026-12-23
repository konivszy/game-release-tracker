import "server-only";
import type { z } from "zod";

const BASE_URL = "https://api.rawg.io/api";
const TIMEOUT_MS = 10_000;

export class RawgError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "RawgError";
  }
}

/** Without a key the app runs on bundled demo data (local development, CI, forks). */
export function hasRawgKey() {
  return Boolean(process.env.RAWG_API_KEY);
}

type Params = Record<string, string | number | undefined>;

/**
 * GET a RAWG endpoint and return the parsed JSON body, or null on 404.
 * The key stays on the server: this module can't be imported by client components,
 * and errors never include the request URL (it carries the key).
 */
export async function rawgGetJson(path: string, params: Params = {}): Promise<unknown | null> {
  const key = process.env.RAWG_API_KEY;
  if (!key) throw new RawgError("RAWG_API_KEY is not set");

  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set("key", key);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(name, String(value));
  }

  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "application/json" } });
  } catch (err) {
    throw new RawgError(`RAWG ${path}: ${err instanceof Error ? err.name : "network error"}`);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new RawgError(`RAWG ${path}: HTTP ${res.status}`, res.status);
  return res.json();
}

/** rawgGetJson plus schema validation, so an API change fails here and not in a component. */
export async function rawgGet<S extends z.ZodType>(path: string, params: Params, schema: S): Promise<z.infer<S> | null> {
  const body = await rawgGetJson(path, params);
  if (body === null) return null;
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new RawgError(`RAWG ${path}: unexpected response shape`);
  return parsed.data;
}
