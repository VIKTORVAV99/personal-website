<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { linear } from "svelte/easing";
  import { draw, fade, scale } from "svelte/transition";

  import { motion } from "#lib/motion.ts";

  import { buildBranchPaths } from "./branchPaths";
  import { GRAPH_TOP_PADDING_PX, LINE_WIDTH, NODE_RADIUS } from "./constants";
  import { buildTrunkLabels } from "./trunkLabels";
  import { type BranchPath, type GraphData, nodeY } from "./types";

  let {
    graphData,
    yearMarkers,
    pxPerMonth,
  }: {
    graphData: GraphData;
    yearMarkers: number[];
    pxPerMonth: number;
  } = $props();

  // Draw in on arrival via afterNavigate (replays on each navigation). Elements
  // are held out of the DOM until then so their intro transitions run.
  let entered = $state(false);
  afterNavigate(() => {
    entered = true;
  });

  const totalHeight = $derived(graphData.totalGridRows * pxPerMonth + GRAPH_TOP_PADDING_PX);
  const maxGridRow = $derived(Math.max(...graphData.nodes.map((n) => n.gridRow)));

  // Stagger bottom-up: rows nearer the bottom (maxGridRow) start sooner.
  const msPerRow = 2;
  const rowDelay = (row: number) => (maxGridRow - row) * msPerRow;

  // Scale branch durations to the trunk's px/ms rate for a consistent draw speed.
  const trunkPxLen = $derived(Math.abs(nodeY(maxGridRow, pxPerMonth) - nodeY(1, pxPerMonth)));
  const trunkDuration = $derived(maxGridRow * msPerRow);
  const pxPerMs = $derived(trunkPxLen / trunkDuration);

  const drawIn = (bp: BranchPath) =>
    motion({
      duration: Math.max(400, bp.verticalPx / pxPerMs),
      delay: rowDelay(bp.forkRow),
      easing: linear,
    });
  const scaleIn = (row: number) => motion({ duration: 300, delay: rowDelay(row), start: 0 });
  const fadeIn = (y: number) =>
    motion({ duration: 300, delay: (1 - y / totalHeight) * maxGridRow * msPerRow });

  const trunkLabels = $derived(buildTrunkLabels(graphData.nodes, yearMarkers, pxPerMonth));

  const branchPaths = $derived(
    buildBranchPaths(graphData.branches, graphData.nodes, graphData.laneX, pxPerMonth),
  );

  // Held empty until `entered`, so the {#each} items are "added" and animate in.
  const visibleBranches = $derived(entered ? branchPaths : []);
  const visibleNodes = $derived(entered ? graphData.nodes : []);
  const visibleLeaders = $derived(entered ? graphData.leaderLines : []);
  const visibleLabels = $derived(entered ? trunkLabels : []);
</script>

<div
  class={[
    graphData.mode === "compact" ? "col-start-1 sm:hidden" : "col-start-2 max-sm:hidden",
    "relative",
  ]}
  style="grid-row: 1 / {graphData.totalGridRows + 1}; width: {graphData.graphWidth}px;"
>
  <!-- Decorative: the accordion cards carry all of the graph's information -->
  <svg
    width={graphData.graphWidth}
    height={totalHeight}
    viewBox="0 0 {graphData.graphWidth} {totalHeight}"
    class="block"
    aria-hidden="true"
  >
    <!-- Main branch line -->
    <line
      x1={graphData.laneX(0)}
      y1={nodeY(maxGridRow, pxPerMonth)}
      x2={graphData.laneX(0)}
      y2={nodeY(1, pxPerMonth)}
      class="stroke-surface-600"
      stroke-width={LINE_WIDTH}
      stroke-linecap="round"
    />

    <!-- Branch paths (fork curve + vertical + merge curve combined) -->
    {#each visibleBranches as bp}
      <path
        d={bp.d}
        fill="none"
        stroke={bp.color}
        stroke-width={LINE_WIDTH}
        stroke-linecap="round"
        in:draw={drawIn(bp)}
      />
    {/each}

    <!-- Leader lines -->
    {#each visibleLeaders as leader}
      <polyline
        points={leader.points.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="none"
        stroke={leader.color}
        stroke-width={1}
        stroke-dasharray="4 3"
        in:fade={fadeIn(leader.points[0].y)}
      />
    {/each}

    <!-- Commit nodes -->
    {#each visibleNodes as node}
      {const ny = $derived(nodeY(node.row, pxPerMonth))}
      <circle
        cx={graphData.laneX(node.lane)}
        cy={ny}
        r={NODE_RADIUS}
        fill={node.color}
        class="stroke-surface-950 origin-center stroke-3 transform-fill"
        in:scale={scaleIn(node.row)}
      />
    {/each}

    <!-- Trunk labels (year markers + life labels) -->
    {#each visibleLabels as label}
      {const mx = $derived(graphData.laneX(0))}
      <g in:fade={fadeIn(label.y)}>
        <rect x={mx - 16} y={label.y - 8} width="32" height="16" rx="3" class="fill-surface-950" />
        <text
          x={mx}
          y={label.y + 4}
          text-anchor="middle"
          class="fill-surface-500 font-semibold tracking-[0.05em]"
          style="font-size: 0.5625rem;"
        >
          {label.text}
        </text>
      </g>
    {/each}
  </svg>
</div>
