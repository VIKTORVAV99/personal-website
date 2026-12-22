import {
  createBlogSchema,
  createPersonSchema,
  createWebSiteSchema,
  type NodeRefSchema,
  type WebSiteSchema,
} from "structured-data-generators";

import { SITE_AUTHOR, SITE_URL } from "#lib/config.ts";

/** robots directives, one per indexing policy. Pages pick a policy; they never spell out directives. */
export const ROBOTS = {
  default: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  /** Listings too thin to index, still crawled so they pass equity to the posts they link. */
  thinArchive: "noindex, follow",
  error: "noindex, nofollow",
} as const;

export type Robots = (typeof ROBOTS)[keyof typeof ROBOTS];

export const SITE_OWNER_PERSON_REF = createPersonSchema({
  "@id": `${SITE_URL}/#person`,
  name: SITE_AUTHOR,
  url: SITE_URL,
});

/** Slim version of the WebSite node declared on the home page. */
export const SITE_WEBSITE_REF: WebSiteSchema & NodeRefSchema = {
  ...createWebSiteSchema({ name: SITE_AUTHOR, url: SITE_URL }),
  "@id": `${SITE_URL}/#website`,
};

export const SITE_BLOG_ID = `${SITE_URL}/#blog`;

/** Slim version of the Blog node declared on the blog listing pages. */
export const SITE_BLOG_REF = createBlogSchema({
  "@id": SITE_BLOG_ID,
  name: "Blog",
  url: `${SITE_URL}/blog`,
  isPartOf: SITE_WEBSITE_REF,
});

/** `@id` of a post's BlogPosting node, shared by the post page and the blog listing. */
export const postId = (slug: string): string => `${SITE_URL}/blog/${slug}#article`;
