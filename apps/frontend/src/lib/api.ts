import type { env } from "cloudflare:workers";
import type { AppType, LogLimit } from "portfolio-backend";

import { hc, type InferResponseType } from "hono/client";

// Binds the backend's AppType once: reused to build a per-request server client
// (fetchActivityServer) and to derive the response DTOs below. The backend
// package exports types and nothing else, so these describe the JSON actually
// received over the wire.
const createClient = hc<AppType>;

type Client = ReturnType<typeof createClient>;
export type ActivityResponse = InferResponseType<Client["github"]["activity"]["$get"], 200>;
export type LatestActivity = ActivityResponse["log"][number];
export type Contributions = ActivityResponse["contributions"];

// How many entries the log holds at most — the `-n` in the page's prompt, which
// renders before any data has arrived. The backend owns the number; this copy
// is checked against its literal type, so changing one without the other fails
// the type check rather than leaving the prompt quietly wrong.
export const LOG_LIMIT = 15 satisfies LogLimit;

// The BACKEND service binding, sourced from its one declaration in cloudflare.d.ts
// (Fetcher itself is a workers-types global the frontend tsconfig doesn't carry).
// It is optional there: build-time discovery and a misconfigured env have none.
export type BackendBinding = (typeof env)["BACKEND"];

// The /activity page fetches server-side, straight over the BACKEND service
// binding — no public URL, no proxy. A 200 is a usable body; anything else (no
// binding, a thrown fetch, another status) means "no data", which the page
// renders as its error state.
//
// Never rejects: the page streams this promise on client-side navigations, and
// a streamed promise that rejects before rendering starts can take the server
// down as an unhandled rejection.
export const fetchActivityServer = async (
  backend: BackendBinding,
): Promise<ActivityResponse | null> => {
  if (!backend) return null;
  try {
    const client = createClient("https://portfolio-backend", {
      fetch: backend.fetch.bind(backend) as typeof globalThis.fetch,
    });
    const response = await client.github.activity.$get();
    return response.status === 200 ? await response.json() : null;
  } catch (error) {
    console.error("fetchActivityServer: backend unreachable", error);
    return null;
  }
};

// The one place that decides when the contributions summary is worth showing;
// doubles as the type guard that narrows away the null.
export const hasContributions = (
  contributions: Contributions,
): contributions is NonNullable<Contributions> =>
  contributions !== null && contributions.publicCount + contributions.privateCount > 0;
