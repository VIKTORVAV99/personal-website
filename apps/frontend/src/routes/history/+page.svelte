<script lang="ts">
  import Timeline from "#components/Timeline.svelte";
  import TitleText from "#components/TitleText.svelte";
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

<div class="page-container">
  <TitleText path="history" heading="History" subtitle={data.description} />
  <section class="flex w-full flex-col items-center gap-4">
    <Timeline entries={timelineEntries} />
  </section>
</div>
