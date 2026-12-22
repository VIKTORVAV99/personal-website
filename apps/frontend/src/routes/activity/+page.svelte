<script lang="ts">
  import ActivityLine from "#components/ActivityLine.svelte";
  import BrailleSpinner from "#components/BrailleSpinner.svelte";
  import ContributionsSummary from "#components/ContributionsSummary.svelte";
  import Highlight from "#components/Highlight.svelte";
  import TitleText from "#components/TitleText.svelte";
  import { LOG_LIMIT } from "#lib/api.ts";
  import { SITE_URL } from "#lib/config.ts";
  import { pageTitle } from "#lib/helpers/pageTitle.ts";
  import SEO from "#lib/seo/components/SEO.svelte";

  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<SEO
  title={pageTitle("Activity")}
  description={data.description}
  canonicalURL={`${SITE_URL}/activity`}
  structuredData={data.structuredData}
/>

<div class="page-container">
  <TitleText path="activity" heading="Activity" subtitle={data.description} />
  <section
    class="flex w-full flex-col gap-4 font-mono text-base leading-tight"
    aria-label="Latest GitHub activity"
  >
    <!-- -n is the limit asked for, not the number of lines that came back. -->
    <span class="text-lg"><Highlight>$</Highlight> gh activity -n {LOG_LIMIT}</span>
    <!-- The log itself on a full page load, a promise on a client-side navigation. -->
    {#await data.activity}
      <span class="sr-only">Loading activity…</span>
      <!-- The min-height is an estimate (two lines per entry) that keeps the
           footer from jumping when the log arrives. -->
      <div
        class="reveal text-surface-300 flex flex-col gap-2"
        style:min-height="calc({LOG_LIMIT * 2}lh + {LOG_LIMIT - 1} * 0.5rem)"
      >
        {#each { length: LOG_LIMIT }, row}
          <BrailleSpinner offset={row} />
        {/each}
      </div>
    {:then activity}
      <div class="flex flex-col gap-2">
        <!-- null means the backend was unreachable at request time. -->
        {#if activity === null}
          <span class="text-surface-300">fatal: unable to read from remote</span>
        {:else if activity.log.length === 0}
          <span class="text-surface-300">no recent activity</span>
        {:else}
          {#each activity.log as entry}
            <ActivityLine activity={entry} />
          {/each}
        {/if}
        <ContributionsSummary contributions={activity?.contributions ?? null} />
      </div>
    {/await}
  </section>
</div>

<style>
  /* Hidden for its first 200ms, so a warm backend doesn't flash the spinners. */
  .reveal {
    animation: hold-hidden 200ms;
  }

  @keyframes hold-hidden {
    from,
    to {
      visibility: hidden;
    }
  }
</style>
