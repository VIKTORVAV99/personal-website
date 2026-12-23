<script lang="ts">
  import type { ComponentProps, Snippet } from "svelte";

  import TitleText from "#components/TitleText.svelte";

  let { children, ...title }: ComponentProps<typeof TitleText> & { children: Snippet } = $props();
</script>

<div class="page-width flex flex-col items-center gap-8 pt-8">
  <TitleText {...title} />
  {@render children()}
</div>
