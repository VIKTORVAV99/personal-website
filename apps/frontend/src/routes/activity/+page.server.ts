import { env } from "cloudflare:workers";
import { createBreadcrumbListSchema, createWebPageSchema } from "structured-data-generators";

import { fetchActivityServer } from "#lib/api.ts";
import { SITE_URL } from "#lib/config.ts";
import { SITE_WEBSITE_REF } from "#lib/seo/index.ts";

import type { PageServerLoad } from "./$types";

// Rendered per request (not prerendered like the rest of the site): the git log
// is the page's real content, so it must be in the HTML crawlers receive. The
// backend's 1-hour cache keeps the per-request cost off GitHub.
//
// Only full page loads wait for it, though. A client-side navigation gets the
// log as a streamed promise, so the page shell renders before the data is in.
export const prerender = false;

const description = "A live feed of my recently merged pull requests and opened issues.";

const structuredData = [
  createWebPageSchema({
    "@id": `${SITE_URL}/activity`,
    url: `${SITE_URL}/activity`,
    isPartOf: SITE_WEBSITE_REF,
  }),
  createBreadcrumbListSchema([{ name: "Home", url: SITE_URL }, { name: "Activity" }]),
];

export const load = (async ({ isDataRequest }) => {
  const backend = env.BACKEND;
  // No binding (e.g. build-time discovery or a misconfigured env) → null, which
  // the page renders as the git-flavored error state.
  const activity = backend ? fetchActivityServer(backend) : Promise.resolve(null);
  return {
    structuredData,
    description,
    // Streaming needs JavaScript to render what arrives, and hooks.server.ts
    // buffers HTML for its ETag anyway — so the HTML path awaits, and only the
    // __data.json path (a navigation inside the running app) streams.
    activity: isDataRequest ? activity : await activity,
  };
}) satisfies PageServerLoad;
