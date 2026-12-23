<script lang="ts">
  import Page from "#components/Page.svelte";
  import Timeline from "#components/Timeline.svelte";
  import { timelineEntries } from "#data/metadata.ts";
  import { SITE_URL } from "#lib/config.ts";
  import { pageTitle } from "#lib/helpers/pageTitle.ts";
  import SEO from "#lib/seo/components/SEO.svelte";

  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<SEO
  title={pageTitle("History")}
  description={data.description}
  canonicalURL={`${SITE_URL}/history`}
  type="profile"
  structuredData={data.structuredData}
/>

<Page path="history" heading="History" subtitle={data.description}>
  <section class="flex w-full flex-col items-center gap-4">
    <Timeline entries={timelineEntries} />
  </section>
</Page>
