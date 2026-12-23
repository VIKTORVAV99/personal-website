import type { CollectionPageSchema, ItemListSchema } from "structured-data-generators";

import { describe, expect, it } from "bun:test";

import { PAGE_SIZE } from "#lib/blog.ts";
import { SITE_URL } from "#lib/config.ts";
import { SITE_BLOG_REF } from "#lib/seo/nodes.server.ts";

import { postsTagged } from "../../tests/fixtures/posts";
import { loadBlogListing } from "./listing";

const posts = postsTagged("post", PAGE_SIZE + 1);

const itemListOf = (data: ReturnType<typeof loadBlogListing>) =>
  (data.structuredData[0] as CollectionPageSchema).mainEntity as ItemListSchema;

describe("loadBlogListing", () => {
  it("lists only the current page's posts in the ItemList", () => {
    const page1 = itemListOf(loadBlogListing(1, posts));
    expect(page1.numberOfItems).toBe(PAGE_SIZE);
    expect(page1.itemListElement[0].item).toEqual({ "@id": `${SITE_URL}/blog/post-0#article` });

    const page2 = itemListOf(loadBlogListing(2, posts));
    expect(page2.numberOfItems).toBe(1);
    expect(page2.itemListElement.map((el) => el.item)).toEqual([
      { "@id": `${SITE_URL}/blog/post-${PAGE_SIZE}#article` },
    ]);
  });

  it("identifies each page by its canonical URL and links it to the one blog and its breadcrumbs", () => {
    const pageUrls = [`${SITE_URL}/blog`, `${SITE_URL}/blog/page/2`];

    for (const [i, url] of pageUrls.entries()) {
      const [page, blog, breadcrumbs] = loadBlogListing(i + 1, posts).structuredData;
      const breadcrumb = { "@id": `${url}#breadcrumb` };
      expect(page).toMatchObject({
        "@id": url,
        url,
        about: { "@id": `${SITE_URL}/blog#blog` },
        breadcrumb,
      });
      expect(blog).toMatchObject(SITE_BLOG_REF);
      expect(breadcrumbs).toMatchObject({ "@type": "BreadcrumbList", ...breadcrumb });
    }
  });

  it("titles page 1 without a page number and later pages with one", () => {
    expect(loadBlogListing(1, posts).title).toBe("Blog | Viktor Andersson");
    expect(loadBlogListing(2, posts).title).toBe("Blog — Page 2 | Viktor Andersson");
  });

  it("lists the current page's posts in the Blog node", () => {
    const slug = `post-${PAGE_SIZE}`;

    expect(loadBlogListing(2, posts).structuredData[1]).toMatchObject({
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
