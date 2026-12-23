<script lang="ts">
  import type { Snippet } from "svelte";

  import Highlight from "#components/Highlight.svelte";

  // heading: optional visually-hidden page <h1>.
  let {
    path,
    heading,
    subtitle,
    children,
  }: { path: string; heading?: string; subtitle: string; children: Snippet } = $props();
</script>

<div class="page-width flex flex-col items-center gap-8 pt-8">
  <div class="border-surface-700 flex w-full flex-col gap-2 border-b pb-6">
    {#if heading}
      <h1 class="sr-only">{heading}</h1>
    {/if}
    <div class="text-surface-100 font-mono text-4xl font-bold break-all" aria-hidden="true">
      <Highlight>~</Highlight>/{path}
    </div>
    <p class="text-muted text-lg">{subtitle}</p>
  </div>
  {@render children()}
</div>
