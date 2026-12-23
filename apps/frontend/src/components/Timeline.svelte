<script lang="ts">
  import type { Attachment } from "svelte/attachments";

  import { MediaQuery, SvelteMap } from "svelte/reactivity";

  import type { TimelineEntry } from "#interfaces/timelineEntry.ts";

  import { buildGraphData } from "./timeline/buildGraphData";
  import {
    CLOSED_CARD_HEIGHT_PX,
    CURRENT_YEAR,
    ORIGIN_YEAR,
    PX_PER_MONTH,
    GRAPH_TOP_PADDING_PX,
  } from "./timeline/constants";
  import TimelineAccordionCard from "./timeline/TimelineAccordionCard.svelte";
  import TimelineGraph from "./timeline/TimelineGraph.svelte";
  import { hasCard } from "./timeline/types";

  let { entries }: { entries: TimelineEntry[] } = $props();

  // The same breakpoint as `max-sm`. Only decides whether cards start open.
  const isCompact = new MediaQuery("width < 40rem");

  const measuredHeightsByEntry = new SvelteMap<TimelineEntry, number>();

  const setMeasuredHeight = (entry: TimelineEntry, height: number) => {
    if (measuredHeightsByEntry.get(entry) === height) return;
    measuredHeightsByEntry.set(entry, height);
  };

  // Attachment factory: re-runs (tears down + re-observes) whenever the bound
  // entry changes, replacing the action's manual update() lifecycle.
  const observeCardHeight =
    (entry: TimelineEntry): Attachment<HTMLElement> =>
    (element) => {
      if (typeof ResizeObserver === "undefined") return;

      const measure = () => setMeasuredHeight(entry, element.offsetHeight);
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      measure();

      return () => observer.disconnect();
    };

  const yearMarkers = $derived.by(() => {
    const markers: number[] = [];
    const first = Math.ceil(ORIGIN_YEAR / 5) * 5;
    for (let y = first; y <= CURRENT_YEAR; y += 5) {
      markers.push(y);
    }
    return markers;
  });

  // Cards are closed until JavaScript runs, so that height stands in until they are measured.
  const cardHeights = $derived(
    new Map(
      entries
        .filter(hasCard)
        .map((entry) => [entry, measuredHeightsByEntry.get(entry) ?? CLOSED_CARD_HEIGHT_PX]),
    ),
  );

  // The server can't know the screen size, so it renders both layouts and `max-sm:` picks one.
  const desktop = $derived(buildGraphData(entries, PX_PER_MONTH, cardHeights, "desktop"));
  const compact = $derived(buildGraphData(entries, PX_PER_MONTH, cardHeights, "compact"));
</script>

<div class="mx-auto w-full max-w-5xl">
  <div
    class="grid w-full grid-cols-[1fr_auto_1fr] max-sm:grid-cols-[auto_minmax(0,1fr)]"
    style="grid-auto-rows: {PX_PER_MONTH}px;"
  >
    <!-- Graphs -->
    {#each [desktop, compact] as graphData}
      <TimelineGraph
        {graphData}
        {yearMarkers}
        pxPerMonth={PX_PER_MONTH}
        totalHeight={graphData.totalGridRows * PX_PER_MONTH + GRAPH_TOP_PADDING_PX}
      />
    {/each}

    <!-- Cards -->
    {#each desktop.nodes as node, i}
      {#if hasCard(node.entry)}
        {const isLeft = $derived(node.side === "left")}
        {const compactNode = $derived(compact.nodes[i])}
        <div
          class={[
            isLeft ? "col-start-1" : "col-start-3",
            "row-(--row) flex self-start max-sm:col-start-2 max-sm:row-(--compact-row)",
            isLeft ? "justify-end" : "justify-start",
          ]}
          style:--row="{node.gridRow} / {node.gridRowEnd}"
          style:--compact-row="{compactNode.gridRow} / {compactNode.gridRowEnd}"
          {@attach observeCardHeight(node.entry)}
        >
          <TimelineAccordionCard
            entry={node.entry}
            color={node.color}
            accentSide={isLeft ? "right" : "left"}
            defaultOpen={!isCompact.current}
          />
        </div>
      {/if}
    {/each}
  </div>
</div>
