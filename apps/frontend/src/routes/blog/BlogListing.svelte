<script lang="ts">
  import BlogPostList from "#components/blog/BlogPostList.svelte";
  import Page from "#components/Page.svelte";
  import SEO from "#lib/seo/components/SEO.svelte";

  import type { loadBlogListing } from "./listing";

  let { data }: { data: ReturnType<typeof loadBlogListing> } = $props();
</script>

<SEO
  title={data.title}
  description={data.description}
  canonicalURL={data.canonicalURL}
  prevURL={data.prevURL}
  nextURL={data.nextURL}
  structuredData={data.structuredData}
/>

<Page path="blog" heading="Blog" subtitle={data.description}>
  <BlogPostList
    posts={data.pagedPosts}
    currentPage={data.currentPage}
    totalPages={data.totalPages}
  />
</Page>
