import type { CollectionPageSchema } from "structured-data-generators";

import { describe, expect, it } from "bun:test";

import { PAGE_SIZE, TAG_INDEX_MIN_POSTS } from "#lib/blog.ts";
import { ROBOTS } from "#lib/seo/index.ts";
import { SITE_BLOG_REF } from "#lib/seo/nodes.server.ts";

import { postsTagged } from "../../../../tests/fixtures/posts";
import { loadTagListing } from "./listing";

describe("loadTagListing", () => {
  it("slugifies the tag param rather than only lowercasing it", () => {
    const data = loadTagListing("Google Cloud", 1, postsTagged("google-cloud", 1));
    expect(data.tag).toBe("google-cloud");
    expect(data.canonicalURL).toBe("https://viktor.andersson.tech/blog/tag/google-cloud");
    expect(data.pagedPosts).toHaveLength(1);
  });

  it("derives displayTag from the newest matching post's raw tag", () => {
    const posts = postsTagged("google-cloud", 2, (i) =>
      i === 0 ? ["Google Cloud"] : ["google-cloud"],
    );
    expect(loadTagListing("google-cloud", 1, posts).displayTag).toBe("Google Cloud");
  });

  it("thins the robots directive below the threshold", () => {
    const posts = postsTagged("vite", TAG_INDEX_MIN_POSTS - 1);
    expect(loadTagListing("vite", 1, posts).robots).toBe(ROBOTS.thinArchive);
  });

  it("lists only the current page's posts in the ItemList, each with its own details", () => {
    const posts = postsTagged("vite", PAGE_SIZE + 1);
    const data = loadTagListing("vite", 2, posts);
    const mainEntity = (data.structuredData[0] as CollectionPageSchema).mainEntity;
    expect(mainEntity.numberOfItems).toBe(1);
    expect(mainEntity.itemListElement.map((el) => el.item)).toEqual([
      {
        "@type": "BlogPosting",
        "@id": `https://viktor.andersson.tech/blog/vite-${PAGE_SIZE}#article`,
        headline: `vite-${PAGE_SIZE}`,
        description: `vite-${PAGE_SIZE}`,
        datePublished: "2026-01-01T00:00:00.000Z",
        url: `https://viktor.andersson.tech/blog/vite-${PAGE_SIZE}`,
      },
    ]);
  });

  it("makes the tag page part of the blog", () => {
    const [page] = loadTagListing("vite", 1, postsTagged("vite", 1)).structuredData;
    expect(page).toMatchObject({ "@type": "CollectionPage", isPartOf: SITE_BLOG_REF });
  });

  it("identifies each page by its canonical URL and links it to its own breadcrumbs", () => {
    const posts = postsTagged("vite", PAGE_SIZE + 1);
    const tagURL = "https://viktor.andersson.tech/blog/tag/vite";

    for (const [i, url] of [tagURL, `${tagURL}/page/2`].entries()) {
      const [page, breadcrumbs] = loadTagListing("vite", i + 1, posts).structuredData;
      const id = `${url}#breadcrumb`;
      expect(page).toMatchObject({ "@id": url, url, breadcrumb: { "@id": id } });
      expect(breadcrumbs).toMatchObject({ "@type": "BreadcrumbList", "@id": id });
    }
  });

  it("titles page 1 without a page number and later pages with one", () => {
    const posts = postsTagged("vite", 1);
    expect(loadTagListing("vite", 1, posts).title).toBe("#vite | Viktor Andersson");
    expect(loadTagListing("vite", 2, posts).title).toBe("#vite — Page 2 | Viktor Andersson");
  });
});
