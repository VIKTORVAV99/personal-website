<!--
  A terminal spinner without JavaScript. The ten braille frames are stacked in
  a window one line tall, and the stack steps upward through it.

  Monaspace Neon has no braille glyphs, so a system font draws the frames; the
  window takes its width from them, not from `1ch`.

  Decorative: it is hidden from assistive technology, so the caller says what
  is loading.
-->
<script lang="ts">
  // How many frames into its cycle the spinner starts. A column of spinners
  // given their row index ripples instead of ticking as one block, the way a
  // terminal would draw `frames[(tick + row) % frames.length]`.
  let { offset = 0 }: { offset?: number } = $props();
</script>

<span class="spinner" style:--offset={offset} aria-hidden="true"></span>

<style>
  .spinner {
    --frame-time: 80ms;
    display: inline-block;
    /* One frame wide, also where a flex or grid parent would stretch it. */
    width: max-content;
    height: 1lh;
    overflow: hidden;
    vertical-align: bottom;
  }

  .spinner::before {
    content: "⠋\A⠙\A⠹\A⠸\A⠼\A⠴\A⠦\A⠧\A⠇\A⠏";
    display: block;
    white-space: pre;
    animation: spin calc(10 * var(--frame-time)) steps(10) infinite;
    /* A negative delay starts mid-cycle, with no wait. */
    animation-delay: calc(var(--offset) * var(--frame-time) * -1);
  }

  @keyframes spin {
    to {
      transform: translateY(-100%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .spinner::before {
      animation: none;
    }
  }
</style>
