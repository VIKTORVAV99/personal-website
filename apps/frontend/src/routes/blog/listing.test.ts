import type { CollectionPageSchema } from "structured-data-generators";

import { describe, expect, it } from "bun:test";

import type { BlogPostMeta } from "#lib/blog.ts";

import { PAGE_SIZE } from "#lib/blog.ts";
import { SITE_URL } from "#lib/config.ts";
import { SITE_BLOG_ID, SITE_BLOG_REF } from "#lib/seo/nodes.server.ts";

import { makePost } from "../../tests/fixtures/posts";
import { loadBlogListing } from "./listing";

const posts = (count: number): BlogPostMeta[] =>
  Array.from({ length: count }, (_, i) => makePost({ slug: `post-${i}` }));

const itemListOf = (data: ReturnType<typeof loadBlogListing>) =>
  (data.structuredData[0] as CollectionPageSchema).mainEntity;

describe("loadBlogListing", () => {
  it("lists only the current page's posts in the ItemList", () => {
    const all = posts(PAGE_SIZE + 1);

    const page1 = itemListOf(loadBlogListing(1, all));
    expect(page1.numberOfItems).toBe(PAGE_SIZE);
    expect(page1.itemListElement[0].item).toEqual({ "@id": `${SITE_URL}/blog/post-0#article` });

    const page2 = itemListOf(loadBlogListing(2, all));
    expect(page2.numberOfItems).toBe(1);
    expect(page2.itemListElement.map((el) => el.item)).toEqual([
      { "@id": `${SITE_URL}/blog/post-${PAGE_SIZE}#article` },
    ]);
  });

  it("identifies each page by its canonical URL and points it at the one blog", () => {
    const all = posts(PAGE_SIZE + 1);
    const pageUrls = [`${SITE_URL}/blog`, `${SITE_URL}/blog/page/2`];

    for (const [i, url] of pageUrls.entries()) {
      const [page, blog] = loadBlogListing(i + 1, all).structuredData;
      expect(page).toMatchObject({ "@id": url, url, about: { "@id": SITE_BLOG_ID } });
      expect(blog).toMatchObject(SITE_BLOG_REF);
    }
  });

  it("links each page to its own breadcrumbs", () => {
    const all = posts(PAGE_SIZE + 1);
    const pageUrls = [`${SITE_URL}/blog`, `${SITE_URL}/blog/page/2`];

    for (const [i, url] of pageUrls.entries()) {
      const [page, , breadcrumbs] = loadBlogListing(i + 1, all).structuredData;
      const id = `${url}#breadcrumb`;
      expect(page).toMatchObject({ breadcrumb: { "@id": id } });
      expect(breadcrumbs).toMatchObject({ "@type": "BreadcrumbList", "@id": id });
    }
  });

  it("lists the current page's posts in the Blog node", () => {
    const all = posts(PAGE_SIZE + 1);
    const slug = `post-${PAGE_SIZE}`;

    expect(loadBlogListing(2, all).structuredData[1]).toMatchObject({
      "@type": "Blog",
      blogPost: [
        {
          "@type": "BlogPosting",
          "@id": `${SITE_URL}/blog/${slug}#article`,
          headline: slug,
          description: slug,
          datePublished: "2026-01-01T00:00:00.000Z",
          url: `${SITE_URL}/blog/${slug}`,
        },
      ],
    });
  });
});
