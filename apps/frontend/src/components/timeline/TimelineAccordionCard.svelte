<script lang="ts">
  import ChevronsDownUp from "@lucide/svelte/icons/chevrons-down-up";
  import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";

  import type { TimelineEntry } from "#interfaces/timelineEntry.ts";

  import Link from "#components/Link.svelte";

  let {
    entry,
    color,
    defaultOpen = false,
    accentSide = "left",
  }: {
    entry: TimelineEntry;
    color: string;
    defaultOpen?: boolean;
    /** Desktop only: on phones the accent is always on the left. */
    accentSide?: "left" | "right";
  } = $props();

  let isOpen = $state(false);
  $effect(() => {
    isOpen = defaultOpen;
  });
  const isRight = $derived(accentSide === "right");
</script>

{#snippet timelineCard()}
  <p class="text-sm">{entry.title}</p>
  {#if entry.location}
    <div
      class={[
        "text-surface-300 flex flex-wrap text-sm",
        { "justify-end max-sm:justify-start": isRight },
      ]}
    >
      <p>{entry.location}</p>
      {#if entry.employmentType}
        <span class="mx-1">|</span>
        <p>{entry.employmentType}</p>
      {:else if entry.degree}
        <span class="mx-1">|</span>
        <p>{entry.degree}</p>
      {/if}
    </div>
  {/if}
  {#if entry.description}
    <p class="text-surface-300 mt-2 text-sm leading-normal">
      {entry.description}
    </p>
  {/if}
  {#if entry.link}
    <Link href={entry.link} mono class={["mt-2 text-sm", isRight && "ml-auto"]}>
      {entry.linkLabel ?? new URL(entry.link).host}
    </Link>
  {/if}
{/snippet}

<details
  bind:open={isOpen}
  class={[
    "group bg-surface-800 w-full overflow-hidden rounded-lg",
    isRight ? "border-r-4 max-sm:border-r-0 max-sm:border-l-4" : "border-l-4",
  ]}
  style:border-color={color}
>
  <summary
    class="flex w-full cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2 focus-visible:-outline-offset-4 {isRight
      ? 'flex-row-reverse text-right max-sm:flex-row max-sm:text-left'
      : 'text-left'}"
  >
    <span class="truncate text-lg font-medium">{entry.organization}</span>
    <ChevronsDownUp size={16} class="text-surface-400 hidden shrink-0 group-open:block" />
    <ChevronsUpDown size={16} class="text-surface-400 block shrink-0 group-open:hidden" />
  </summary>
  <div class={["px-3 pb-2", { "text-right max-sm:text-left": isRight }]}>
    {@render timelineCard()}
  </div>
</details>
