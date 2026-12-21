<script lang="ts">
  import ActivityLine from "#components/ActivityLine.svelte";
  import BrailleSpinner from "#components/BrailleSpinner.svelte";
  import ContributionsSummary from "#components/ContributionsSummary.svelte";
  import Highlight from "#components/Highlight.svelte";
  import TitleText from "#components/TitleText.svelte";
  import { LOG_LIMIT } from "#lib/api.ts";
  import SEO from "#lib/seo/components/SEO.svelte";
  import { pageTitle } from "#lib/helpers/pageTitle.ts";
  import { SITE_URL } from "#lib/config.ts";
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
  <section class="font-mono text-base flex flex-col gap-4 w-full leading-tight" aria-label="Latest GitHub activity">
    <!-- The command is known before its output is: -n is the limit asked for,
         not the number of lines that came back. -->
    <span class="text-lg"><Highlight>$</Highlight> gh activity -n {LOG_LIMIT}</span>
    <!-- data.activity is the log itself on a full page load (rendered into the
         HTML) and a promise on a client-side navigation (streamed in). -->
    {#await data.activity}
      <!-- One spinner per line that was asked for. The block holds roughly the
           height the log will take, so the footer doesn't show up and then get
           pushed away. Two lines per entry is an estimate, not a guarantee:
           the timestamp doesn't break, so entries run one or two lines wide and
           more on a phone, and the contributions summary follows them. The
           spinners sit one line apart, so they don't mark where each entry
           lands either. -->
      <div
        class="flex flex-col gap-2"
        style:min-height="calc({LOG_LIMIT * 2}lh + {LOG_LIMIT - 1} * 0.5rem)"
      >
        <span class="sr-only">Loading activity…</span>
        <div class="reveal flex flex-col gap-2 text-surface-300">
          {#each { length: LOG_LIMIT }, row}
            <BrailleSpinner offset={row} />
          {/each}
        </div>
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
  /* Hidden for its first 200ms — the same grace the layout's navigation
     progress bar gets — so a warm backend doesn't flash the spinners. */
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
