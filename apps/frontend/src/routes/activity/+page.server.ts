import { env } from "cloudflare:workers";
import {
  createBreadcrumbListSchema,
  createNodeRef,
  createWebPageSchema,
} from "structured-data-generators";

import { fetchActivityServer } from "#lib/api.ts";
import { SITE_URL } from "#lib/config.ts";
import { SITE_OWNER_PERSON_REF, SITE_WEBSITE_REF } from "#lib/seo/nodes.server.ts";

import type { PageServerLoad } from "./$types";

// Rendered per request (not prerendered like the rest of the site): the git log
// is the page's real content, so it must be in the HTML crawlers receive. The
// backend's 1-hour cache keeps the per-request cost off GitHub.
export const prerender = false;

const description = "A live feed of my recently merged pull requests and opened issues.";

const pageUrl = `${SITE_URL}/activity`;
const breadcrumb = createNodeRef(`${pageUrl}#breadcrumb`);

const structuredData = [
  createWebPageSchema({
    "@id": pageUrl,
    url: pageUrl,
    name: "Activity",
    description,
    inLanguage: "en",
    isPartOf: SITE_WEBSITE_REF,
    about: SITE_OWNER_PERSON_REF,
    breadcrumb,
  }),
  createBreadcrumbListSchema([{ name: "Home", url: SITE_URL }, { name: "Activity" }], breadcrumb),
];

export const load = (async ({ isDataRequest }) => {
  const activity = fetchActivityServer(env.BACKEND);
  return {
    structuredData,
    description,
    // Streamed on a client-side navigation, so the shell renders first. The HTML
    // path awaits: streaming needs JavaScript, and hooks.server.ts buffers HTML.
    activity: isDataRequest ? activity : await activity,
  };
}) satisfies PageServerLoad;
