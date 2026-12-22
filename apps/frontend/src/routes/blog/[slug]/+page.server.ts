import { error } from "@sveltejs/kit";
import {
  createArticleSchema,
  createBreadcrumbListSchema,
  createWebPageSchema,
} from "structured-data-generators";

import type { BlogPostMeta } from "#lib/blog.ts";

import { getAllPosts } from "#lib/blog.server.ts";
import { FALLBACK_HERO_IMAGE, SITE_URL } from "#lib/config.ts";
import { postId, SITE_BLOG_REF, SITE_OWNER_PERSON_REF } from "#lib/seo/index.ts";

import type { PageServerLoadEvent } from "./$types";

export const _loadPost = (slug: string, posts: BlogPostMeta[] = getAllPosts()) => {
  const index = posts.findIndex((p) => p.slug === slug.toLowerCase());
  if (index === -1) throw error(404, `Post "${slug}" not found`);

  const post = posts[index];
  // Build the canonical from the post's own slug, not the param, so a
  // mixed-case request can never become its own canonical URL.
  const postUrl = `${SITE_URL}/blog/${post.slug}`;
  const datePublished = new Date(post.date).toISOString();
  const dateModified = new Date(post.last_updated || post.date).toISOString();

  const prevPost =
    index > 0 ? { slug: posts[index - 1].slug, title: posts[index - 1].title } : undefined;
  const nextPost =
    index < posts.length - 1
      ? { slug: posts[index + 1].slug, title: posts[index + 1].title }
      : undefined;

  const ownImage = post.image
    ? post.image.startsWith("http")
      ? post.image
      : `${SITE_URL}${post.image}`
    : undefined;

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
    image: ownImage ?? FALLBACK_HERO_IMAGE,
    imageAlt: post.image_alt,
    postUrl,
    datePublished,
    dateModified,
    structuredData: [
      createArticleSchema({
        "@id": postId(post.slug),
        inLanguage: "en",
        headline: post.title,
        description: post.description,
        datePublished,
        dateModified,
        author: SITE_OWNER_PERSON_REF,
        publisher: SITE_OWNER_PERSON_REF,
        keywords: post.tags,
        url: postUrl,
        mainEntityOfPage: createWebPageSchema({ "@id": postUrl }),
        isPartOf: SITE_BLOG_REF,
        image: ownImage,
        wordCount: post.wordCount,
        timeRequired: `PT${post.readingTime}M`,
      }),
      createBreadcrumbListSchema([
        { name: "Home", url: SITE_URL },
        { name: "Blog", url: `${SITE_URL}/blog` },
        { name: post.title },
      ]),
    ],
    prevPost,
    nextPost,
  };
};

export const load = async ({ params }: PageServerLoadEvent) => _loadPost(params.slug);
