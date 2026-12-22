import {
  createArticleSchema,
  createBlogSchema,
  createBreadcrumbListSchema,
  createCollectionPageSchema,
  createNodeRef,
  createUrlItemListSchema,
} from "structured-data-generators";

import type { BlogPostMeta } from "#lib/blog.ts";

import { getAllPosts } from "#lib/blog.server.ts";
import { paginatePosts } from "#lib/blog.ts";
import { BLOG_DESCRIPTION, SITE_URL } from "#lib/config.ts";
import { buildPaginationURLs } from "#lib/helpers/paginationURLs.ts";
import {
  postId,
  SITE_BLOG_ID,
  SITE_BLOG_REF,
  SITE_OWNER_PERSON_REF,
  SITE_WEBSITE_REF,
} from "#lib/seo/index.ts";

/** Shared load logic for /blog and /blog/page/[page]. */
export const loadBlogListing = (page: number, posts: BlogPostMeta[] = getAllPosts()) => {
  const paginated = paginatePosts(posts, page);

  const { canonicalURL, prevURL, nextURL } = buildPaginationURLs(
    `${SITE_URL}/blog`,
    paginated.currentPage,
    paginated.totalPages,
  );

  const structuredData = [
    createCollectionPageSchema({
      "@id": canonicalURL,
      inLanguage: "en",
      name: "Blog",
      description: BLOG_DESCRIPTION,
      url: canonicalURL,
      mainEntity: createUrlItemListSchema(
        paginated.pagedPosts.map((p) => `${SITE_URL}/blog/${p.slug}`),
      ),
      isPartOf: SITE_WEBSITE_REF,
      about: createNodeRef(SITE_BLOG_ID),
    }),
    createBlogSchema({
      ...SITE_BLOG_REF,
      description: BLOG_DESCRIPTION,
      inLanguage: "en",
      author: SITE_OWNER_PERSON_REF,
      blogPost: paginated.pagedPosts.map((p) =>
        createArticleSchema({
          "@id": postId(p.slug),
          headline: p.title,
          description: p.description,
          datePublished: new Date(p.date).toISOString(),
          url: `${SITE_URL}/blog/${p.slug}`,
        }),
      ),
    }),
    createBreadcrumbListSchema([{ name: "Home", url: SITE_URL }, { name: "Blog" }]),
  ];

  return {
    ...paginated,
    description: BLOG_DESCRIPTION,
    structuredData,
    canonicalURL,
    prevURL,
    nextURL,
  };
};
