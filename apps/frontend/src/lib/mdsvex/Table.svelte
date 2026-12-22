<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();

  // Browsers don't scroll to a link that is already partly visible, which cuts off its focus ring.
  const revealFocused = ({ target }: FocusEvent) => {
    if (target instanceof Element && target.matches(":focus-visible")) {
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };
</script>

<!-- Focusable so keyboard users can scroll it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="table-scroll"
  role="group"
  aria-label="Scrollable table"
  tabindex="0"
  onfocusin={revealFocused}
>
  <table>{@render children()}</table>
</div>
