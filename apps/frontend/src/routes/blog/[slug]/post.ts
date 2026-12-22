import { error } from "@sveltejs/kit";
import {
  createArticleSchema,
  createBreadcrumbListSchema,
  createNodeRef,
  createWebPageSchema,
} from "structured-data-generators";

import type { BlogPostMeta } from "#lib/blog.ts";

import { getAllPosts } from "#lib/blog.server.ts";
import { postURL } from "#lib/blog.ts";
import { SITE_URL } from "#lib/config.ts";
import { postRef, SITE_BLOG_REF, SITE_OWNER_PERSON_REF } from "#lib/seo/nodes.server.ts";

/** Load logic for /blog/[slug]. */
export const loadPost = (slug: string, posts: BlogPostMeta[] = getAllPosts()) => {
  const index = posts.findIndex((p) => p.slug === slug.toLowerCase());
  if (index === -1) throw error(404, `Post "${slug}" not found`);

  const post = posts[index];
  // Build the canonical from the post's own slug, not the param, so a
  // mixed-case request can never become its own canonical URL.
  const canonicalURL = postURL(post.slug);
  const breadcrumb = createNodeRef(`${canonicalURL}#breadcrumb`);
  const datePublished = new Date(post.date).toISOString();
  const dateModified = new Date(post.last_updated || post.date).toISOString();

  const prevPost =
    index > 0 ? { slug: posts[index - 1].slug, title: posts[index - 1].title } : undefined;
  const nextPost =
    index < posts.length - 1
      ? { slug: posts[index + 1].slug, title: posts[index + 1].title }
      : undefined;

  const image = post.image ? new URL(post.image, SITE_URL).href : undefined;

  return {
    slug: post.slug,
    moduleSlug: post.moduleSlug,
    metadata: {
      title: post.title,
      seo_title: post.seo_title,
      description: post.description,
      date: post.date,
      last_updated: post.last_updated,
      tags: post.tags,
    },
    readingTime: post.readingTime,
    image,
    imageAlt: post.image_alt,
    canonicalURL,
    datePublished,
    dateModified,
    structuredData: [
      createArticleSchema({
        ...postRef(post),
        inLanguage: "en",
        dateModified,
        author: SITE_OWNER_PERSON_REF,
        publisher: SITE_OWNER_PERSON_REF,
        keywords: post.tags,
        mainEntityOfPage: createWebPageSchema({ "@id": canonicalURL, breadcrumb }),
        isPartOf: SITE_BLOG_REF,
        image,
        wordCount: post.wordCount,
        timeRequired: `PT${post.readingTime}M`,
      }),
      createBreadcrumbListSchema(
        [
          { name: "Home", url: SITE_URL },
          { name: "Blog", url: `${SITE_URL}/blog` },
          { name: post.title },
        ],
        breadcrumb,
      ),
    ],
    prevPost,
    nextPost,
  };
};
