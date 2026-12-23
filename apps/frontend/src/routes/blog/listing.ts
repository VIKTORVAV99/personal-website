import {
  createBlogSchema,
  createCollectionPageSchema,
  createItemListSchema,
  createNodeRef,
} from "structured-data-generators";

import type { BlogPostMeta } from "#lib/blog.ts";

import { getAllPosts } from "#lib/blog.server.ts";
import { paginatePosts } from "#lib/blog.ts";
import { BLOG_DESCRIPTION, BLOG_URL } from "#lib/config.ts";
import { pageTitle } from "#lib/helpers/pageTitle.ts";
import { buildPaginationURLs } from "#lib/helpers/paginationURLs.ts";
import {
  pageBreadcrumbs,
  postId,
  postRef,
  SITE_BLOG_ID,
  SITE_BLOG_REF,
  SITE_OWNER_PERSON_REF,
  SITE_WEBSITE_REF,
} from "#lib/seo/nodes.server.ts";

/** Shared load logic for /blog and /blog/page/[page]. */
export const loadBlogListing = (page: number, posts: BlogPostMeta[] = getAllPosts()) => {
  const paginated = paginatePosts(posts, page);

  const { canonicalURL, prevURL, nextURL } = buildPaginationURLs(
    BLOG_URL,
    paginated.currentPage,
    paginated.totalPages,
  );

  const { breadcrumb, breadcrumbList } = pageBreadcrumbs(canonicalURL, { name: "Blog" });

  const structuredData = [
    createCollectionPageSchema({
      "@id": canonicalURL,
      inLanguage: "en",
      name: "Blog",
      description: BLOG_DESCRIPTION,
      url: canonicalURL,
      mainEntity: createItemListSchema(
        paginated.pagedPosts.map((p) => createNodeRef(postId(p.slug))),
      ),
      isPartOf: SITE_WEBSITE_REF,
      about: createNodeRef(SITE_BLOG_ID),
      breadcrumb,
    }),
    createBlogSchema({
      ...SITE_BLOG_REF,
      description: BLOG_DESCRIPTION,
      inLanguage: "en",
      author: SITE_OWNER_PERSON_REF,
      blogPost: paginated.pagedPosts.map(postRef),
    }),
    breadcrumbList,
  ];

  return {
    ...paginated,
    title: pageTitle(`Blog${page > 1 ? ` — Page ${page}` : ""}`),
    description: BLOG_DESCRIPTION,
    structuredData,
    canonicalURL,
    prevURL,
    nextURL,
  };
};
