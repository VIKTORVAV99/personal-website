<script module lang="ts">
  const INSIDE_STRONG = Symbol("inside-strong");
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  import { getContext, setContext } from "svelte";

  let { children }: { children: Snippet } = $props();

  // mdsvex parses `**x**` as a strong inside a strong; render the inner one as plain text.
  const nested = getContext<boolean>(INSIDE_STRONG) ?? false;
  setContext(INSIDE_STRONG, true);
</script>

{#if nested}
  {@render children()}
{:else}
  <strong>{@render children()}</strong>
{/if}
