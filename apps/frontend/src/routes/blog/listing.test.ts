import { describe, expect, it } from "bun:test";

import type { BlogPostMeta } from "#lib/blog.ts";

import { PAGE_SIZE } from "#lib/blog.ts";
import { SITE_URL } from "#lib/config.ts";

import { makePost } from "../../tests/fixtures/posts";
import { loadBlogListing } from "./listing";

const posts = (count: number): BlogPostMeta[] =>
  Array.from({ length: count }, (_, i) => makePost({ slug: `post-${i}` }));

const itemListOf = (data: ReturnType<typeof loadBlogListing>) =>
  (
    data.structuredData[0] as {
      mainEntity: { numberOfItems: number; itemListElement: { item: string }[] };
    }
  ).mainEntity;

describe("loadBlogListing", () => {
  it("lists only the current page's posts in the ItemList", () => {
    const all = posts(PAGE_SIZE + 1);

    const page1 = itemListOf(loadBlogListing(1, all));
    expect(page1.numberOfItems).toBe(PAGE_SIZE);
    expect(page1.itemListElement[0].item).toBe(`${SITE_URL}/blog/post-0`);

    const page2 = itemListOf(loadBlogListing(2, all));
    expect(page2.numberOfItems).toBe(1);
    expect(page2.itemListElement.map((el) => el.item)).toEqual([
      `${SITE_URL}/blog/post-${PAGE_SIZE}`,
    ]);
  });
});
