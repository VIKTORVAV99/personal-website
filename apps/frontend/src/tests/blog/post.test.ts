import { describe, expect, it } from "bun:test";

import type { BlogPostMeta } from "#lib/blog.ts";

import { FALLBACK_HERO_IMAGE, SITE_URL } from "#lib/config.ts";
import { postId, SITE_BLOG_REF } from "#lib/seo/index.ts";

import { _loadPost } from "../../routes/blog/[slug]/+page.server.ts";
import { loadBlogListing } from "../../routes/blog/listing.ts";
import { makePost } from "../fixtures/posts";

const load = (overrides: Partial<BlogPostMeta> = {}) => {
  const data = _loadPost("a-post", [makePost({ slug: "a-post", ...overrides })]);
  return { image: data.image, article: JSON.parse(JSON.stringify(data.structuredData[0])) };
};

describe("/blog/[slug] load", () => {
  it("gives the article the @id the blog listing uses for the same post", () => {
    const { article } = load();
    expect(article["@type"]).toBe("BlogPosting");
    expect(article["@id"]).toBe(postId("a-post"));

    const listing = JSON.stringify(loadBlogListing(1, [makePost({ slug: "a-post" })]));
    expect(listing).toContain(`"@id":"${article["@id"]}"`);
  });

  it("makes the article part of the blog", () => {
    expect(load().article.isPartOf).toEqual(SITE_BLOG_REF);
  });

  it("leaves the article without an image when the post has none, but keeps the banner for og:image", () => {
    const { image, article } = load();
    expect(article).not.toHaveProperty("image");
    expect(image).toBe(FALLBACK_HERO_IMAGE);
  });

  it("uses the post's own image for both the article and og:image", () => {
    const relative = load({ image: "/images/a-post.png" });
    expect(relative.article.image).toBe(`${SITE_URL}/images/a-post.png`);
    expect(relative.image).toBe(`${SITE_URL}/images/a-post.png`);

    const absolute = load({ image: "https://example.com/a-post.png" });
    expect(absolute.article.image).toBe("https://example.com/a-post.png");
    expect(absolute.image).toBe("https://example.com/a-post.png");
  });
});
