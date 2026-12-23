<script lang="ts">
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";

  import AuthorBanner from "#components/blog/AuthorBanner.svelte";
  import PostDate from "#components/blog/PostDate.svelte";
  import PostTags from "#components/blog/PostTags.svelte";
  import { postPath, postURL } from "#lib/blog.ts";
  import { pageTitle } from "#lib/helpers/pageTitle.ts";
  import SEO from "#lib/seo/components/SEO.svelte";

  import type { PageData } from "./$types";
  import "@twinkleplop/theme-github/dark";

  // Declares Tailwind's layer order before blog.css adds to a layer.
  import "../../../app.css";
  import "./blog.css";

  let { data }: { data: PageData } = $props();

  const prevURL = $derived(data.nextPost ? postURL(data.nextPost.slug) : undefined);
  const nextURL = $derived(data.prevPost ? postURL(data.prevPost.slug) : undefined);
</script>

{#snippet postNavLink(href: string, title: string, direction: "prev" | "next")}
  {const isPrev = $derived(direction === "prev")}
  <a
    {href}
    class={[
      "text-muted hover:text-accent relative flex items-center transition-colors md:max-w-1/2",
      !isPrev && "text-right md:ml-auto",
    ]}
  >
    {#if isPrev}
      <span class="absolute top-1/2 -left-6 -translate-y-1/2">
        <ChevronLeft size={16} />
      </span>
    {/if}
    <div class={["flex flex-col", !isPrev && "items-end"]}>
      <span class="font-mono text-xs tracking-wide uppercase">{isPrev ? "Newer" : "Older"}</span>
      <span class="text-sm">
        {title}
      </span>
    </div>
    {#if !isPrev}
      <span class="absolute top-1/2 -right-6 -translate-y-1/2">
        <ChevronRight size={16} />
      </span>
    {/if}
  </a>
{/snippet}

<SEO
  title={pageTitle(data.metadata.seo_title ?? data.metadata.title)}
  socialTitle={data.metadata.title}
  description={data.metadata.description}
  type="article"
  canonicalURL={data.canonicalURL}
  structuredData={data.structuredData}
  {prevURL}
  {nextURL}
  publishedTime={data.datePublished}
  modifiedTime={data.dateModified}
  tags={data.metadata.tags}
  image={data.image}
  imageAlt={data.imageAlt}
/>

<article class="mx-auto mt-16 flex w-full max-w-prose flex-1 flex-col gap-8">
  <header class="flex flex-col gap-3">
    <h1>{data.metadata.title}</h1>
    <PostDate
      date={data.metadata.date}
      lastUpdated={data.metadata.last_updated}
      readingTime={data.readingTime}
    />
    <PostTags tags={data.metadata.tags} />
    <AuthorBanner />
  </header>
  <section class="blog-content">
    <data.component />
  </section>
  {#if data.prevPost || data.nextPost}
    <footer
      class="mt-auto flex w-full flex-col items-center gap-4 md:flex-row md:items-start md:justify-between md:gap-8"
      aria-label="Post navigation"
    >
      <div class="flex max-w-2/3 flex-col gap-4 md:contents">
        {#if data.prevPost}
          {@render postNavLink(postPath(data.prevPost.slug), data.prevPost.title, "prev")}
        {/if}
        {#if data.nextPost}
          {@render postNavLink(postPath(data.nextPost.slug), data.nextPost.title, "next")}
        {/if}
      </div>
    </footer>
  {/if}
</article>
