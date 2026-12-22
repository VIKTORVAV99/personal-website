import { describe, expect, it } from "bun:test";
import { toJsonLd } from "structured-data-generators";

import type { BlogPostMeta } from "#lib/blog.ts";

import { SITE_URL } from "#lib/config.ts";
import { postRef, SITE_BLOG_REF } from "#lib/seo/nodes.server.ts";

import { makePost } from "../../../tests/fixtures/posts";
import { loadPost } from "./post";

const load = (overrides: Partial<BlogPostMeta> = {}) => {
  const data = loadPost("a-post", [makePost({ slug: "a-post", ...overrides })]);
  const [article, breadcrumbs] = data.structuredData.map((node) => JSON.parse(toJsonLd(node)));
  return { image: data.image, article, breadcrumbs };
};

describe("loadPost", () => {
  it("extends the node the blog listing shows for the same post", () => {
    const { article } = load();
    expect(article["@id"]).toBe(`${SITE_URL}/blog/a-post#article`);
    expect(article).toMatchObject(postRef(makePost({ slug: "a-post" })));
  });

  it("makes the article part of the blog", () => {
    expect(load().article.isPartOf).toEqual(SITE_BLOG_REF);
  });

  it("links the post's page to its breadcrumbs", () => {
    const { article, breadcrumbs } = load();
    const url = `${SITE_URL}/blog/a-post`;
    const id = `${url}#breadcrumb`;
    expect(article.mainEntityOfPage).toEqual({
      "@type": "WebPage",
      "@id": url,
      breadcrumb: { "@id": id },
    });
    expect(breadcrumbs).toMatchObject({ "@type": "BreadcrumbList", "@id": id });
  });

  it("sets no image when the post has none, which leaves og:image to the SEO component", () => {
    const { image, article } = load();
    expect(article).not.toHaveProperty("image");
    expect(image).toBeUndefined();
  });

  it("uses the post's own image for both the article and og:image", () => {
    for (const [own, url] of [
      ["/images/a-post.png", `${SITE_URL}/images/a-post.png`],
      ["https://example.com/a-post.png", "https://example.com/a-post.png"],
    ]) {
      const { image, article } = load({ image: own });
      expect(article.image).toBe(url);
      expect(image).toBe(url);
    }
  });
});
