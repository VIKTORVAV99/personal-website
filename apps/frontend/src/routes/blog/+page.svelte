<script lang="ts">
  import BlogPostList from "#components/blog/BlogPostList.svelte";
  import TitleText from "#components/TitleText.svelte";
  import { pageTitle } from "#lib/helpers/pageTitle.ts";
  import SEO from "#lib/seo/components/SEO.svelte";

  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<SEO
  title={pageTitle(`Blog${data.currentPage > 1 ? ` — Page ${data.currentPage}` : ""}`)}
  description={data.description}
  canonicalURL={data.canonicalURL}
  prevURL={data.prevURL}
  nextURL={data.nextURL}
  structuredData={data.structuredData}
/>

<div class="page-container">
  <TitleText path="blog" heading="Blog" subtitle={data.description} />

  <BlogPostList
    posts={data.pagedPosts}
    currentPage={data.currentPage}
    totalPages={data.totalPages}
  />
</div>
