<script lang="ts">
  // @ts-expect-error — Vite enhanced:img query string not resolvable by svelte-check
  import portrait from "#images/Viktor_Andersson.jpeg?w=40;80&enhanced";
  import { PORTRAIT_ALT, SITE_AUTHOR } from "#lib/config.ts";
</script>

<hr class="border-surface-700" />
<div class="flex items-center gap-3">
  <enhanced:img
    src={portrait}
    alt={PORTRAIT_ALT}
    class="h-10 w-10 rounded-full object-cover"
    fetchpriority="high"
  />
  <a href="/" class="text-surface-100 hover:text-accent text-base font-medium transition-colors">
    {SITE_AUTHOR}
  </a>
</div>
<hr class="border-surface-700" />
