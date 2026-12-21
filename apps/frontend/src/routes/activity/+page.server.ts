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
  const activity = fetchActivityServer(env.BACKEND);
  return {
    structuredData,
    description,
    // The HTML path awaits: streaming needs JavaScript to render what arrives,
    // and hooks.server.ts buffers HTML for its ETag anyway.
    activity: isDataRequest ? activity : await activity,
  };
}) satisfies PageServerLoad;
