<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Attachment } from "svelte/attachments";

  let { children }: { children: Snippet } = $props();

  // Starts true so the table can be reached without JavaScript.
  let scrolls = $state(true);

  // The box changes size with the window, the table when its font loads.
  const watchOverflow: Attachment<HTMLElement> = (box) => {
    const observer = new ResizeObserver(() => {
      scrolls = box.scrollWidth > box.clientWidth;
    });
    observer.observe(box);
    for (const table of box.children) observer.observe(table);

    return () => observer.disconnect();
  };

  // Browsers don't scroll to a link that is already partly visible, which cuts off its focus ring.
  const revealFocused = ({ target }: FocusEvent) => {
    if (target instanceof Element && target.matches(":focus-visible")) {
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };
</script>

<!-- Focusable while it scrolls, so keyboard users can scroll it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="table-scroll"
  role={scrolls ? "group" : undefined}
  aria-label={scrolls ? "Scrollable table" : undefined}
  tabindex={scrolls ? 0 : undefined}
  onfocusin={revealFocused}
  {@attach watchOverflow}
>
  <table>{@render children()}</table>
</div>
