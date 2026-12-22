<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";

  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";

  let {
    href,
    mono = false,
    children,
    class: className = "",
    rel: relProp,
    target: targetProp,
    ...restProps
  }: HTMLAnchorAttributes & { mono?: boolean; children: Snippet } = $props();

  const isExternal = $derived(href?.startsWith("http://") || href?.startsWith("https://"));

  const target = $derived(targetProp ?? (isExternal ? "_blank" : undefined));

  // Merged, not left to restProps, which spreads last and would replace it.
  const rel = $derived(
    [(isExternal || target === "_blank") && "noopener noreferrer", relProp]
      .filter(Boolean)
      .join(" ") || undefined,
  );
</script>

<a
  {href}
  {target}
  {rel}
  class={[
    "hover:text-accent inline-flex items-center gap-0.5 transition-colors",
    mono && "font-mono",
    className,
  ]}
  {...restProps}
>
  {@render children()}
  {#if isExternal}
    <ArrowUpRight size={14} />
  {/if}
</a>
