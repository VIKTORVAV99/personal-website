<!--
  A CSS-only terminal spinner: ten braille frames stacked in a window one line
  tall. Decorative, so the caller says what is loading.
-->
<script lang="ts">
  // Frames into the cycle to start at, so a column of spinners can ripple.
  let { offset = 0 }: { offset?: number } = $props();
</script>

<span class="spinner" style:--offset={offset} aria-hidden="true"></span>

<style>
  .spinner {
    --frame-time: 80ms;
    display: inline-block;
    /* Stops a flex parent stretching it. Not 1ch: a system font draws the
       braille, since Monaspace Neon has none. */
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
