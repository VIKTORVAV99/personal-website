import {
  createArticleSchema,
  createBlogSchema,
  createPersonSchema,
  createWebSiteSchema,
} from "structured-data-generators";

import type { BlogPostMeta } from "#lib/blog.ts";

import { postURL } from "#lib/blog.ts";
import { SITE_AUTHOR, SITE_URL } from "#lib/config.ts";

export const SITE_OWNER_PERSON_REF = createPersonSchema({
  "@id": `${SITE_URL}/#person`,
  name: SITE_AUTHOR,
  url: SITE_URL,
});

/** Slim version of the WebSite node declared on the home page. */
export const SITE_WEBSITE_REF = createWebSiteSchema({
  "@id": `${SITE_URL}/#website`,
  name: SITE_AUTHOR,
  url: SITE_URL,
});

export const SITE_BLOG_ID = `${SITE_URL}/blog#blog`;

/** Slim version of the Blog node declared on the blog listing pages. */
export const SITE_BLOG_REF = createBlogSchema({
  "@id": SITE_BLOG_ID,
  name: "Blog",
  url: `${SITE_URL}/blog`,
  isPartOf: SITE_WEBSITE_REF,
});

/** `@id` of a post's BlogPosting node. */
export const postId = (slug: string): string => `${postURL(slug)}#article`;

/** Slim version of the BlogPosting node declared on the post's page. */
export const postRef = (post: BlogPostMeta) =>
  createArticleSchema({
    "@id": postId(post.slug),
    headline: post.title,
    description: post.description,
    datePublished: new Date(post.date).toISOString(),
    url: postURL(post.slug),
  });
