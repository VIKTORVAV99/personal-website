<script lang="ts">
  import Link from "#components/Link.svelte";
  // @ts-expect-error — Vite enhanced:img query string not resolvable by svelte-check
  import portrait from "#images/Viktor_Andersson.jpeg?w=96;192&enhanced";
  import { PORTRAIT_ALT, SITE_AUTHOR, SOCIAL_LINKS } from "#lib/config.ts";

  let { as = "h2" }: { as?: "h1" | "h2" } = $props();
</script>

<div class="flex w-full items-center gap-8">
  <enhanced:img
    src={portrait}
    alt={PORTRAIT_ALT}
    class="h-24 min-h-24 w-24 min-w-24 rounded-full object-cover"
    fetchpriority="high"
  />
  <div class="flex flex-col gap-0.5">
    <svelte:element this={as} class="text-2xl">{SITE_AUTHOR}</svelte:element>
    <p class="text-surface-300 text-base">Software Engineer</p>
    <p class="text-surface-300 text-sm">Malmö, Sweden</p>
    <div class="mt-1 flex flex-wrap gap-4 text-sm">
      {#each SOCIAL_LINKS as social}
        <Link href={social.href} rel={social.rel} mono>{social.label}</Link>
      {/each}
    </div>
  </div>
</div>
