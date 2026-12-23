<script lang="ts">
  import { hasContributions, type Contributions } from "#lib/api.ts";

  let { contributions }: { contributions: Contributions } = $props();
</script>

{#if hasContributions(contributions)}
  <hr class="my-1 w-full" />
  <span class="text-muted">Contributions in the past {contributions.days} days:</span>
  <span class="text-muted">{contributions.publicCount} public</span>
  <span class="text-muted">{contributions.privateCount} private</span>
{/if}
